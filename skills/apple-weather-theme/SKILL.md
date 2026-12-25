---
name: apple-weather-theme
description: >-
  Manage the Apple Weather Live dynamic Dark + Light UI theme plugin: switch
  the tracked city or coordinates, toggle opt-in IP geolocation (default OFF,
  located in Beijing), force-refresh live weather, manage the 15-minute Windows
  background task, preview any of the 15 day/night Apple Weather conditions in
  both Dark and Light modes, or inspect the synced weather state.
---

# Apple Weather Theme Skill

The plugin lives at `~/.gemini/config/plugins/apple-weather-theme/`
(`%USERPROFILE%\.gemini\config\plugins\apple-weather-theme\` on Windows).

Default privacy behavior: **IP tracking is OFF** and location defaults to
**Beijing (`39.9042, 116.4074`, NMC station `Wqsps`)**. Only enable IP lookup
when the user explicitly requests it. Never log or store a raw IP address.

## Operations

Run `scripts/sync-weather.mjs` with Node.js inside the plugin directory:

- **Check current status:**
  `node scripts/sync-weather.mjs --status`
- **Force refresh live weather:**
  `node scripts/sync-weather.mjs --force`
- **Switch city manually (disables IP tracking; auto-resolves NMC station in China):**
  `node scripts/sync-weather.mjs --city "<city name>"`
- **Switch by exact coordinates (disables IP tracking; optional `--nmc-station`):**
  `node scripts/sync-weather.mjs --name "<label>" --lat <lat> --lon <lon> --tz "<IANA tz>"`
- **Enable / disable opt-in IP auto-location:**
  `node scripts/sync-weather.mjs --track-ip on`
  `node scripts/sync-weather.mjs --track-ip off`
- **Reset to Beijing default (IP tracking OFF):**
  `node scripts/sync-weather.mjs --reset-default`
- **Preview any day/night condition (renders paired Dark + Light themes):**
  - Day & twilight: `clear-day`, `golden-hour`, `partly-cloudy-day`, `overcast-day`, `fog-day`, `rain-day`, `thunderstorm-day`, `snow-day`
  - Night: `clear-night`, `partly-cloudy-night`, `overcast-night`, `fog-night`, `rain-night`, `thunderstorm-night`, `snow-night`
  - Short aliases: `rain`, `overcast`, `fog`, `snow`, `thunderstorm`, `storm`, `heavy-rain`, `sunset`, `sunrise`, `clear`, `cloudy`, `night`
  `node scripts/sync-weather.mjs --preview <condition>`
- **Exit preview and resume live weather sync:**
  `node scripts/sync-weather.mjs --live`
- **Install / uninstall the silent 15-minute Windows scheduled task:**
  `node scripts/sync-weather.mjs --install-schedule`
  `node scripts/sync-weather.mjs --uninstall-schedule`
- **Verify all 30 Dark + Light palettes (opacity, hairlines, WCAG AA):**
  `node scripts/sync-weather.mjs --verify-contrast`
- **Run full automated self-test suite:**
  `node scripts/self-test.mjs`

Both `themes/apple-weather-live-dark.json` and
`themes/apple-weather-live-light.json` share the preset label
**Apple Weather Live**, so the user can toggle Dark / Light directly from
Antigravity's top-left appearance switcher. If the theme has not been applied
yet, link `[Apple Weather Theme](customization://apple-weather-theme)` and guide
them to click **Apply** on **Apple Weather Live** under **Themes**.
