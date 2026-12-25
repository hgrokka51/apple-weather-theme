// Automated self-test suite for Apple Weather Live Theme Plugin (v2.0)
// Tests: 30 palettes (opacity + WCAG AA), 60 SVGs (zero-filter + XML + lightning + light-mode rain),
// CLI workflows (--preview, --city, --track-ip off, --reset-default), zero IP persistence,
// paired Dark/Light theme manifests, hooks, and VBS launcher.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { CONDITION_META, verifyAllPalettes } from './palettes.mjs';
import { generateWeatherSvg } from './svg-generator.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = path.resolve(__dirname, '..');
const SYNC_JS = path.join(__dirname, 'sync-weather.mjs');
const HOOK_JS = path.join(__dirname, 'session-hook.mjs');
const VBS_FILE = path.join(__dirname, 'sync-silent.vbs');

const IP_RE = /\b(?:\d{1,3}\.){3}\d{1,3}\b/;

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

function runNode(script, args = [], extra = {}) {
  const res = spawnSync(process.execPath, [script, ...args], {
    cwd: PLUGIN_ROOT,
    encoding: 'utf8',
    timeout: 25000,
    ...extra,
  });
  if (res.status !== 0) {
    throw new Error(`Command failed (${res.status}): ${args.join(' ')}\nstderr: ${res.stderr}\nstdout: ${res.stdout}`);
  }
  return res.stdout;
}

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, rel), 'utf8'));
}

function checkThemePair() {
  const dark = readJson('themes/apple-weather-live-dark.json');
  const light = readJson('themes/apple-weather-live-light.json');

  assert(dark.id === 'apple-weather-live-dark', `Bad dark id: ${dark.id}`);
  assert(light.id === 'apple-weather-live-light', `Bad light id: ${light.id}`);
  assert(dark.label === 'Apple Weather Live', `Bad dark label: ${dark.label}`);
  assert(light.label === 'Apple Weather Live', `Bad light label: ${light.label}`);
  assert(dark.mode === 'dark', `Bad dark mode: ${dark.mode}`);
  assert(light.mode === 'light', `Bad light mode: ${light.mode}`);

  for (const [label, t] of [['dark', dark], ['light', light]]) {
    for (const surf of ['home', 'chat']) {
      const rel = t.wallpapers?.[surf]?.src;
      assert(rel && fs.existsSync(path.join(PLUGIN_ROOT, rel)), `Missing ${label}/${surf} asset: ${rel}`);
    }
  }

  assert(!fs.existsSync(path.join(PLUGIN_ROOT, 'themes/apple-weather-live.json')), 'Legacy single theme file still exists');
  assert(!fs.existsSync(path.join(PLUGIN_ROOT, 'assets/live-home.svg')), 'Legacy live-home.svg still exists');
  assert(!fs.existsSync(path.join(PLUGIN_ROOT, 'assets/live-chat.svg')), 'Legacy live-chat.svg still exists');
  return { darkRef: dark.wallpapers.home.src, lightRef: light.wallpapers.home.src };
}

function checkNoRawIp(rel) {
  const text = fs.readFileSync(path.join(PLUGIN_ROOT, rel), 'utf8');
  assert(!IP_RE.test(text), `Possible raw IP address found in ${rel}`);
}

async function main() {
  const results = {};

  // 1. Validate all JSON manifests
  for (const rel of ['plugin.json', 'hooks.json', 'weather-config.json']) {
    readJson(rel);
  }
  results.manifests = 'ok';

  // 2. Verify all 30 Dark + Light palettes (opaque core seeds, surface opacity, hairlines, WCAG AA)
  const pal = verifyAllPalettes();
  assert(pal.ok && pal.count === 30, `Palette check failed: ${JSON.stringify(pal.failures)}`);
  results.palettes = { count: pal.count, ok: true };

  // 3. Verify all 60 SVGs (15 conditions x 2 modes x 2 surfaces)
  const ids = Object.keys(CONDITION_META);
  assert(ids.length === 15, `Expected 15 conditions, got ${ids.length}`);
  let svgCount = 0;
  let maxSvgBytes = 0;
  for (const id of ids) {
    for (const mode of ['dark', 'light']) {
      for (const surface of ['home', 'chat']) {
        const svg = generateWeatherSvg({ condition: id, mode, surface });
        const bytes = Buffer.byteLength(svg, 'utf8');
        if (bytes > maxSvgBytes) maxSvgBytes = bytes;
        assert(bytes < 128 * 1024, `SVG too large (${bytes}B): ${id}/${mode}/${surface}`);
        assert(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"') && svg.trim().endsWith('</svg>'), `Bad SVG wrapper: ${id}/${mode}/${surface}`);
        assert(!svg.includes('<filter') && !svg.includes('feGaussianBlur') && !svg.includes('<script') && !svg.includes('<!DOCTYPE'), `Forbidden construct in ${id}/${mode}/${surface}`);
        if (id.startsWith('thunderstorm')) {
          assert(svg.includes('420s') && svg.includes('540s'), `Missing 420s/540s lightning in ${id}/${mode}/${surface}`);
        }
        if ((id.startsWith('rain') || id.startsWith('thunderstorm')) && mode === 'light') {
          assert(svg.includes('#3B6694'), `Light mode raindrop color missing in ${id}/${mode}/${surface}`);
        }
        svgCount++;
      }
    }
  }
  results.svgs = { count: svgCount, maxBytes: maxSvgBytes };

  // 4. Test CLI: preview clear-day -> preview thunderstorm-night -> city 上海 -> reset-default (Beijing, trackIp: false, slot a)
  const p1 = JSON.parse(runNode(SYNC_JS, ['--preview', 'clear-day']));
  assert(p1.mode === 'preview' && p1.condition === 'clear-day', 'preview clear-day failed');
  checkThemePair();

  const p2 = JSON.parse(runNode(SYNC_JS, ['--preview', 'thunderstorm-night']));
  assert(p2.mode === 'preview' && p2.condition === 'thunderstorm-night', 'preview thunderstorm-night failed');
  checkThemePair();

  const c1 = JSON.parse(runNode(SYNC_JS, ['--city', '上海']));
  assert(c1.mode === 'live' && c1.trackIp === false && c1.location.name === '上海', `city switch failed: ${JSON.stringify(c1.location)}`);
  checkThemePair();

  const r1 = JSON.parse(runNode(SYNC_JS, ['--reset-default', '--slot', 'a']));
  assert(r1.mode === 'live' && r1.trackIp === false && r1.locationMode === 'manual', 'reset-default failed mode/trackIp');
  assert(r1.location.name === '北京' && r1.location.nmcStationId === 'Wqsps', 'reset-default did not restore Beijing Wqsps');
  assert(r1.assetSlot === 'a', `Expected slot a, got ${r1.assetSlot}`);
  const pairRefs = checkThemePair();
  checkNoRawIp('weather-config.json');
  checkNoRawIp('weather-state.json');
  results.cli = { previewTested: 2, cityTested: '上海', resetCity: r1.location.name, resetCondition: r1.condition, slot: r1.assetSlot, pairRefs };

  // 5. Verify strict XML parsing of all 4 active on-disk SVGs + logo.svg via PowerShell
  if (process.platform === 'win32') {
    const onDiskSvgs = [
      'assets/logo.svg',
      'assets/live-home-dark-a.svg',
      'assets/live-chat-dark-a.svg',
      'assets/live-home-light-a.svg',
      'assets/live-chat-light-a.svg',
    ];
    for (const rel of onDiskSvgs) {
      const content = fs.readFileSync(path.join(PLUGIN_ROOT, rel), 'utf8');
      execFileSync(
        'powershell',
        ['-NoProfile', '-Command', '[xml]$x = [Console]::In.ReadToEnd(); if ($x.DocumentElement.LocalName -ne "svg") { exit 1 }'],
        { input: content, stdio: ['pipe', 'pipe', 'pipe'] }
      );
    }
    results.diskXml = { count: onDiskSvgs.length, ok: true };
  }

  // 6. Test hooks (SessionStart, PreInvocation 0, PreInvocation 2)
  const hookPayloads = [
    { hookEventName: 'SessionStart' },
    { hookEventName: 'PreInvocation', invocationNum: 0 },
    { hookEventName: 'PreInvocation', invocationNum: 2 },
  ];
  for (const hp of hookPayloads) {
    const out = runNode(HOOK_JS, [], { input: JSON.stringify(hp) });
    assert(out.trim() === '{}', `Unexpected hook stdout for ${JSON.stringify(hp)}: ${out}`);
  }
  results.hooks = { count: hookPayloads.length, ok: true };

  // 7. Test silent VBS launcher (Windows)
  if (process.platform === 'win32') {
    const v = spawnSync('wscript.exe', ['//B', '//NoLogo', VBS_FILE], {
      cwd: PLUGIN_ROOT,
      encoding: 'utf8',
      timeout: 5000,
    });
    assert(v.status === 0, `VBS launcher exited with ${v.status}`);
    results.vbs = 'ok';
  }

  console.log(JSON.stringify({ ok: true, results }, null, 2));
}

main().catch((err) => {
  console.error(err?.stack || err?.message || String(err));
  process.exit(1);
});
