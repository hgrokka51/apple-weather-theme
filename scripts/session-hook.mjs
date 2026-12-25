// Fast, non-blocking SessionStart & PreInvocation hook for Apple Weather Theme.
// - Never blocks stdin (50ms safety timeout).
// - Skips immediately when PreInvocation invocationNum !== 0 (zero disk I/O overhead).
// - Checks cache TTL (default 15 min) and spawns silent detached sync when stale.
// - Never reads local IP; always exits quickly with valid protojson stdout `{}`.

import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(PLUGIN_ROOT, 'weather-config.json');
const STATE_PATH = path.join(PLUGIN_ROOT, 'weather-state.json');
const SYNC_SCRIPT = path.join(__dirname, 'sync-weather.mjs');

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function readStdinSafe(timeoutMs = 50) {
  return new Promise((resolve) => {
    let data = '';
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        process.stdin.pause();
        process.stdin.removeAllListeners('data');
        process.stdin.removeAllListeners('end');
        process.stdin.removeAllListeners('error');
      } catch {
        // Ignore cleanup errors
      }
      resolve(data);
    };
    const timer = setTimeout(finish, timeoutMs);
    if (process.stdin.isTTY) {
      finish();
      return;
    }
    try {
      process.stdin.setEncoding('utf8');
      process.stdin.on('data', (chunk) => {
        data += chunk;
      });
      process.stdin.on('end', finish);
      process.stdin.on('error', finish);
      process.stdin.resume();
    } catch {
      finish();
    }
  });
}

function shouldSync(config, state) {
  if (!config || config.previewCondition) return false;
  if (!state || state.mode !== 'live' || !state.updatedAt) return true;

  const sameLoc =
    state.location &&
    Math.abs(Number(state.location.latitude) - Number(config.location?.latitude)) < 0.001 &&
    Math.abs(Number(state.location.longitude) - Number(config.location?.longitude)) < 0.001;
  if (!sameLoc) return true;

  const intervalMs = Math.max(1, Number(config.refreshIntervalMinutes || 15)) * 60 * 1000;
  const ageMs = Date.now() - Date.parse(state.updatedAt);
  return !Number.isFinite(ageMs) || ageMs >= intervalMs;
}

try {
  const raw = await readStdinSafe(50);
  if (raw && raw.trim()) {
    try {
      const payload = JSON.parse(raw);
      if (
        payload?.hookEventName === 'PreInvocation' &&
        Number(payload.invocationNum || 0) !== 0
      ) {
        process.stdout.write('{}\n');
        process.exit(0);
      }
    } catch {
      // Ignore malformed stdin payload
    }
  }

  const config = readJson(CONFIG_PATH);
  const state = readJson(STATE_PATH);
  if (shouldSync(config, state)) {
    const child = spawn(process.execPath, [SYNC_SCRIPT, '--quiet'], {
      cwd: PLUGIN_ROOT,
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    });
    child.unref();
  }
} catch {
  // Always fail open so hooks never disrupt the agent loop.
}

process.stdout.write('{}\n');
process.exit(0);
