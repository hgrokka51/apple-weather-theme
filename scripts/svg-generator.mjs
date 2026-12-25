// Apple Weather-inspired Realistic Animated SVG Wallpaper Engine (Zero-Filter Dark + Light Edition)
// - Strictly ZERO <filter> / feGaussianBlur nodes: all softness is pure multi-stop radial/linear gradients.
// - Animations use ONLY GPU-composited transform: translate3d(...) and opacity for zero lag.
// - Safe for <img src="data:image/svg+xml,..."> (no scripts, no external resources, no DTD).

import { getPalette } from './palettes.mjs';

const SYNODIC_MONTH_DAYS = 29.53058867;
const NEW_MOON_EPOCH_MS = Date.UTC(2000, 0, 6, 18, 14, 0);

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fmt(n) {
  return Number(n.toFixed(1));
}

export function computeLunarPhase(date = new Date()) {
  const days = (date.getTime() - NEW_MOON_EPOCH_MS) / 86400000;
  const wrapped = ((days % SYNODIC_MONTH_DAYS) + SYNODIC_MONTH_DAYS) % SYNODIC_MONTH_DAYS;
  return wrapped / SYNODIC_MONTH_DAYS; // 0 = new, 0.25 = first quarter, 0.5 = full, 0.75 = last quarter
}

function buildSkyStops(colors) {
  const last = colors.length - 1;
  return colors
    .map((c, idx) => {
      const pct = Math.round((idx / last) * 100);
      return `<stop offset="${pct}%" stop-color="${c}"/>`;
    })
    .join('');
}

function buildLitMoonPath(cx, cy, r, phase) {
  const yTop = fmt(cy - r);
  const yBot = fmt(cy + r);
  const rx = Math.abs(Math.cos(phase * Math.PI * 2)) * r;

  if (phase < 0.02 || phase > 0.98) return '';
  if (phase > 0.48 && phase < 0.52) {
    return `M ${fmt(cx)} ${yTop} A ${fmt(r)} ${fmt(r)} 0 1 1 ${fmt(cx)} ${yBot} A ${fmt(r)} ${fmt(r)} 0 1 1 ${fmt(cx)} ${yTop} Z`;
  }
  if (phase <= 0.5) {
    const outer = `M ${fmt(cx)} ${yTop} A ${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(cx)} ${yBot}`;
    if (rx < 0.4) return `${outer} L ${fmt(cx)} ${yTop} Z`;
    const sweep = phase < 0.25 ? 0 : 1;
    return `${outer} A ${fmt(rx)} ${fmt(r)} 0 0 ${sweep} ${fmt(cx)} ${yTop} Z`;
  }
  const outer = `M ${fmt(cx)} ${yTop} A ${fmt(r)} ${fmt(r)} 0 0 0 ${fmt(cx)} ${yBot}`;
  if (rx < 0.4) return `${outer} L ${fmt(cx)} ${yTop} Z`;
  const sweep = phase < 0.75 ? 0 : 1;
  return `${outer} A ${fmt(rx)} ${fmt(r)} 0 0 ${sweep} ${fmt(cx)} ${yTop} Z`;
}

function getCloudTheme(condition, isLight) {
  const darkMap = {
    'clear-day': { base: '#E8F4FF', shadow: '#8EBEE8', body: '#F7FBFF', rim: '#FFFFFF', count: 4, opHome: 0.46, opChat: 0.22, golden: false, cirrus: 4 },
    'partly-cloudy-day': { base: '#D9EBFA', shadow: '#7BA1C7', body: '#F0F6FC', rim: '#FFFFFF', count: 8, opHome: 0.74, opChat: 0.34, golden: false, cirrus: 4 },
    'golden-hour': { base: '#B87488', shadow: '#4B3A63', body: '#D98E7E', rim: '#FFD19C', count: 7, opHome: 0.72, opChat: 0.34, golden: true, cirrus: 4 },
    'overcast-day': { base: '#7F94A8', shadow: '#4C6073', body: '#9EB1C2', rim: '#DCE6F0', count: 11, opHome: 0.84, opChat: 0.40, golden: false, cirrus: 2 },
    'fog-day': { base: '#97ABB8', shadow: '#5B6E7D', body: '#B5C7D4', rim: '#E4EEF5', count: 6, opHome: 0.62, opChat: 0.28, golden: false, cirrus: 0 },
    'rain-day': { base: '#5C738A', shadow: '#304254', body: '#6F879E', rim: '#AFC2D4', count: 11, opHome: 0.86, opChat: 0.42, golden: false, cirrus: 0 },
    'thunderstorm-day': { base: '#404F63', shadow: '#1D2736', body: '#526278', rim: '#93A5BD', count: 12, opHome: 0.90, opChat: 0.44, golden: false, cirrus: 0 },
    'snow-day': { base: '#A1C0DE', shadow: '#5F7F9E', body: '#C8DDF0', rim: '#F2F8FD', count: 9, opHome: 0.78, opChat: 0.38, golden: false, cirrus: 2 },
    'clear-night': { base: '#2B4269', shadow: '#111F38', body: '#37537F', rim: '#7E9EC9', count: 2, opHome: 0.22, opChat: 0.12, golden: false, cirrus: 2 },
    'partly-cloudy-night': { base: '#314970', shadow: '#13203A', body: '#45618C', rim: '#A3BFE3', count: 7, opHome: 0.62, opChat: 0.28, golden: false, cirrus: 3 },
    'overcast-night': { base: '#2D3C52', shadow: '#141D2B', body: '#3B4E69', rim: '#7289A6', count: 11, opHome: 0.76, opChat: 0.34, golden: false, cirrus: 0 },
    'fog-night': { base: '#314252', shadow: '#16212E', body: '#435769', rim: '#7D95AB', count: 6, opHome: 0.56, opChat: 0.26, golden: false, cirrus: 0 },
    'rain-night': { base: '#263A54', shadow: '#101A2B', body: '#334C6B', rim: '#6985A6', count: 11, opHome: 0.80, opChat: 0.36, golden: false, cirrus: 0 },
    'thunderstorm-night': { base: '#252B47', shadow: '#0E1221', body: '#333B5E', rim: '#737DA8', count: 12, opHome: 0.86, opChat: 0.40, golden: false, cirrus: 0 },
    'snow-night': { base: '#3B567D', shadow: '#182945', body: '#527099', rim: '#9CB8DB', count: 9, opHome: 0.72, opChat: 0.32, golden: false, cirrus: 2 },
  };
  const lightMap = {
    'clear-day': { base: '#F2F8FF', shadow: '#B5D6F5', body: '#FFFFFF', rim: '#FFFFFF', count: 4, opHome: 0.64, opChat: 0.30, golden: false, cirrus: 4 },
    'partly-cloudy-day': { base: '#E4EFFA', shadow: '#9EBEDB', body: '#FFFFFF', rim: '#FFFFFF', count: 8, opHome: 0.84, opChat: 0.42, golden: false, cirrus: 4 },
    'golden-hour': { base: '#E8B8BA', shadow: '#A17494', body: '#F7CFC0', rim: '#FFF0D6', count: 7, opHome: 0.78, opChat: 0.36, golden: true, cirrus: 4 },
    'overcast-day': { base: '#B9C8D6', shadow: '#7D92A6', body: '#D9E3EC', rim: '#F7FAFC', count: 11, opHome: 0.82, opChat: 0.38, golden: false, cirrus: 2 },
    'fog-day': { base: '#C8D6DF', shadow: '#8FA3B2', body: '#E6EEF2', rim: '#FFFFFF', count: 6, opHome: 0.70, opChat: 0.30, golden: false, cirrus: 0 },
    'rain-day': { base: '#8FA5BA', shadow: '#586E85', body: '#AABCCF', rim: '#DCE6F0', count: 11, opHome: 0.84, opChat: 0.40, golden: false, cirrus: 0 },
    'thunderstorm-day': { base: '#6F7E94', shadow: '#3D4B61', body: '#8897AD', rim: '#C2CDD9', count: 12, opHome: 0.86, opChat: 0.42, golden: false, cirrus: 0 },
    'snow-day': { base: '#C8DCF0', shadow: '#8FAEC9', body: '#EDF5FC', rim: '#FFFFFF', count: 9, opHome: 0.82, opChat: 0.38, golden: false, cirrus: 2 },
    'clear-night': { base: '#7B94BD', shadow: '#4B638C', body: '#A5B9D9', rim: '#DCE7F7', count: 2, opHome: 0.30, opChat: 0.14, golden: false, cirrus: 2 },
    'partly-cloudy-night': { base: '#7C93B8', shadow: '#4A5E80', body: '#A4B7D6', rim: '#DAE5F5', count: 7, opHome: 0.62, opChat: 0.28, golden: false, cirrus: 3 },
    'overcast-night': { base: '#8493A8', shadow: '#526178', body: '#A8B5C7', rim: '#D7DFE8', count: 11, opHome: 0.72, opChat: 0.32, golden: false, cirrus: 0 },
    'fog-night': { base: '#8D9FB0', shadow: '#5A6D80', body: '#B5C4D1', rim: '#DDE6ED', count: 6, opHome: 0.60, opChat: 0.26, golden: false, cirrus: 0 },
    'rain-night': { base: '#6F86A3', shadow: '#425673', body: '#91A6C2', rim: '#C6D4E6', count: 11, opHome: 0.78, opChat: 0.34, golden: false, cirrus: 0 },
    'thunderstorm-night': { base: '#5F6787', shadow: '#353C59', body: '#7C84A6', rim: '#B8BFD9', count: 12, opHome: 0.82, opChat: 0.36, golden: false, cirrus: 0 },
    'snow-night': { base: '#8EAAC9', shadow: '#5A7699', body: '#B5CCE3', rim: '#E3EEF7', count: 9, opHome: 0.74, opChat: 0.32, golden: false, cirrus: 2 },
  };
  const table = isLight ? lightMap : darkMap;
  return table[condition] || table['overcast-night'];
}

function buildVolumetricCloud(x, y, scale, opacity, isGolden, rand) {
  const stretch = 0.92 + rand() * 0.28;
  const rx = (v) => fmt(v * scale * stretch);
  const ry = (v) => fmt(v * scale);
  const ox = (v) => fmt(x + v * scale * stretch);
  const oy = (v) => fmt(y + v * scale);

  const rimShiftY = isGolden ? 26 : -20;
  const shadowShiftY = isGolden ? -16 : 22;

  return `<g opacity="${fmt(opacity)}">
    <ellipse cx="${ox(0)}" cy="${oy(16)}" rx="${rx(225)}" ry="${ry(78)}" fill="url(#cBase)"/>
    <ellipse cx="${ox(-92)}" cy="${oy(22)}" rx="${rx(135)}" ry="${ry(60)}" fill="url(#cBase)"/>
    <ellipse cx="${ox(98)}" cy="${oy(20)}" rx="${rx(142)}" ry="${ry(56)}" fill="url(#cBase)"/>
    <ellipse cx="${ox(-18)}" cy="${oy(shadowShiftY)}" rx="${rx(185)}" ry="${ry(58)}" fill="url(#cShadow)"/>
    <ellipse cx="${ox(78)}" cy="${oy(shadowShiftY + 4)}" rx="${rx(118)}" ry="${ry(44)}" fill="url(#cShadow)"/>
    <ellipse cx="${ox(-58)}" cy="${oy(-8)}" rx="${rx(112)}" ry="${ry(64)}" fill="url(#cBody)"/>
    <ellipse cx="${ox(26)}" cy="${oy(-18)}" rx="${rx(126)}" ry="${ry(72)}" fill="url(#cBody)"/>
    <ellipse cx="${ox(96)}" cy="${oy(0)}" rx="${rx(96)}" ry="${ry(50)}" fill="url(#cBody)"/>
    <ellipse cx="${ox(18)}" cy="${oy(rimShiftY)}" rx="${rx(120)}" ry="${ry(44)}" fill="url(#cRim)"/>
    <ellipse cx="${ox(-56)}" cy="${oy(rimShiftY + 6)}" rx="${rx(88)}" ry="${ry(34)}" fill="url(#cRim)"/>
  </g>`;
}

function buildCirrusBand(x, y, rx, ry, angle, opacity) {
  return `<ellipse cx="${fmt(x)}" cy="${fmt(y)}" rx="${fmt(rx)}" ry="${fmt(ry)}" transform="rotate(${fmt(angle)} ${fmt(x)} ${fmt(y)})" fill="url(#cCirrus)" opacity="${fmt(opacity)}"/>`;
}

function buildCloudLayers({ condition, surface, isLight, cloudCover = 50, windSpeed = 12, seed = 101 }) {
  const rand = mulberry32(seed);
  const isChat = surface === 'chat';
  const cfg = getCloudTheme(condition, isLight);
  const coverFactor = Math.max(0.25, Math.min(1, cloudCover / 100));
  const speedBoost = Math.max(0.68, Math.min(1.55, 0.78 + windSpeed / 36));

  const defs = `
    <radialGradient id="cBase" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="${cfg.base}" stop-opacity="0.72"/>
      <stop offset="52%" stop-color="${cfg.base}" stop-opacity="0.34"/>
      <stop offset="100%" stop-color="${cfg.base}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="cShadow" cx="0.5" cy="0.58" r="0.5">
      <stop offset="0%" stop-color="${cfg.shadow}" stop-opacity="0.74"/>
      <stop offset="55%" stop-color="${cfg.shadow}" stop-opacity="0.32"/>
      <stop offset="100%" stop-color="${cfg.shadow}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="cBody" cx="0.48" cy="0.42" r="0.5">
      <stop offset="0%" stop-color="${cfg.body}" stop-opacity="0.86"/>
      <stop offset="50%" stop-color="${cfg.body}" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="${cfg.body}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="cRim" cx="0.5" cy="${cfg.golden ? '0.62' : '0.36'}" r="0.5">
      <stop offset="0%" stop-color="${cfg.rim}" stop-opacity="${cfg.golden ? '0.78' : '0.82'}"/>
      <stop offset="48%" stop-color="${cfg.rim}" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="${cfg.rim}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="cCirrus" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0%" stop-color="${cfg.rim}" stop-opacity="0.46"/>
      <stop offset="55%" stop-color="${cfg.body}" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="${cfg.body}" stop-opacity="0"/>
    </radialGradient>
  `;

  const cirrusItems = [];
  for (let i = 0; i < cfg.cirrus; i++) {
    const cx = rand() * 1920;
    const cy = 70 + rand() * 260;
    const rx = 240 + rand() * 280;
    const ry = 18 + rand() * 24;
    const ang = -5 + rand() * 10;
    const op = (isChat ? 0.25 : 0.48) * (0.65 + rand() * 0.45);
    cirrusItems.push(buildCirrusBand(cx, cy, rx, ry, ang, op));
    cirrusItems.push(buildCirrusBand(cx + 1920, cy, rx, ry, ang, op));
  }

  const baseOp = isChat ? cfg.opChat : cfg.opHome;
  const count = Math.max(0, cloudCover === 0 ? 0 : Math.max(2, Math.round(cfg.count * (0.62 + coverFactor * 0.48))));
  const back = [];
  const front = [];

  for (let i = 0; i < count; i++) {
    const isFront = i % 2 === 0;
    const x = Math.round(rand() * 1920);
    const y = isFront
      ? (isChat ? 75 + rand() * 420 : 85 + rand() * 340)
      : (isChat ? 45 + rand() * 320 : 40 + rand() * 260);
    const scale = (isFront ? 1.1 : 0.78) + rand() * 0.8;
    const op = baseOp * (isFront ? 0.92 : 0.65) * (0.76 + rand() * 0.34);
    const c1 = buildVolumetricCloud(x, y, scale, op, cfg.golden, rand);
    const c2 = buildVolumetricCloud(x + 1920, y, scale, op, cfg.golden, rand);
    if (isFront) front.push(c1, c2);
    else back.push(c1, c2);
  }

  const farDur = fmt(138 / speedBoost);
  const nearDur = fmt(84 / speedBoost);
  const cirrusDur = fmt(210 / speedBoost);

  return {
    defs,
    css: `
      .cirrus-drift { animation: driftX ${cirrusDur}s linear infinite; will-change: transform; }
      .clouds-back { animation: driftX ${farDur}s linear infinite; will-change: transform; }
      .clouds-front { animation: driftX ${nearDur}s linear infinite; will-change: transform; }
      @keyframes driftX { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(-1920px, 0, 0); } }
    `,
    markup: `
      ${cirrusItems.length ? `<g class="cirrus-drift">${cirrusItems.join('')}</g>` : ''}
      <g class="clouds-back">${back.join('')}</g>
      <g class="clouds-front">${front.join('')}</g>
    `,
  };
}

function buildSolarAtmosphere({ condition, surface, isLight, mode }) {
  const isChat = surface === 'chat';
  const isGolden = condition === 'golden-hour';
  const palette = getPalette(condition, mode);
  const sunX = isGolden ? 960 : 1490;
  const sunY = isGolden ? (isChat ? 600 : 540) : 170;

  const flares = isChat
    ? ''
    : `
      <g opacity="${isLight ? '0.42' : '0.58'}">
        <circle cx="${sunX - 240}" cy="${sunY + 145}" r="36" fill="url(#flareWarm)" opacity="0.16"/>
        <circle cx="${sunX - 410}" cy="${sunY + 250}" r="64" fill="url(#flareRing)" opacity="0.10"/>
        <circle cx="${sunX - 590}" cy="${sunY + 360}" r="24" fill="url(#flareCyan)" opacity="0.12"/>
        <circle cx="${sunX - 780}" cy="${sunY + 475}" r="92" fill="url(#flareRing)" opacity="0.06"/>
      </g>
    `;

  const horizonWash = isGolden
    ? `
      <ellipse cx="${sunX}" cy="${sunY + 70}" rx="1220" ry="300" fill="url(#goldenHorizon)" class="sun-breathe"/>
      <ellipse cx="${sunX}" cy="${sunY + 15}" rx="680" ry="185" fill="url(#goldenCore)" opacity="${isChat ? '0.45' : '0.82'}"/>
    `
    : `
      <ellipse cx="${sunX}" cy="${sunY + 220}" rx="740" ry="420" fill="url(#crepuscularWash)" class="sun-breathe"/>
    `;

  return {
    defs: `
      <radialGradient id="sunMieWide" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="${palette.sky.sunCore}" stop-opacity="${isChat ? '0.50' : '0.92'}"/>
        <stop offset="9%" stop-color="${palette.sky.sunMid}" stop-opacity="${isChat ? '0.32' : '0.68'}"/>
        <stop offset="28%" stop-color="${palette.sky.sunOuter}" stop-opacity="${isChat ? '0.16' : '0.34'}"/>
        <stop offset="65%" stop-color="${palette.sky.sunOuter}" stop-opacity="${isChat ? '0.05' : '0.10'}"/>
        <stop offset="100%" stop-color="${palette.sky.sunOuter}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="sunDiscCore" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="1"/>
        <stop offset="32%" stop-color="${palette.sky.sunCore}" stop-opacity="0.96"/>
        <stop offset="64%" stop-color="${palette.sky.sunMid}" stop-opacity="0.34"/>
        <stop offset="100%" stop-color="${palette.sky.sunMid}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="crepuscularWash" cx="0.5" cy="0.2" r="0.65">
        <stop offset="0%" stop-color="#FFF7D6" stop-opacity="${isChat ? '0.12' : '0.24'}"/>
        <stop offset="55%" stop-color="#9CD5FF" stop-opacity="${isChat ? '0.04' : '0.08'}"/>
        <stop offset="100%" stop-color="#9CD5FF" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="goldenHorizon" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#FFC17E" stop-opacity="${isChat ? '0.38' : '0.78'}"/>
        <stop offset="40%" stop-color="#D9727B" stop-opacity="${isChat ? '0.20' : '0.42'}"/>
        <stop offset="75%" stop-color="${isLight ? '#E6BCC4' : '#5C4072'}" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="${isLight ? '#F6EFF2' : '#1D1930'}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="goldenCore" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#FFF3CC" stop-opacity="0.88"/>
        <stop offset="35%" stop-color="#FFB173" stop-opacity="0.36"/>
        <stop offset="100%" stop-color="#E8767E" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="flareWarm" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#FFF3CC" stop-opacity="0.8"/>
        <stop offset="65%" stop-color="#FFD08A" stop-opacity="0.25"/>
        <stop offset="100%" stop-color="#FFD08A" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="flareCyan" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#D4F2FF" stop-opacity="0.75"/>
        <stop offset="70%" stop-color="#8FD4FF" stop-opacity="0.2"/>
        <stop offset="100%" stop-color="#8FD4FF" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="flareRing" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0"/>
        <stop offset="70%" stop-color="#FFE6B8" stop-opacity="0.18"/>
        <stop offset="88%" stop-color="#C9EAFF" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="#C9EAFF" stop-opacity="0"/>
      </radialGradient>
    `,
    css: `
      .sun-breathe { animation: sunPulse 14s ease-in-out infinite; }
      @keyframes sunPulse { 0%, 100% { opacity: 0.84; } 50% { opacity: 1; } }
    `,
    markup: `
      ${horizonWash}
      <circle cx="${sunX}" cy="${sunY}" r="${isGolden ? 860 : 720}" fill="url(#sunMieWide)" class="sun-breathe"/>
      <circle cx="${sunX}" cy="${sunY}" r="${isGolden ? 105 : 88}" fill="url(#sunDiscCore)" opacity="${isChat ? '0.58' : '0.96'}"/>
      ${flares}
    `,
  };
}

function buildMoonAndStars({ condition, surface, isLight, nowDate, seed = 404 }) {
  const rand = mulberry32(seed);
  const isChat = surface === 'chat';
  const isPartly = condition === 'partly-cloudy-night';
  const phase = computeLunarPhase(nowDate);

  const milkyWay = isPartly || isLight
    ? ''
    : `
      <ellipse cx="960" cy="410" rx="1250" ry="205" transform="rotate(-21 960 410)" fill="url(#milkyWayGrad)" opacity="${isChat ? '0.18' : '0.36'}"/>
      <ellipse cx="920" cy="400" rx="900" ry="95" transform="rotate(-21 920 400)" fill="url(#milkyWayCore)" opacity="${isChat ? '0.14' : '0.28'}"/>
    `;

  const starCount = isPartly ? (isChat ? 48 : 88) : (isChat ? 95 : 195);
  const starColors = isLight
    ? ['#FFFFFF', '#EEF5FF', '#DCE9FC', '#FFF7E0']
    : ['#CFE4FF', '#E8F2FF', '#FFFFFF', '#FFF7E0', '#FFE4B8'];
  const groups = [[], [], []];
  const heroStars = [];

  for (let i = 0; i < starCount; i++) {
    const x = fmt(rand() * 1920);
    // On light mode keep stars in upper sky where the sky band is deep enough for contrast
    const maxY = isLight ? (isChat ? 520 : 540) : (isChat ? 980 : 790);
    const y = fmt(rand() * maxY);
    const r = fmt(0.55 + Math.pow(rand(), 2.6) * 2.15);
    const color = starColors[Math.floor(rand() * starColors.length)];
    const opBase = isLight ? (isChat ? 0.25 : 0.45) : (isChat ? 0.34 : 0.56);
    const op = fmt(opBase + rand() * 0.42);
    groups[i % 3].push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${op}"/>`);

    if (!isPartly && i < (isChat ? 3 : 7) && r > 1.35) {
      const arm = fmt(r * 4.2);
      heroStars.push(
        `<g opacity="${fmt(isChat ? 0.46 : 0.78)}">
          <circle cx="${x}" cy="${y}" r="${fmt(r * 3.8)}" fill="url(#starGlow)"/>
          <line x1="${fmt(x - arm)}" y1="${y}" x2="${fmt(x + arm)}" y2="${y}" stroke="${color}" stroke-width="0.9" opacity="0.75"/>
          <line x1="${x}" y1="${fmt(y - arm)}" x2="${x}" y2="${fmt(y + arm)}" stroke="${color}" stroke-width="0.9" opacity="0.75"/>
        </g>`
      );
    }
  }

  const moonX = isChat ? 1560 : 1465;
  const moonY = isChat ? 200 : 210;
  const moonR = isChat ? 34 : 42;
  const litPath = buildLitMoonPath(moonX, moonY, moonR, phase);
  const moonOp = isChat ? 0.72 : 0.96;

  const maria = [
    [-0.36, -0.22, 0.34, 0.25, -18, 0.16],
    [0.08, -0.32, 0.28, 0.20, 12, 0.13],
    [0.32, -0.04, 0.24, 0.26, 8, 0.12],
    [-0.18, 0.12, 0.30, 0.22, -10, 0.14],
    [0.14, 0.26, 0.22, 0.16, 22, 0.10],
    [-0.48, 0.18, 0.18, 0.15, -24, 0.11],
  ]
    .map(
      ([dx, dy, rx, ry, rot, op]) =>
        `<ellipse cx="${fmt(moonX + dx * moonR)}" cy="${fmt(moonY + dy * moonR)}" rx="${fmt(rx * moonR)}" ry="${fmt(ry * moonR)}" transform="rotate(${rot} ${fmt(moonX + dx * moonR)} ${fmt(moonY + dy * moonR)})" fill="#8C9DB5" opacity="${op}"/>`
    )
    .join('');

  const litMoonMarkup = litPath
    ? `<g clip-path="url(#moonDiscClip)" mask="url(#moonPhaseMask)" opacity="${moonOp}">
         <circle cx="${moonX}" cy="${moonY}" r="${moonR}" fill="url(#moonSurface)"/>
         ${maria}
       </g>
       <circle cx="${moonX}" cy="${moonY}" r="${fmt(moonR + 1.5)}" fill="none" stroke="#FFFFFF" stroke-width="1.2" opacity="${isChat ? '0.12' : '0.24'}" mask="url(#moonPhaseMask)"/>`
    : '';

  const shootingStar =
    isPartly || isChat
      ? ''
      : `<g class="meteor">
           <line x1="1260" y1="120" x2="1465" y2="215" stroke="url(#meteorGrad)" stroke-width="2" stroke-linecap="round"/>
         </g>`;

  return {
    defs: `
      <radialGradient id="milkyWayGrad" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#8EB4EB" stop-opacity="0.45"/>
        <stop offset="45%" stop-color="#4A72B5" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#0A1633" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="milkyWayCore" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#DCEAFF" stop-opacity="0.42"/>
        <stop offset="55%" stop-color="#8CB8F2" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="#0A1633" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="starGlow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.65"/>
        <stop offset="40%" stop-color="#BFD9FF" stop-opacity="0.18"/>
        <stop offset="100%" stop-color="#BFD9FF" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="lunarHalo" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="${isLight ? '0.45' : isChat ? '0.26' : '0.48'}"/>
        <stop offset="22%" stop-color="#A6C8F5" stop-opacity="${isChat ? '0.14' : '0.26'}"/>
        <stop offset="55%" stop-color="#4B78BD" stop-opacity="${isChat ? '0.05' : '0.10'}"/>
        <stop offset="100%" stop-color="${isLight ? '#8EA8D6' : '#0A1633'}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="moonSurface" cx="0.42" cy="0.38" r="0.65">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="58%" stop-color="#E6EEFA"/>
        <stop offset="100%" stop-color="#C4D4EB"/>
      </radialGradient>
      <linearGradient id="meteorGrad" x1="0" y1="0" x2="1" y2="0.46">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/>
        <stop offset="40%" stop-color="#A8CEFF" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="#A8CEFF" stop-opacity="0"/>
      </linearGradient>
      <clipPath id="moonDiscClip">
        <circle cx="${moonX}" cy="${moonY}" r="${moonR}"/>
      </clipPath>
      ${
        litPath
          ? `<mask id="moonPhaseMask">
               <rect x="${moonX - moonR - 4}" y="${moonY - moonR - 4}" width="${(moonR + 4) * 2}" height="${(moonR + 4) * 2}" fill="black"/>
               <path d="${litPath}" fill="white"/>
             </mask>`
          : ''
      }
    `,
    css: `
      .stars-a { animation: twinkleA 5.8s ease-in-out infinite; }
      .stars-b { animation: twinkleB 7.9s ease-in-out infinite; }
      .stars-c { animation: twinkleC 10.2s ease-in-out infinite; }
      .moon-halo { animation: lunarPulse 15s ease-in-out infinite; }
      .meteor { opacity: 0; animation: shoot 58s ease-in infinite; will-change: transform, opacity; }
      @keyframes twinkleA { 0%, 100% { opacity: 0.96; } 50% { opacity: 0.48; } }
      @keyframes twinkleB { 0%, 100% { opacity: 0.56; } 46% { opacity: 1; } }
      @keyframes twinkleC { 0%, 100% { opacity: 0.88; } 60% { opacity: 0.40; } }
      @keyframes lunarPulse { 0%, 100% { opacity: 0.84; } 50% { opacity: 1; } }
      @keyframes shoot {
        0%, 96% { opacity: 0; transform: translate3d(0, 0, 0); }
        96.6% { opacity: 0.92; }
        98.2% { opacity: 0; transform: translate3d(-320px, 148px, 0); }
        100% { opacity: 0; transform: translate3d(-320px, 148px, 0); }
      }
    `,
    markup: `
      ${milkyWay}
      <g class="stars-a">${groups[0].join('')}</g>
      <g class="stars-b">${groups[1].join('')}</g>
      <g class="stars-c">${groups[2].join('')}</g>
      ${heroStars.join('')}
      <circle cx="${moonX}" cy="${moonY}" r="${isChat ? 235 : 310}" fill="url(#lunarHalo)" class="moon-halo"/>
      <circle cx="${moonX}" cy="${moonY}" r="${moonR}" fill="${isLight ? '#3B5480' : '#1E3052'}" opacity="${isChat ? '0.28' : '0.42'}"/>
      ${litMoonMarkup}
      ${shootingStar}
    `,
  };
}

function buildRainAndLightning({
  surface,
  isDay,
  isLight,
  intensity = 'moderate',
  windSpeed = 12,
  thunder = false,
  seed = 707,
}) {
  const rand = mulberry32(seed);
  const isChat = surface === 'chat';

  const densityMap = {
    drizzle: { near: 36, mid: 56, far: 64, len: [24, 42], w: [1.1, 1.6], dur: [1.55, 2.25, 3.1] },
    light: { near: 52, mid: 72, far: 80, len: [34, 58], w: [1.3, 1.9], dur: [1.22, 1.82, 2.5] },
    moderate: { near: 70, mid: 95, far: 96, len: [46, 78], w: [1.4, 2.2], dur: [0.95, 1.42, 2.08] },
    heavy: { near: 96, mid: 120, far: 112, len: [64, 108], w: [1.6, 2.5], dur: [0.76, 1.12, 1.62] },
    downpour: { near: 116, mid: 138, far: 124, len: [78, 128], w: [1.8, 2.8], dur: [0.64, 0.94, 1.38] },
  };
  const cfg = densityMap[intensity] || densityMap.moderate;
  const slantDeg = fmt(Math.max(6, Math.min(19, 6 + windSpeed * 0.34)));

  function makeTaperedTile(count, lenScale, width, baseOp, gradId) {
    const rects = [];
    for (let i = 0; i < count; i++) {
      const x = fmt(-180 + rand() * 2280);
      const y = fmt(rand() * 1080);
      const len = fmt((cfg.len[0] + rand() * (cfg.len[1] - cfg.len[0])) * lenScale);
      const op = fmt(baseOp * (0.5 + rand() * 0.5));
      rects.push(`<rect x="${x}" y="${y}" width="${width}" height="${len}" rx="${fmt(width * 0.5)}" fill="url(#${gradId})" opacity="${op}"/>`);
    }
    const content = rects.join('');
    return `<g>${content}</g><g transform="translate(0,-1080)">${content}</g>`;
  }

  const chatScale = isChat ? 0.58 : 1;
  const countScale = isChat ? 0.68 : 1;
  const farTile = makeTaperedTile(Math.round(cfg.far * countScale), 0.65, fmt(cfg.w[0] * 0.78), (isLight ? 0.34 : 0.28) * chatScale, 'rainDropFar');
  const midTile = makeTaperedTile(Math.round(cfg.mid * countScale), 0.90, fmt(cfg.w[0]), (isLight ? 0.46 : 0.42) * chatScale, 'rainDropMid');
  const nearTile = makeTaperedTile(Math.round(cfg.near * countScale), 1.18, fmt(cfg.w[1]), (isLight ? 0.62 : 0.60) * chatScale, 'rainDropNear');

  const mistWash = isChat
    ? ''
    : `<rect x="0" y="700" width="1920" height="380" fill="url(#rainMistBottom)"/>`;

  // Light mode uses crisp steel-blue raindrops so streaks read vividly over bright airy skies
  const dropColor = isLight ? '#3B6694' : isDay ? '#EAF5FF' : '#CFE6FF';
  const dropTipColor = isLight ? '#244A75' : '#FFFFFF';

  const rainDefs = `
    <linearGradient id="rainDropFar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${dropColor}" stop-opacity="0"/>
      <stop offset="68%" stop-color="${dropColor}" stop-opacity="0.42"/>
      <stop offset="100%" stop-color="${dropColor}" stop-opacity="0.88"/>
    </linearGradient>
    <linearGradient id="rainDropMid" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${dropColor}" stop-opacity="0"/>
      <stop offset="58%" stop-color="${dropColor}" stop-opacity="0.48"/>
      <stop offset="100%" stop-color="${dropTipColor}" stop-opacity="0.92"/>
    </linearGradient>
    <linearGradient id="rainDropNear" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${dropColor}" stop-opacity="0"/>
      <stop offset="48%" stop-color="${dropColor}" stop-opacity="0.44"/>
      <stop offset="92%" stop-color="${dropTipColor}" stop-opacity="0.96"/>
      <stop offset="100%" stop-color="${dropTipColor}" stop-opacity="0.45"/>
    </linearGradient>
    <linearGradient id="rainMistBottom" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${dropColor}" stop-opacity="0"/>
      <stop offset="100%" stop-color="${isLight ? '#C9D8E8' : isDay ? '#8FB0CF' : '#2C4669'}" stop-opacity="${isLight ? '0.26' : isDay ? '0.22' : '0.18'}"/>
    </linearGradient>
  `;

  // Lightning cadence: 420s (7 min) primary multi-branch bolt + 540s (9 min) secondary intra-cloud sheet flash
  const boltOuter = isLight ? '#5E78E8' : '#9EBFFF';
  const boltMid = isLight ? '#8FA8FF' : '#C8DCFF';
  const lightningDefs = thunder
    ? `
      <radialGradient id="boltCloudGlowA" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#F2F6FF" stop-opacity="0.92"/>
        <stop offset="32%" stop-color="${boltOuter}" stop-opacity="0.50"/>
        <stop offset="70%" stop-color="${boltOuter}" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="${isLight ? '#EAEDF5' : '#1D2642'}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="boltCloudGlowB" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#E6EEFF" stop-opacity="0.86"/>
        <stop offset="40%" stop-color="${boltMid}" stop-opacity="0.38"/>
        <stop offset="100%" stop-color="${isLight ? '#EAEDF5' : '#1D2642'}" stop-opacity="0"/>
      </radialGradient>
    `
    : '';

  const lightningCss = thunder
    ? `
      .lightning-a { opacity: 0; animation: flashPrimary 420s linear infinite; will-change: opacity; }
      .lightning-b { opacity: 0; animation: flashSheet 540s linear infinite; will-change: opacity; }
      @keyframes flashPrimary {
        0%, 1.38% { opacity: 0; }
        1.41% { opacity: ${isChat ? '0.46' : '0.96'}; }
        1.44% { opacity: ${isChat ? '0.12' : '0.22'}; }
        1.47% { opacity: ${isChat ? '0.38' : '0.84'}; }
        1.53% { opacity: ${isChat ? '0.08' : '0.16'}; }
        1.60%, 100% { opacity: 0; }
      }
      @keyframes flashSheet {
        0%, 55.00% { opacity: 0; }
        55.03% { opacity: ${isChat ? '0.34' : '0.72'}; }
        55.07% { opacity: ${isChat ? '0.08' : '0.14'}; }
        55.10% { opacity: ${isChat ? '0.26' : '0.58'}; }
        55.18%, 100% { opacity: 0; }
      }
    `
    : '';

  const lightningMarkup = thunder
    ? `
      <g class="lightning-a">
        <rect width="1920" height="1080" fill="${isLight ? '#DCE4FF' : '#D9E6FF'}" opacity="${isChat ? '0.08' : '0.18'}"/>
        <ellipse cx="1310" cy="215" rx="680" ry="300" fill="url(#boltCloudGlowA)"/>
        <g fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M1325,95 L1292,195 L1338,224 L1280,348 L1312,374 L1256,515 L1284,536 L1242,670" stroke="${boltOuter}" stroke-width="${isChat ? '8' : '12'}" opacity="${isLight ? '0.40' : '0.28'}"/>
          <path d="M1325,95 L1292,195 L1338,224 L1280,348 L1312,374 L1256,515 L1284,536 L1242,670" stroke="${boltMid}" stroke-width="${isChat ? '3.5' : '5.5'}" opacity="0.65"/>
          <path d="M1325,95 L1292,195 L1338,224 L1280,348 L1312,374 L1256,515 L1284,536 L1242,670" stroke="#FFFFFF" stroke-width="${isChat ? '1.6' : '2.4'}" opacity="0.98"/>
          <path d="M1338,224 L1388,292 L1372,338 L1412,410" stroke="${boltMid}" stroke-width="2.4" opacity="0.52"/>
          <path d="M1338,224 L1388,292 L1372,338 L1412,410" stroke="#FFFFFF" stroke-width="1.0" opacity="0.88"/>
          <path d="M1280,348 L1218,412 L1228,456 L1182,508" stroke="${boltMid}" stroke-width="2.0" opacity="0.48"/>
          <path d="M1280,348 L1218,412 L1228,456 L1182,508" stroke="#FFFFFF" stroke-width="0.9" opacity="0.82"/>
          <path d="M1256,515 L1210,564 L1194,610" stroke="${boltMid}" stroke-width="1.1" opacity="0.68"/>
        </g>
      </g>
      <g class="lightning-b">
        <rect width="1920" height="1080" fill="${isLight ? '#D4DEFF' : '#CFDFFF'}" opacity="${isChat ? '0.06' : '0.13'}"/>
        <ellipse cx="480" cy="230" rx="640" ry="270" fill="url(#boltCloudGlowB)"/>
      </g>
    `
    : '';

  return {
    defs: rainDefs + lightningDefs,
    css: `
      .rain-far { animation: fallY ${cfg.dur[2]}s linear infinite; will-change: transform; }
      .rain-mid { animation: fallY ${cfg.dur[1]}s linear infinite; will-change: transform; }
      .rain-near { animation: fallY ${cfg.dur[0]}s linear infinite; will-change: transform; }
      @keyframes fallY { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(0, 1080px, 0); } }
      ${lightningCss}
    `,
    markup: `
      ${lightningMarkup}
      ${mistWash}
      <g transform="rotate(${slantDeg} 960 540)">
        <g class="rain-far">${farTile}</g>
        <g class="rain-mid">${midTile}</g>
        <g class="rain-near">${nearTile}</g>
      </g>
    `,
  };
}

function buildSnowLayer({ surface, isLight, windSpeed = 10, seed = 909 }) {
  const rand = mulberry32(seed);
  const isChat = surface === 'chat';
  const scaleOp = isChat ? 0.62 : 1;
  const swayPx = fmt(Math.max(18, Math.min(54, 20 + windSpeed * 1.1)));
  const dotColor = isLight ? '#FFFFFF' : '#F5FAFF';

  function makeFlakes(count, rMin, rMax, opacity, useSoftGrad) {
    const items = [];
    for (let i = 0; i < count; i++) {
      const x = fmt(rand() * 1920);
      const y = fmt(rand() * 1080);
      const r = fmt(rMin + rand() * (rMax - rMin));
      const op = fmt(opacity * (0.55 + rand() * 0.45));
      const fill = useSoftGrad ? 'url(#flakeSoft)' : dotColor;
      items.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${op}"/>`);
    }
    const content = items.join('');
    return `<g>${content}</g><g transform="translate(0,-1080)">${content}</g>`;
  }

  const farSnow = makeFlakes(isChat ? 52 : 92, 1.3, 2.5, (isLight ? 0.72 : 0.46) * scaleOp, false);
  const midSnow = makeFlakes(isChat ? 42 : 76, 3.2, 5.4, (isLight ? 0.88 : 0.72) * scaleOp, true);
  const nearSnow = makeFlakes(isChat ? 18 : 34, 6.8, 12.2, (isLight ? 0.74 : 0.56) * scaleOp, true);

  return {
    defs: `
      <radialGradient id="flakeSoft" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.98"/>
        <stop offset="48%" stop-color="${isLight ? '#D4E8FC' : '#EAF4FF'}" stop-opacity="0.62"/>
        <stop offset="100%" stop-color="${isLight ? '#8AB8E6' : '#EAF4FF'}" stop-opacity="0"/>
      </radialGradient>
    `,
    css: `
      .snow-far { animation: snowFall 28s linear infinite; will-change: transform; }
      .snow-mid { animation: snowFall 18s linear infinite; will-change: transform; }
      .snow-near { animation: snowFall 12s linear infinite; will-change: transform; }
      .snow-sway-a { animation: snowSwayA 8s ease-in-out infinite; will-change: transform; }
      .snow-sway-b { animation: snowSwayB 10.5s ease-in-out infinite; will-change: transform; }
      @keyframes snowFall { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(0, 1080px, 0); } }
      @keyframes snowSwayA { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(${swayPx}px, 0, 0); } }
      @keyframes snowSwayB { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(-${fmt(swayPx * 0.85)}px, 0, 0); } }
    `,
    markup: `
      <g class="snow-sway-a"><g class="snow-far">${farSnow}</g></g>
      <g class="snow-sway-b"><g class="snow-mid">${midSnow}</g></g>
      <g class="snow-sway-a"><g class="snow-near">${nearSnow}</g></g>
    `,
  };
}

function buildFogRibbons({ surface, isDay, isLight }) {
  const isChat = surface === 'chat';
  const op = isChat ? 0.28 : 0.56;
  const col = isLight ? '#FFFFFF' : isDay ? '#E4EEF5' : '#A8C0D6';

  return {
    defs: `
      <radialGradient id="mistRibbon" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="${col}" stop-opacity="0.62"/>
        <stop offset="55%" stop-color="${col}" stop-opacity="0.24"/>
        <stop offset="100%" stop-color="${col}" stop-opacity="0"/>
      </radialGradient>
    `,
    css: `
      .mist-a { animation: driftX 74s linear infinite; will-change: transform; }
      .mist-b { animation: driftRev 104s linear infinite; will-change: transform; }
      @keyframes driftRev { from { transform: translate3d(-1920px, 0, 0); } to { transform: translate3d(0, 0, 0); } }
    `,
    markup: `
      <g opacity="${op}">
        <g class="mist-a">
          <ellipse cx="480" cy="340" rx="760" ry="155" fill="url(#mistRibbon)"/>
          <ellipse cx="1440" cy="490" rx="820" ry="175" fill="url(#mistRibbon)"/>
          <ellipse cx="2400" cy="340" rx="760" ry="155" fill="url(#mistRibbon)"/>
          <ellipse cx="3360" cy="490" rx="820" ry="175" fill="url(#mistRibbon)"/>
        </g>
        <g class="mist-b">
          <ellipse cx="780" cy="610" rx="900" ry="190" fill="url(#mistRibbon)" opacity="0.72"/>
          <ellipse cx="1760" cy="255" rx="720" ry="140" fill="url(#mistRibbon)" opacity="0.78"/>
          <ellipse cx="2700" cy="610" rx="900" ry="190" fill="url(#mistRibbon)" opacity="0.72"/>
          <ellipse cx="3680" cy="255" rx="720" ry="140" fill="url(#mistRibbon)" opacity="0.78"/>
        </g>
      </g>
    `,
  };
}

export function generateWeatherSvg({
  condition = 'clear-night',
  surface = 'home',
  mode = 'dark',
  cloudCover = 50,
  windSpeed = 12,
  precipIntensity = 'moderate',
  nowDate = new Date(),
}) {
  const isLight = mode === 'light';
  const palette = getPalette(condition, mode);
  const isChat = surface === 'chat';
  const isDay = !condition.endsWith('-night');
  const skyColors = isChat ? palette.sky.chat : palette.sky.home;

  const extraDefs = [];
  const extraCss = [];
  const layers = [];

  if (condition === 'clear-night' || condition === 'partly-cloudy-night') {
    const night = buildMoonAndStars({
      condition,
      surface,
      isLight,
      nowDate,
      seed: isChat ? 411 : 404,
    });
    extraDefs.push(night.defs);
    extraCss.push(night.css);
    layers.push(night.markup);
  }

  if (
    condition === 'clear-day' ||
    condition === 'partly-cloudy-day' ||
    condition === 'golden-hour'
  ) {
    const sun = buildSolarAtmosphere({ condition, surface, isLight, mode });
    extraDefs.push(sun.defs);
    extraCss.push(sun.css);
    layers.push(sun.markup);
  }

  const clouds = buildCloudLayers({
    condition,
    surface,
    isLight,
    cloudCover,
    windSpeed,
    seed: isChat ? 212 : 101,
  });
  extraDefs.push(clouds.defs);
  extraCss.push(clouds.css);
  layers.push(clouds.markup);

  if (condition === 'fog-day' || condition === 'fog-night') {
    const fog = buildFogRibbons({ surface, isDay, isLight });
    extraDefs.push(fog.defs);
    extraCss.push(fog.css);
    layers.push(fog.markup);
  }

  if (
    condition === 'rain-day' ||
    condition === 'rain-night' ||
    condition === 'thunderstorm-day' ||
    condition === 'thunderstorm-night'
  ) {
    const isThunder = condition.startsWith('thunderstorm');
    const rain = buildRainAndLightning({
      surface,
      isDay,
      isLight,
      intensity: isThunder ? 'downpour' : precipIntensity,
      windSpeed,
      thunder: isThunder,
      seed: isChat ? 733 : 707,
    });
    extraDefs.push(rain.defs);
    extraCss.push(rain.css);
    layers.push(rain.markup);
  }

  if (condition === 'snow-day' || condition === 'snow-night') {
    const snow = buildSnowLayer({ surface, isLight, windSpeed, seed: isChat ? 933 : 909 });
    extraDefs.push(snow.defs);
    extraCss.push(snow.css);
    layers.push(snow.markup);
  }

  const overlay = isChat
    ? `<rect width="1920" height="1080" fill="url(#chatVeil)"/>`
    : `<rect width="1920" height="1080" fill="url(#homeSoftDepth)"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
      ${buildSkyStops(skyColors)}
    </linearGradient>
    <radialGradient id="chatVeil" cx="0.5" cy="0.48" r="0.68">
      <stop offset="0%" stop-color="${palette.seeds.background}" stop-opacity="${isLight ? '0.38' : isDay ? '0.26' : '0.32'}"/>
      <stop offset="68%" stop-color="${palette.seeds.background}" stop-opacity="${isLight ? '0.20' : isDay ? '0.12' : '0.16'}"/>
      <stop offset="100%" stop-color="${palette.seeds.background}" stop-opacity="0.06"/>
    </radialGradient>
    <linearGradient id="homeSoftDepth" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${palette.seeds.background}" stop-opacity="0"/>
      <stop offset="68%" stop-color="${palette.seeds.background}" stop-opacity="${isLight ? '0.22' : '0.14'}"/>
      <stop offset="100%" stop-color="${palette.seeds.background}" stop-opacity="${isLight ? '0.84' : '0.68'}"/>
    </linearGradient>
    ${extraDefs.join('\n    ')}
  </defs>
  <style>
    ${extraCss.join('\n    ')}
    @media (prefers-reduced-motion: reduce) {
      .cirrus-drift, .clouds-back, .clouds-front, .stars-a, .stars-b, .stars-c,
      .moon-halo, .meteor, .sun-breathe, .rain-far, .rain-mid, .rain-near,
      .snow-far, .snow-mid, .snow-near, .snow-sway-a, .snow-sway-b,
      .mist-a, .mist-b {
        animation: none !important;
      }
      .lightning-a, .lightning-b {
        animation: none !important;
        opacity: 0 !important;
      }
    }
  </style>
  <rect width="1920" height="1080" fill="url(#skyGrad)"/>
  ${layers.join('\n  ')}
  ${overlay}
</svg>
`;
}
