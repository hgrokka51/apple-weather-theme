import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  CONDITION_META,
  PALETTES_DARK,
  PREVIEW_ALIASES,
  getPalette,
  verifyAllPalettes,
} from './palettes.mjs';
import { computeLunarPhase, generateWeatherSvg } from './svg-generator.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(PLUGIN_ROOT, 'weather-config.json');
const STATE_PATH = path.join(PLUGIN_ROOT, 'weather-state.json');
const DARK_THEME_PATH = path.join(PLUGIN_ROOT, 'themes', 'apple-weather-live-dark.json');
const LIGHT_THEME_PATH = path.join(PLUGIN_ROOT, 'themes', 'apple-weather-live-light.json');
const VBS_LAUNCHER_PATH = path.join(__dirname, 'sync-silent.vbs');
const TASK_NAME = 'AntigravityAppleWeatherSync';

export const DEFAULT_LOCATION = {
  name: '北京',
  displayName: '中国 · 北京市',
  latitude: 39.9042,
  longitude: 116.4074,
  timezone: 'Asia/Shanghai',
  nmcStationId: 'Wqsps',
  nmcStationName: '北京',
};

const WMO_LABELS_ZH = {
  0: '晴朗',
  1: '大部晴朗',
  2: '局部多云',
  3: '阴天',
  45: '有雾',
  48: '冻雾',
  51: '小毛毛雨',
  53: '中毛毛雨',
  55: '浓毛毛雨',
  56: '轻冻毛毛雨',
  57: '浓冻毛毛雨',
  61: '小雨',
  63: '中雨',
  65: '大雨',
  66: '轻冻雨',
  67: '强冻雨',
  71: '小雪',
  73: '中雪',
  75: '大雪',
  77: '雪粒',
  80: '小阵雨',
  81: '中阵雨',
  82: '强阵雨',
  85: '小阵雪',
  86: '大阵雪',
  95: '雷暴',
  96: '雷暴伴轻冰雹',
  99: '强雷暴伴冰雹',
};

function createDefaultConfig() {
  return {
    locationMode: 'manual',
    trackIp: false,
    location: { ...DEFAULT_LOCATION },
    refreshIntervalMinutes: 15,
    surfaces: { home: true, chat: true },
    previewCondition: null,
  };
}

function normalizeConfig(raw) {
  const base = createDefaultConfig();
  if (!raw || typeof raw !== 'object') return base;
  const trackIp = raw.trackIp === true || raw.locationMode === 'ip';
  return {
    locationMode: trackIp ? 'ip' : 'manual',
    trackIp,
    location: {
      ...DEFAULT_LOCATION,
      ...(raw.location && typeof raw.location === 'object' ? raw.location : {}),
    },
    refreshIntervalMinutes: Math.max(1, Number(raw.refreshIntervalMinutes || 15)),
    surfaces: {
      home: raw.surfaces?.home !== false,
      chat: raw.surfaces?.chat !== false,
    },
    previewCondition: raw.previewCondition || null,
  };
}

function readJson(filePath, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeAtomic(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.tmp.${process.pid}`;
  fs.writeFileSync(tmpPath, content, 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function removeIfExists(filePath) {
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch {
    // Ignore cleanup errors
  }
}

function isInChinaRegion(lat, lon) {
  return lat >= 18 && lat <= 54 && lon >= 73 && lon <= 135;
}

function isValidNmcVal(v) {
  if (v === null || v === undefined) return false;
  const s = String(v).trim();
  if (!s || s === '-' || s === '9999' || s === '9999.0') return false;
  return true;
}

function parseNmcNumber(v) {
  if (!isValidNmcVal(v)) return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n >= 9000) return null;
  return n;
}

function parseMinutesOfDay(isoLocal) {
  if (!isoLocal || !isoLocal.includes('T')) return null;
  const [, hm] = isoLocal.split('T');
  const [h, m] = hm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

function getLocalClockInfo(timeZone, fallbackIso) {
  const now = new Date();
  if (timeZone && timeZone !== 'auto') {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).formatToParts(now);
      const get = (t) => parts.find((p) => p.type === t)?.value;
      const year = get('year');
      const month = get('month');
      const day = get('day');
      let hour = Number(get('hour'));
      if (hour === 24) hour = 0;
      const minute = Number(get('minute'));
      if (year && month && day && Number.isFinite(hour) && Number.isFinite(minute)) {
        const hh = String(hour).padStart(2, '0');
        const mm = String(minute).padStart(2, '0');
        return {
          now,
          dateStr: `${year}-${month}-${day}`,
          localIso: `${year}-${month}-${day}T${hh}:${mm}`,
          minutesOfDay: hour * 60 + minute,
        };
      }
    } catch {
      // Fallback below
    }
  }
  const dateStr = fallbackIso ? fallbackIso.split('T')[0] : null;
  return {
    now,
    dateStr,
    localIso: fallbackIso || now.toISOString(),
    minutesOfDay: parseMinutesOfDay(fallbackIso) ?? now.getHours() * 60 + now.getMinutes(),
  };
}

function classifyByClouds({ cloudCover, isDay, isTwilight, nmcText = null }) {
  const hasClearText =
    nmcText && nmcText.includes('晴') && !nmcText.includes('多云') && !nmcText.includes('阴');
  const hasOvercastText = nmcText && nmcText.includes('阴');
  const hasCloudyText = nmcText && nmcText.includes('多云');

  if (hasClearText && cloudCover < 45) {
    return {
      condition: isTwilight ? 'golden-hour' : isDay ? 'clear-day' : 'clear-night',
      wmoLabelZh: isTwilight ? '晴朗霞光' : '晴朗',
    };
  }
  if (hasOvercastText || cloudCover >= 85) {
    return {
      condition: isDay ? 'overcast-day' : 'overcast-night',
      wmoLabelZh: '阴天',
    };
  }
  if (hasCloudyText || cloudCover >= 25) {
    if (isTwilight && cloudCover < 75) {
      return { condition: 'golden-hour', wmoLabelZh: '多云霞光' };
    }
    return {
      condition: isDay ? 'partly-cloudy-day' : 'partly-cloudy-night',
      wmoLabelZh: '多云',
    };
  }
  if (isTwilight) {
    return { condition: 'golden-hour', wmoLabelZh: '晴朗霞光' };
  }
  return {
    condition: isDay ? 'clear-day' : 'clear-night',
    wmoLabelZh: '晴朗',
  };
}

function pickNmcForecastText(nmcData, localDateStr, isDay) {
  const details = nmcData?.predict?.detail;
  if (!Array.isArray(details) || details.length === 0) return null;

  let entry = details.find((d) => d.date === localDateStr);
  if (!entry) entry = details[0];

  const dayInfo = isValidNmcVal(entry?.day?.weather?.info)
    ? String(entry.day.weather.info).trim()
    : null;
  const nightInfo = isValidNmcVal(entry?.night?.weather?.info)
    ? String(entry.night.weather.info).trim()
    : null;

  if (isDay) return dayInfo || nightInfo || null;
  return nightInfo || dayInfo || null;
}

function mapRainIntensity(rainRateMm, text = '') {
  if (text.includes('暴雨') || rainRateMm >= 8) return 'downpour';
  if (text.includes('大雨') || rainRateMm >= 3) return 'heavy';
  if (text.includes('中雨') || rainRateMm >= 1) return 'moderate';
  if (text.includes('小雨') || rainRateMm >= 0.3) return 'light';
  return 'drizzle';
}

function classifyWeather(
  current,
  daily,
  { cmaCurrent = null, nmcData = null, timeZone = 'auto' } = {}
) {
  const code = Number(current.weather_code ?? 0);
  const omPrecip = Number(current.precipitation ?? 0);
  const omSnow = Number(current.snowfall ?? 0);
  const windSpeedOm = Number(current.wind_speed_10m ?? 10);

  const clock = getLocalClockInfo(timeZone, current.time);
  const sunriseMin = parseMinutesOfDay(daily?.sunrise?.[0]);
  const sunsetMin = parseMinutesOfDay(daily?.sunset?.[0]);

  let isDay = Number(current.is_day ?? 1) === 1;
  let isTwilight = false;
  if (sunriseMin !== null && sunsetMin !== null) {
    isDay = clock.minutesOfDay >= sunriseMin && clock.minutesOfDay < sunsetMin;
    const nearSunrise =
      clock.minutesOfDay >= sunriseMin - 20 && clock.minutesOfDay <= sunriseMin + 45;
    const nearSunset =
      clock.minutesOfDay >= sunsetMin - 45 && clock.minutesOfDay <= sunsetMin + 25;
    isTwilight = nearSunrise || nearSunset;
  }

  const cmaCloud = cmaCurrent ? parseNmcNumber(cmaCurrent.cloud_cover) : null;
  const omCloud = parseNmcNumber(current.cloud_cover);
  const cloudCover = Math.round(cmaCloud ?? omCloud ?? 30);
  const cmaPrecip = cmaCurrent ? Number(cmaCurrent.precipitation ?? 0) : 0;

  const nmcRealWeather = nmcData?.real?.weather || null;
  const nmcRealRain = nmcRealWeather ? parseNmcNumber(nmcRealWeather.rain) : null;
  const nmcPassed0 = Array.isArray(nmcData?.passedchart) ? nmcData.passedchart[0] : null;
  const nmcRain1h = nmcPassed0 ? parseNmcNumber(nmcPassed0.rain1h) : null;
  const nmcRealInfo =
    nmcRealWeather && isValidNmcVal(nmcRealWeather.info)
      ? String(nmcRealWeather.info).trim()
      : null;
  const nmcForecastInfo = nmcData ? pickNmcForecastText(nmcData, clock.dateStr, isDay) : null;
  const nmcText = nmcRealInfo || nmcForecastInfo || null;
  const nmcWarnType = String(nmcData?.real?.warn?.signaltype || '');
  const nmcWindMs = parseNmcNumber(nmcData?.real?.wind?.speed);
  const windSpeed = nmcWindMs !== null ? Number((nmcWindMs * 3.6).toFixed(1)) : windSpeedOm;

  const nmcHasRealRain =
    (nmcRain1h !== null && nmcRain1h >= 0.2) ||
    (nmcRealRain !== null && nmcRealRain >= 0.1) ||
    Boolean(nmcRealInfo && nmcRealInfo.includes('雨'));
  const nmcConfirmsDry =
    Boolean(nmcData) &&
    (nmcRealRain === null || nmcRealRain < 0.1) &&
    (nmcRain1h === null || nmcRain1h < 0.2) &&
    !(nmcRealInfo && nmcRealInfo.includes('雨'));

  const omRainCodes = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82];
  const omSnowCodes = [71, 73, 75, 77, 85, 86];
  const omThunderCodes = [95, 96, 99];

  let condition = isDay ? 'clear-day' : 'clear-night';
  let precipIntensity = 'moderate';
  let wmoLabelZh = nmcText || WMO_LABELS_ZH[code] || `WMO ${code}`;
  let drizzleBiasFiltered = false;

  const hasRainRate = Math.max(nmcRain1h ?? 0, nmcRealRain ?? 0, omPrecip);

  if (nmcData) {
    const thunderWarnWithRain = nmcWarnType.includes('雷') && (nmcHasRealRain || hasRainRate >= 0.3);
    if ((nmcText && nmcText.includes('雷')) || thunderWarnWithRain || omThunderCodes.includes(code)) {
      condition = isDay ? 'thunderstorm-day' : 'thunderstorm-night';
      precipIntensity = 'downpour';
      wmoLabelZh = nmcText && nmcText.includes('雷') ? nmcText : '雷暴';
    } else if (
      (nmcText && nmcText.includes('雪')) ||
      (omSnowCodes.includes(code) && omSnow > 0.05)
    ) {
      condition = isDay ? 'snow-day' : 'snow-night';
      precipIntensity =
        code === 75 || code === 86 || (nmcText && nmcText.includes('大雪')) ? 'heavy' : 'moderate';
      wmoLabelZh = nmcText && nmcText.includes('雪') ? nmcText : WMO_LABELS_ZH[code] || '降雪';
    } else if (nmcHasRealRain || (omPrecip >= 0.8 && cmaPrecip >= 0.3)) {
      condition = isDay ? 'rain-day' : 'rain-night';
      precipIntensity = mapRainIntensity(hasRainRate, nmcText || '');
      wmoLabelZh =
        nmcRealInfo && nmcRealInfo.includes('雨') ? nmcRealInfo : WMO_LABELS_ZH[code] || '降雨';
    } else if ((nmcText && nmcText.includes('雾')) || code === 45 || code === 48) {
      condition = isDay ? 'fog-day' : 'fog-night';
      wmoLabelZh = nmcText && nmcText.includes('雾') ? nmcText : '有雾';
    } else {
      if (omRainCodes.includes(code) && nmcConfirmsDry) {
        drizzleBiasFiltered = true;
      }
      const byClouds = classifyByClouds({ cloudCover, isDay, isTwilight, nmcText });
      condition = byClouds.condition;
      wmoLabelZh = byClouds.wmoLabelZh;
    }
  } else {
    if (omThunderCodes.includes(code)) {
      condition = isDay ? 'thunderstorm-day' : 'thunderstorm-night';
      precipIntensity = 'downpour';
      wmoLabelZh = WMO_LABELS_ZH[code] || '雷暴';
    } else if (omSnowCodes.includes(code) && omSnow > 0.02) {
      condition = isDay ? 'snow-day' : 'snow-night';
      precipIntensity = code === 75 || code === 86 ? 'heavy' : 'moderate';
      wmoLabelZh = WMO_LABELS_ZH[code] || '降雪';
    } else if (omRainCodes.includes(code) && (omPrecip >= 0.35 || code >= 61)) {
      condition = isDay ? 'rain-day' : 'rain-night';
      precipIntensity = mapRainIntensity(omPrecip, WMO_LABELS_ZH[code] || '');
      wmoLabelZh = WMO_LABELS_ZH[code] || '降雨';
    } else if (code === 45 || code === 48) {
      condition = isDay ? 'fog-day' : 'fog-night';
      wmoLabelZh = '有雾';
    } else {
      if (omRainCodes.includes(code)) drizzleBiasFiltered = true;
      const byClouds = classifyByClouds({ cloudCover, isDay, isTwilight });
      condition = byClouds.condition;
      wmoLabelZh = byClouds.wmoLabelZh;
    }
  }

  return {
    condition,
    precipIntensity,
    cloudCover,
    windSpeed,
    isDay,
    isTwilight,
    observedAtLocal: clock.localIso,
    wmoCode: code,
    wmoLabelZh,
    drizzleBiasFiltered,
    nmcRealInfo,
    nmcForecastInfo,
    nmcRealRain,
    nmcRain1h,
    nmcWarnAlert: isValidNmcVal(nmcData?.real?.warn?.alert) ? String(nmcData.real.warn.alert).trim() : null,
    sourcesUsed: [
      'open-meteo',
      ...(cmaCurrent ? ['cma-grapes'] : []),
      ...(nmcData ? ['nmc-station'] : []),
    ],
  };
}

async function fetchJsonWithTimeout(url, headers = {}, timeoutMs = 8000) {
  const res = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}`);
  }
  return res.json();
}

async function resolveNmcStationByName(query) {
  try {
    const provinces = await fetchJsonWithTimeout('http://www.nmc.cn/rest/province/all', {}, 5000);
    if (!Array.isArray(provinces)) return null;

    const cleanQ = String(query).replace(/省|市|区|县|特别行政区|自治区/g, ' ').trim();
    const tokens = cleanQ.split(/\s+/).filter(Boolean);
    const rankedProvs = provinces.filter((p) =>
      tokens.some(
        (t) =>
          p.name &&
          (p.name.includes(t) || t.includes(p.name.replace(/省|市|自治区/g, '')))
      )
    );

    const provsToScan = rankedProvs.length > 0 ? rankedProvs : provinces;
    for (const prov of provsToScan.slice(0, 6)) {
      try {
        const list = await fetchJsonWithTimeout(
          `http://www.nmc.cn/rest/province/${prov.code}`,
          {},
          4500
        );
        if (!Array.isArray(list)) continue;
        for (let i = tokens.length - 1; i >= 0; i--) {
          const t = tokens[i];
          const hit = list.find((s) => s.city && s.city.includes(t));
          if (hit) {
            return { nmcStationId: hit.code, nmcStationName: hit.city };
          }
        }
        const subHit = list.find((s) => s.city && String(query).includes(s.city));
        if (subHit) {
          return { nmcStationId: subHit.code, nmcStationName: subHit.city };
        }
      } catch {
        continue;
      }
    }
  } catch {
    // Non-fatal; fall back to Open-Meteo + CMA
  }
  return null;
}

// Opt-in IP geolocation: ONLY called when config.trackIp === true.
// Never persists or logs the raw IP address string.
async function resolveLocationByIp() {
  const providers = [
    async () => {
      const d = await fetchJsonWithTimeout('https://get.geojs.io/v1/ip/geo.json', {}, 5000);
      const lat = Number(d.latitude);
      const lon = Number(d.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
      return {
        city: d.city || '',
        region: d.region || '',
        country: d.country || '',
        latitude: lat,
        longitude: lon,
        timezone: d.timezone || 'auto',
      };
    },
    async () => {
      const d = await fetchJsonWithTimeout('https://ipwho.is/', {}, 5000);
      if (d && d.success === false) return null;
      const lat = Number(d.latitude);
      const lon = Number(d.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
      return {
        city: d.city || '',
        region: d.region || '',
        country: d.country || '',
        latitude: lat,
        longitude: lon,
        timezone: d.timezone?.id || 'auto',
      };
    },
    async () => {
      const d = await fetchJsonWithTimeout(
        'https://ipapi.co/json/',
        { 'User-Agent': 'Antigravity-AppleWeatherTheme/2.0' },
        5000
      );
      if (d && d.error) return null;
      const lat = Number(d.latitude);
      const lon = Number(d.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
      return {
        city: d.city || '',
        region: d.region || '',
        country: d.country_name || '',
        latitude: lat,
        longitude: lon,
        timezone: d.timezone || 'auto',
      };
    },
  ];

  for (const fn of providers) {
    try {
      const hit = await fn();
      if (!hit) continue;
      const parts = [...new Set([hit.country, hit.region, hit.city].filter(Boolean))];
      const label = hit.city || hit.region || hit.country || 'IP 定位位置';
      const loc = {
        name: label,
        displayName: parts.length ? parts.join(' · ') : label,
        latitude: Number(hit.latitude.toFixed(4)),
        longitude: Number(hit.longitude.toFixed(4)),
        timezone: hit.timezone || 'auto',
      };
      if (isInChinaRegion(loc.latitude, loc.longitude)) {
        const nmc = await resolveNmcStationByName(`${hit.region} ${hit.city}`);
        if (nmc) {
          loc.nmcStationId = nmc.nmcStationId;
          loc.nmcStationName = nmc.nmcStationName;
        }
      }
      return loc;
    } catch {
      continue;
    }
  }
  return null;
}

async function geocodeCity(query) {
  let resolved = null;
  try {
    const nomUrl =
      'https://nominatim.openstreetmap.org/search?' +
      new URLSearchParams({
        q: query,
        format: 'json',
        limit: '5',
        'accept-language': 'zh-CN,zh,en',
      });
    const list = await fetchJsonWithTimeout(
      nomUrl,
      { 'User-Agent': 'Antigravity-AppleWeatherTheme/2.0 (explicit-location-only)' },
      7000
    );
    if (Array.isArray(list) && list.length > 0) {
      const top = list[0];
      const lat = Number(top.lat);
      const lon = Number(top.lon);
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        resolved = {
          name: query,
          displayName: top.display_name || query,
          latitude: Number(lat.toFixed(4)),
          longitude: Number(lon.toFixed(4)),
          timezone: 'auto',
        };
      }
    }
  } catch {
    // Fall through to Open-Meteo Geocoding
  }

  if (!resolved) {
    const omUrl =
      'https://geocoding-api.open-meteo.com/v1/search?' +
      new URLSearchParams({
        name: query,
        count: '5',
        language: 'zh',
        format: 'json',
      });
    const data = await fetchJsonWithTimeout(omUrl, {}, 7000);
    const first = data?.results?.[0];
    if (!first) {
      throw new Error(
        `未找到地点 "${query}"，可以尝试提供更完整的城市名或使用 --lat / --lon 指定经纬度。`
      );
    }
    const parts = [first.country, first.admin1, first.admin2, first.name].filter(Boolean);
    resolved = {
      name: query,
      displayName: [...new Set(parts)].join(' · '),
      latitude: Number(Number(first.latitude).toFixed(4)),
      longitude: Number(Number(first.longitude).toFixed(4)),
      timezone: first.timezone || 'auto',
    };
  }

  if (isInChinaRegion(resolved.latitude, resolved.longitude)) {
    const nmc = await resolveNmcStationByName(`${resolved.name} ${resolved.displayName}`);
    if (nmc) {
      resolved.nmcStationId = nmc.nmcStationId;
      resolved.nmcStationName = nmc.nmcStationName;
    }
  }

  return resolved;
}

async function fetchLiveWeather(location) {
  const baseParams = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,wind_speed_10m',
    daily: 'sunrise,sunset,temperature_2m_max,temperature_2m_min',
    timezone: location.timezone || 'auto',
    forecast_days: '1',
  });
  const mainPromise = fetchJsonWithTimeout(
    `https://api.open-meteo.com/v1/forecast?${baseParams}`,
    {},
    8000
  );

  const inChina = isInChinaRegion(location.latitude, location.longitude);

  const cmaPromise = inChina
    ? fetchJsonWithTimeout(
        `https://api.open-meteo.com/v1/forecast?${new URLSearchParams({
          latitude: String(location.latitude),
          longitude: String(location.longitude),
          models: 'cma_grapes_global',
          current: 'temperature_2m,precipitation,rain,weather_code,cloud_cover',
          timezone: location.timezone || 'auto',
          forecast_days: '1',
        })}`,
        {},
        5000
      )
        .then((d) => d?.current || null)
        .catch(() => null)
    : Promise.resolve(null);

  const nmcPromise =
    inChina && location.nmcStationId
      ? fetchJsonWithTimeout(
          `http://www.nmc.cn/rest/weather?stationid=${encodeURIComponent(location.nmcStationId)}`,
          { 'User-Agent': 'Antigravity-AppleWeatherTheme/2.0' },
          5000
        )
          .then((d) => (d?.data?.real ? d.data : null))
          .catch(() => null)
      : Promise.resolve(null);

  const [primary, cmaCurrent, nmcData] = await Promise.all([
    mainPromise,
    cmaPromise,
    nmcPromise,
  ]);

  return { primary, cmaCurrent, nmcData };
}

function buildThemeJson({ condition, mode, surfaces, slot }) {
  const palette = getPalette(condition, mode);
  const wallpapers = {};
  if (surfaces?.home !== false) {
    wallpapers.home = {
      src: `assets/live-home-${mode}-${slot}.svg`,
      rendering: 'auto',
      opacity: 1,
    };
  }
  if (surfaces?.chat !== false) {
    wallpapers.chat = {
      src: `assets/live-chat-${mode}-${slot}.svg`,
      rendering: 'auto',
      opacity: palette.chatOpacity,
    };
  }

  return {
    id: `apple-weather-live-${mode}`,
    label: 'Apple Weather Live',
    mode,
    seeds: palette.seeds,
    syntax: palette.syntax,
    wallpapers,
  };
}

function computeRenderSignature({
  condition,
  precipIntensity,
  cloudCover,
  windSpeed,
  nowDate,
  surfaces,
}) {
  const cloudBucket = Math.round(cloudCover / 20) * 20;
  const windBucket = Math.round(windSpeed / 10) * 10;
  const moonDay = Math.floor(computeLunarPhase(nowDate) * 29.53);
  const surfKey = `${surfaces?.home !== false ? 'H' : ''}${surfaces?.chat !== false ? 'C' : ''}`;
  return `v2|${condition}|${precipIntensity}|c${cloudBucket}|w${windBucket}|m${moonDay}|${surfKey}`;
}

function applyRenderWithSlotSwap({
  condition,
  cloudCover,
  windSpeed,
  precipIntensity,
  surfaces,
  nowDate,
  previousSlot,
  forcedSlot = null,
}) {
  const nextSlot = forcedSlot || (previousSlot === 'a' ? 'b' : 'a');
  const assetsDir = path.join(PLUGIN_ROOT, 'assets');

  const files = {
    homeDark: path.join(assetsDir, `live-home-dark-${nextSlot}.svg`),
    chatDark: path.join(assetsDir, `live-chat-dark-${nextSlot}.svg`),
    homeLight: path.join(assetsDir, `live-home-light-${nextSlot}.svg`),
    chatLight: path.join(assetsDir, `live-chat-light-${nextSlot}.svg`),
  };

  const svgs = {
    homeDark: generateWeatherSvg({ condition, surface: 'home', mode: 'dark', cloudCover, windSpeed, precipIntensity, nowDate }),
    chatDark: generateWeatherSvg({ condition, surface: 'chat', mode: 'dark', cloudCover, windSpeed, precipIntensity, nowDate }),
    homeLight: generateWeatherSvg({ condition, surface: 'home', mode: 'light', cloudCover, windSpeed, precipIntensity, nowDate }),
    chatLight: generateWeatherSvg({ condition, surface: 'chat', mode: 'light', cloudCover, windSpeed, precipIntensity, nowDate }),
  };

  for (const [key, content] of Object.entries(svgs)) {
    if (Buffer.byteLength(content, 'utf8') > 512 * 1024) {
      throw new Error(`Generated ${key} SVG exceeds 512 KiB limit`);
    }
  }

  const darkJson = JSON.stringify(buildThemeJson({ condition, mode: 'dark', surfaces, slot: nextSlot }), null, 2) + '\n';
  const lightJson = JSON.stringify(buildThemeJson({ condition, mode: 'light', surfaces, slot: nextSlot }), null, 2) + '\n';

  if (Buffer.byteLength(darkJson, 'utf8') > 64 * 1024 || Buffer.byteLength(lightJson, 'utf8') > 64 * 1024) {
    throw new Error('Generated theme JSON exceeds 64 KiB limit');
  }

  // Write all 4 SVGs FIRST so theme JSON never references missing/partial assets
  writeAtomic(files.homeDark, svgs.homeDark);
  writeAtomic(files.chatDark, svgs.chatDark);
  writeAtomic(files.homeLight, svgs.homeLight);
  writeAtomic(files.chatLight, svgs.chatLight);
  writeAtomic(DARK_THEME_PATH, darkJson);
  writeAtomic(LIGHT_THEME_PATH, lightJson);

  // Remove legacy single-mode theme & un-moded SVG files
  const legacyPaths = [
    path.join(PLUGIN_ROOT, 'themes', 'apple-weather-live.json'),
    path.join(assetsDir, 'live-home.svg'),
    path.join(assetsDir, 'live-chat.svg'),
    path.join(assetsDir, 'live-home-a.svg'),
    path.join(assetsDir, 'live-home-b.svg'),
    path.join(assetsDir, 'live-chat-a.svg'),
    path.join(assetsDir, 'live-chat-b.svg'),
  ];
  for (const lp of legacyPaths) removeIfExists(lp);

  return {
    slot: nextSlot,
    sizes: {
      homeDarkBytes: Buffer.byteLength(svgs.homeDark, 'utf8'),
      chatDarkBytes: Buffer.byteLength(svgs.chatDark, 'utf8'),
      homeLightBytes: Buffer.byteLength(svgs.homeLight, 'utf8'),
      chatLightBytes: Buffer.byteLength(svgs.chatLight, 'utf8'),
      darkThemeBytes: Buffer.byteLength(darkJson, 'utf8'),
      lightThemeBytes: Buffer.byteLength(lightJson, 'utf8'),
    },
  };
}

function installSchedule() {
  if (process.platform !== 'win32') {
    return {
      ok: false,
      supported: false,
      reason: 'Windows Scheduled Task is only supported on win32; hooks still auto-refresh on other OSes.',
    };
  }
  const tr = `wscript.exe //B //NoLogo "${VBS_LAUNCHER_PATH}"`;
  execFileSync(
    'schtasks',
    ['/Create', '/F', '/SC', 'MINUTE', '/MO', '15', '/TN', TASK_NAME, '/TR', tr],
    { encoding: 'utf8', stdio: 'pipe' }
  );
  return { ok: true, taskName: TASK_NAME, intervalMinutes: 15, command: tr };
}

function uninstallSchedule() {
  if (process.platform !== 'win32') {
    return { ok: false, supported: false, reason: 'Only supported on win32.' };
  }
  execFileSync('schtasks', ['/Delete', '/F', '/TN', TASK_NAME], {
    encoding: 'utf8',
    stdio: 'pipe',
  });
  return { ok: true, taskName: TASK_NAME, deleted: true };
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args[key] = true;
      } else {
        args[key] = next;
        i++;
      }
    }
  }
  return args;
}

function parseToggle(value) {
  if (value === true) return true;
  const s = String(value).toLowerCase().trim();
  if (['on', 'true', '1', 'yes', 'enable', 'enabled', 'ip'].includes(s)) return true;
  if (['off', 'false', '0', 'no', 'disable', 'disabled', 'manual'].includes(s)) return false;
  throw new Error(`Invalid toggle value "${value}". Use "on" or "off".`);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const quiet = Boolean(args.quiet);

  if (args['verify-contrast']) {
    const result = verifyAllPalettes();
    console.log(JSON.stringify(result, null, 2));
    if (!result.ok) process.exit(1);
    return;
  }

  if (args['install-schedule']) {
    console.log(JSON.stringify(installSchedule(), null, 2));
    return;
  }

  if (args['uninstall-schedule']) {
    console.log(JSON.stringify(uninstallSchedule(), null, 2));
    return;
  }

  let config = normalizeConfig(readJson(CONFIG_PATH, null));
  const prevState = readJson(STATE_PATH, null);

  if (args.status) {
    console.log(JSON.stringify({ config, state: prevState }, null, 2));
    return;
  }

  let forceRender = Boolean(args.force);
  const forcedSlot = args.slot === 'a' || args.slot === 'b' ? args.slot : null;

  // Reset to Beijing default (IP tracking OFF)
  if (args['reset-default']) {
    config = createDefaultConfig();
    writeAtomic(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n');
    forceRender = true;
  }

  // Toggle opt-in IP geolocation
  if (args['track-ip'] !== undefined || args['location-mode'] !== undefined) {
    const enableIp =
      args['track-ip'] !== undefined
        ? parseToggle(args['track-ip'])
        : parseToggle(args['location-mode']);
    config.trackIp = enableIp;
    config.locationMode = enableIp ? 'ip' : 'manual';
    config.previewCondition = null;
    writeAtomic(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n');
    forceRender = true;
  }

  // Explicit city or coordinates (always turns IP tracking OFF)
  if (args.city) {
    const resolved = await geocodeCity(args.city);
    config.location = resolved;
    config.trackIp = false;
    config.locationMode = 'manual';
    config.previewCondition = null;
    writeAtomic(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n');
    forceRender = true;
  } else if (args.lat && args.lon) {
    const lat = Number(args.lat);
    const lon = Number(args.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      throw new Error('Invalid --lat or --lon coordinates');
    }
    const nextLoc = {
      name: args.name || `${lat.toFixed(4)}, ${lon.toFixed(4)}`,
      displayName: args.name || `${lat.toFixed(4)}, ${lon.toFixed(4)}`,
      latitude: Number(lat.toFixed(4)),
      longitude: Number(lon.toFixed(4)),
      timezone: args.tz || 'auto',
    };
    if (args['nmc-station']) {
      nextLoc.nmcStationId = String(args['nmc-station']);
    }
    config.location = nextLoc;
    config.trackIp = false;
    config.locationMode = 'manual';
    config.previewCondition = null;
    writeAtomic(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n');
    forceRender = true;
  }

  // Preview mode (supports short aliases; renders BOTH dark + light paired themes)
  if (args.preview) {
    const rawCond = String(args.preview).toLowerCase();
    const cond = PALETTES_DARK[rawCond] ? rawCond : PREVIEW_ALIASES[rawCond];
    if (!cond || !PALETTES_DARK[cond]) {
      throw new Error(
        `未知天气状态 "${rawCond}"。支持的值: ${Object.keys(PALETTES_DARK).join(', ')} (别名: ${Object.keys(PREVIEW_ALIASES).join(', ')})`
      );
    }
    config.previewCondition = cond;
    writeAtomic(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n');

    const previewDefaults = {
      'clear-day': { cloudCover: 12, windSpeed: 8, precipIntensity: 'light' },
      'golden-hour': { cloudCover: 38, windSpeed: 10, precipIntensity: 'light' },
      'partly-cloudy-day': { cloudCover: 56, windSpeed: 14, precipIntensity: 'light' },
      'overcast-day': { cloudCover: 94, windSpeed: 15, precipIntensity: 'light' },
      'fog-day': { cloudCover: 80, windSpeed: 5, precipIntensity: 'light' },
      'rain-day': { cloudCover: 92, windSpeed: 18, precipIntensity: 'heavy' },
      'thunderstorm-day': { cloudCover: 100, windSpeed: 30, precipIntensity: 'downpour' },
      'snow-day': { cloudCover: 86, windSpeed: 12, precipIntensity: 'moderate' },
      'clear-night': { cloudCover: 8, windSpeed: 6, precipIntensity: 'light' },
      'partly-cloudy-night': { cloudCover: 50, windSpeed: 10, precipIntensity: 'light' },
      'overcast-night': { cloudCover: 94, windSpeed: 14, precipIntensity: 'light' },
      'fog-night': { cloudCover: 82, windSpeed: 5, precipIntensity: 'light' },
      'rain-night': { cloudCover: 92, windSpeed: 18, precipIntensity: 'heavy' },
      'thunderstorm-night': { cloudCover: 100, windSpeed: 32, precipIntensity: 'downpour' },
      'snow-night': { cloudCover: 86, windSpeed: 12, precipIntensity: 'moderate' },
    }[cond];

    const nowDate = new Date();
    const rendered = applyRenderWithSlotSwap({
      condition: cond,
      ...previewDefaults,
      surfaces: config.surfaces,
      nowDate,
      previousSlot: prevState?.assetSlot || 'b',
      forcedSlot,
    });

    const state = {
      mode: 'preview',
      condition: cond,
      conditionMeta: CONDITION_META[cond],
      locationMode: config.locationMode,
      trackIp: config.trackIp,
      assetSlot: rendered.slot,
      renderSignature: computeRenderSignature({
        condition: cond,
        ...previewDefaults,
        nowDate,
        surfaces: config.surfaces,
      }),
      updatedAt: nowDate.toISOString(),
      location: config.location,
      sizes: rendered.sizes,
    };
    writeAtomic(STATE_PATH, JSON.stringify(state, null, 2) + '\n');
    if (!quiet) console.log(JSON.stringify(state, null, 2));
    return;
  }

  if (args.live) {
    config.previewCondition = null;
    writeAtomic(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n');
    forceRender = true;
  }

  if (config.previewCondition && !args.force && !args.live) {
    if (!quiet) {
      console.log(
        JSON.stringify({
          skipped: true,
          reason: 'preview-locked',
          condition: config.previewCondition,
        })
      );
    }
    return;
  }

  // Opt-in IP geolocation: ONLY runs when user explicitly enabled trackIp === true
  let ipLookupStatus = 'disabled';
  if (config.trackIp) {
    const ipLoc = await resolveLocationByIp();
    if (ipLoc) {
      config.location = ipLoc;
      writeAtomic(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n');
      ipLookupStatus = 'resolved';
    } else {
      ipLookupStatus = 'fallback-last-location';
    }
  }

  const { primary: data, cmaCurrent, nmcData } = await fetchLiveWeather(config.location);
  const effectiveTz = data.timezone || config.location.timezone || 'auto';
  if (data.timezone && config.location.timezone === 'auto') {
    config.location.timezone = data.timezone;
    writeAtomic(CONFIG_PATH, JSON.stringify(config, null, 2) + '\n');
  }

  const classified = classifyWeather(data.current, data.daily, {
    cmaCurrent,
    nmcData,
    timeZone: effectiveTz,
  });

  const nmcTemp = parseNmcNumber(nmcData?.real?.weather?.temperature);
  const nmcFeels = parseNmcNumber(nmcData?.real?.weather?.feelst);
  const nmcHumidity = parseNmcNumber(nmcData?.real?.weather?.humidity);
  const cmaTemp = cmaCurrent ? parseNmcNumber(cmaCurrent.temperature_2m) : null;

  const tempDisplay = nmcTemp ?? cmaTemp ?? data.current.temperature_2m;
  const feelsDisplay = nmcFeels ?? data.current.apparent_temperature;
  const humidityDisplay = nmcHumidity ?? data.current.relative_humidity_2m;

  const nowDate = new Date();
  const renderSignature = computeRenderSignature({
    condition: classified.condition,
    precipIntensity: classified.precipIntensity,
    cloudCover: classified.cloudCover,
    windSpeed: classified.windSpeed,
    nowDate,
    surfaces: config.surfaces,
  });

  let assetSlot = forcedSlot || prevState?.assetSlot || 'a';
  let sizes = prevState?.sizes || null;
  const assetsDir = path.join(PLUGIN_ROOT, 'assets');
  const allAssetsExist =
    fs.existsSync(path.join(assetsDir, `live-home-dark-${assetSlot}.svg`)) &&
    fs.existsSync(path.join(assetsDir, `live-chat-dark-${assetSlot}.svg`)) &&
    fs.existsSync(path.join(assetsDir, `live-home-light-${assetSlot}.svg`)) &&
    fs.existsSync(path.join(assetsDir, `live-chat-light-${assetSlot}.svg`)) &&
    fs.existsSync(DARK_THEME_PATH) &&
    fs.existsSync(LIGHT_THEME_PATH);

  const needsRender =
    forceRender ||
    Boolean(forcedSlot) ||
    !prevState ||
    prevState.renderSignature !== renderSignature ||
    !allAssetsExist;

  if (needsRender) {
    const rendered = applyRenderWithSlotSwap({
      condition: classified.condition,
      cloudCover: classified.cloudCover,
      windSpeed: classified.windSpeed,
      precipIntensity: classified.precipIntensity,
      surfaces: config.surfaces,
      nowDate,
      previousSlot: prevState?.assetSlot || 'b',
      forcedSlot,
    });
    assetSlot = rendered.slot;
    sizes = rendered.sizes;
  }

  const state = {
    mode: 'live',
    updatedAt: nowDate.toISOString(),
    locationMode: config.locationMode,
    trackIp: config.trackIp,
    ipLookupStatus,
    location: config.location,
    condition: classified.condition,
    conditionMeta: CONDITION_META[classified.condition],
    assetSlot,
    renderSignature,
    rerendered: needsRender,
    weather: {
      observedAtLocal: classified.observedAtLocal,
      timezone: effectiveTz,
      temperatureC: tempDisplay,
      apparentTemperatureC: feelsDisplay,
      humidityPct: humidityDisplay,
      windSpeedKmh: classified.windSpeed,
      cloudCoverPct: classified.cloudCover,
      isDay: classified.isDay,
      isTwilight: classified.isTwilight,
      lunarPhase: Number(computeLunarPhase(nowDate).toFixed(3)),
      wmoCode: classified.wmoCode,
      wmoLabelZh: classified.wmoLabelZh,
      precipIntensity: classified.precipIntensity,
      drizzleBiasFiltered: classified.drizzleBiasFiltered,
      nmcStation: nmcData?.real?.station?.city || null,
      nmcPublishTime: nmcData?.real?.publish_time || null,
      nmcRealInfo: classified.nmcRealInfo,
      nmcForecastInfo: classified.nmcForecastInfo,
      nmcRealRainMm: classified.nmcRealRain,
      nmcRain1hMm: classified.nmcRain1h,
      nmcWarnAlert: classified.nmcWarnAlert,
      sourcesUsed: classified.sourcesUsed,
      sunrise: data.daily?.sunrise?.[0] || null,
      sunset: data.daily?.sunset?.[0] || null,
      tempMaxC: data.daily?.temperature_2m_max?.[0] ?? null,
      tempMinC: data.daily?.temperature_2m_min?.[0] ?? null,
    },
    sizes,
  };

  writeAtomic(STATE_PATH, JSON.stringify(state, null, 2) + '\n');
  if (!quiet) console.log(JSON.stringify(state, null, 2));
}

main().catch((err) => {
  console.error(err?.message || String(err));
  process.exit(1);
});
