# Apple Weather Live Theme (for Antigravity)

一个受 **Apple Weather（苹果天气）** 启发的 **Antigravity 动态深色 + 浅色双模式 UI 主题插件**。根据指定城市或（可选）IP 定位的实时天气，自动切换界面配色与零滤镜动态 SVG 壁纸，后台同步全程本地运行、**0 token 消耗**。

## 核心特点

- **隐私优先（默认不追踪 IP，定位北京）**
  - 默认 `trackIp: false`，定位 **北京**（`39.9042, 116.4074`，中央气象台 `Wqsps` 实况站）。
  - 支持随时通过命令或对话 **手动更换任意城市 / 经纬度**，或按需 **开启 / 关闭 IP 自动定位**（仅读取城市与坐标，不保存原始 IP）。
- **深浅双模式配对（界面左上方一键切换）**
  - 同时生成 `Apple Weather Live` 的 **Dark（深色）** 与 **Light（浅色）** 配对主题（各 15 种昼夜天气状态，共 30 套 WCAG AA 校验调色板）。
  - 针对「新建项目」等弹窗、按钮与侧栏做了高不透明度与清晰边框优化：深色卡片不透明度 `>= 95%`、浅色卡片 `>= 98%`，侧栏 `100%` 不透明。
- **零滤镜高性能动态 SVG 壁纸（Home + Chat）**
  - `0` 个 `<filter>` / `feGaussianBlur` 节点，纯多层径向/线性渐变 + GPU 合成 `translate3d` / `opacity` 动画，低占用不卡顿。
  - 真实天文月相（含地球照暗面与月海纹理）、太阳瑞利散射日晕与光学镜头光晕、三层体积云与高空卷云、斜向渐变雨丝。
  - 雷暴天气支持 **5–9 分钟低频闪电**（`420s` 主分叉闪电双闪 + `540s` 远端云内片闪），并完整兼容 `prefers-reduced-motion`。
- **多源实况融合与三重 15 分钟自动刷新**
  - 国内坐标并行融合 **中央气象台（NMC）实况站**（真实雨量计防“潮湿误报下雨”）+ **CMA GRAPES** + **Open-Meteo**（精确日出/日落）；海外使用 Open-Meteo。
  - 自动刷新结合：Windows 15 分钟静默计划任务（无弹窗）、`SessionStart` + `PreInvocation` 备用 Hook，以及 `a`/`b` 双槽文件交替防客户端缓存。

## 安装与启用

```bash
git clone https://github.com/hgrokka51/apple-weather-theme.git ~/.gemini/config/plugins/apple-weather-theme
```

Windows PowerShell：

```powershell
git clone https://github.com/hgrokka51/apple-weather-theme.git "$env:USERPROFILE\.gemini\config\plugins\apple-weather-theme"
```

1. 打开 Antigravity 插件页启用 **Apple Weather Theme**，在 **Themes** 下点击 **Apple Weather Live** 的 **Apply**。
2. 点击界面**左上方深色/浅色切换按钮**，即可在当前天气的深色版与浅色版之间实时切换。
3. （可选，Windows）注册 15 分钟静默自动同步计划任务：

```powershell
node "$env:USERPROFILE\.gemini\config\plugins\apple-weather-theme\scripts\sync-weather.mjs" --install-schedule
```

## 常用命令（在插件目录下运行）

```powershell
# 查看当前配置与实时天气状态
node ./scripts/sync-weather.mjs --status

# 手动切换城市（自动关闭 IP 追踪，国内自动匹配中央气象台站点）
node ./scripts/sync-weather.mjs --city "上海"
node ./scripts/sync-weather.mjs --city "广州番禺区"
node ./scripts/sync-weather.mjs --city "Tokyo"

# 开启 / 关闭 IP 自动定位（默认关闭）
node ./scripts/sync-weather.mjs --track-ip on
node ./scripts/sync-weather.mjs --track-ip off

# 恢复默认设置（北京 + 关闭 IP 追踪）
node ./scripts/sync-weather.mjs --reset-default

# 预览任意天气效果（同步生成 Dark + Light 双版本）
node ./scripts/sync-weather.mjs --preview clear-day
node ./scripts/sync-weather.mjs --preview golden-hour
node ./scripts/sync-weather.mjs --preview thunderstorm-night

# 退出预览，恢复实时天气同步
node ./scripts/sync-weather.mjs --live

# 卸载 Windows 定时任务
node ./scripts/sync-weather.mjs --uninstall-schedule
```

## 测试与校验

```powershell
node ./scripts/sync-weather.mjs --verify-contrast
node ./scripts/self-test.mjs
```

## 15 种天气状态

- **白昼与霞光（8）**：`clear-day`、`golden-hour`、`partly-cloudy-day`、`overcast-day`、`fog-day`、`rain-day`、`thunderstorm-day`、`snow-day`
- **夜间（7）**：`clear-night`、`partly-cloudy-night`、`overcast-night`、`fog-night`、`rain-night`、`thunderstorm-night`、`snow-night`

## License

MIT
