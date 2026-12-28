# Washi 设计规范（DESIGN.md · v2.2）

> 浅色主导、明暗同步、双材质色阶（瓷白 / 和纸）、WCAG 2.1 AA 达标的大厂工程级真跨端 UI 设计规范。所有基础令牌单源定义在 `packages/tokens/src/tokens.ts`，一次构建同步导出 Web CSS（HeroUI v3 桥接）、`tokens.json`、微信小程序 `tokens.wxss` 与 React Native `tokens.rn.ts`。

## 1. 设计原则

- **双材质世界观（摆脱冷灰模板脸）**：
  - **瓷白光学系（`data-palette="optical"`，默认）**：微蓝冷瓷白画布 `#F2F5FA`（暗色 `#090C12`）托起纯白纸面 `#FFFFFF`（暗色 `#101520`），配合深海墨蓝主文字 `#0E1525` 与钴蓝主行动色 `#2450FF`。
  - **和纸暖白系（`data-palette="washi"`）**：手工和纸微暖画布 `#F5F2EB`（暗色 `#141311`）配象牙纸面 `#FFFDF9`（暗色 `#1C1A17`）、暖墨字 `#1E1B18`、深靛蓝 `#1F4E9E` 与朱砂红 `#B83227`。
  - **党政 / 政务专用表面**：严肃党政与政务云场景使用 `.w-gov-red-*`（党建暗红）、`.w-gov-sky-*` / `.w-gov-azure-topbar`（清澈天蓝）、`.w-gov-blue-sidebar`（深政蓝），严禁使用死黑顶栏或死黑侧栏。
- **轻触感与嵌套托盘（Whisper-Tactile）**：按钮与次级键帽仅保留极克制的 `1px` 顶边微光与轻落影（拒绝厚重 3D 渐变与彩色大光晕）；组件展示与首屏舞台使用 `.w-optical-tray` 外壳（16px）+ `.w-optical-tray-inner` 内凹舞台（12px）建立自然景深。
- **平衡几何比例**：控件、按钮、输入框圆角统一 `8px`（`--radius: 0.5rem`），卡片、弹窗与面板统一 `14px`，严格遵守 4px 间距阶梯。
- **CJK 优先字重与清晰层级**：标题采用 `600` 字重 + `text-wrap: balance`，正文采用 `400` 字重 + `line-break: strict` 与 `0` 字距（小字绝不用负字距，中文绝不用斜体）。

## 2. 颜色与 WCAG 2.1 AA 对比度

组件只读 `--w-*` 与 HeroUI 桥接语义变量，禁止在 `.tsx` 中写死十六进制色值。全部正文与弱文案配对均达到 WCAG AA `4.5:1+`：

| 变量 | 瓷白浅色 (`optical`) | 和纸浅色 (`washi`) | 暗色 (`optical` / `washi`) | 用途 |
|---|---|---|---|---|
| `--w-canvas` | `#F2F5FA` | `#F5F2EB` | `#090C12` / `#141311` | 页面与工作区画布 |
| `--w-surface` | `#FFFFFF` | `#FFFDF9` | `#101520` / `#1C1A17` | 卡片、输入框、表格与顶栏 |
| `--w-surface-muted` | `#E8EDF6` | `#ECE7DC` | `#161D2B` / `#24221E` | 表头托盘、分组底色与次级填充 |
| `--w-fg` / `muted` | `#0E1525` / `#525C70` | `#1E1B18` / `#6E675D` | `#F3F4F6` / `#EFE9DE` | 文字与标题层级（全量 AA 达标） |
| `--w-accent` | `#2450FF` | `#1F4E9E` | `#3B63F6` / `#5584D6` | 主行动色与焦点（配白字均 ≥ 4.5:1） |
| `--w-chart-1` | `#64748B` | `#6E675D` | `#94A3B8` | 默认数据柱/趋势冷静主色 |

- 一屏内实心主按钮不超过 1 个；首屏 Hero 最多 1 主按钮 + 1 次按钮。
- 状态颜色必须同时搭配文字或图标，不靠纯色传意。

## 3. 排版与数字

- 西文 **Inter Variable**（开启 `cv02/cv03/cv04/cv11`），中文 **PingFang SC / Noto Sans SC Variable**（严禁回落到 Windows 微软雅黑 `Microsoft YaHei`），代码 **Geist Mono**。
- 金额、计数、时间、百分比、编号全部加 `.w-num`（`tabular-nums`）。

## 4. 圆角、密度与触屏热区

- 基础几何单位：`--radius: 0.5rem (8px)`，`--field-radius: 0.5rem (8px)`，`--field-border-width: 1px`。
- 圆角阶梯：`xs 4` · `sm 8` · `md 10` · `lg 12` · `xl 14` · `2xl 18` · `full 9999`。
- 高度：舒适 `26 / 32 / 36 / 40px`；Tauri 桌面紧凑 `24 / 28 / 32 / 36px`（`data-density="compact"`）。
- 触屏可点击最小热区：`44px`（粗指针设备自动通过 `.w-touch-target` 扩展热区）。

## 5. 禁止清单（AI & Unslop 护栏）

1. 在组件中写死十六进制颜色或原生 Tailwind 色板类（`bg-blue-500`、`text-gray-500`）。
2. 使用任意间距值（`p-[7px]`），一律按 4px 阶梯。
3. 大写宽字距眉标（`DESIGN PHILOSOPHY`、`NAVIGATION`）、标题上方悬浮药丸角标、问候式标题（`欢迎回来`、`下午好！`）及感叹号。
4. 紫粉渐变、发光光晕、非 AI 区域的 `<Sparkles>` 装饰、Emoji 充当 UI 图标。
5. `transition-all`、`hover:scale` 卡片弹跳或非实时元素的常驻脉冲/呼吸动画。
6. 绕过 `@washi/web` 已有组件重复手写同类控件，或让 `@washi/core` / `@washi/app` / `@washi/mini-app` 反向依赖 `@washi/web` / `react-dom`。

## 6. 真跨端多模组架构（路线 B）与 AI 工具链

- `@washi/tokens`：单源令牌，构建输出 `theme.css`、`tokens.json`、`tokens.wxss`、`tokens.rn.ts`。
- `@washi/core`：零 DOM 纯逻辑层（真 ISO 二维码 `uqr`、流式 Markdown/表格/公式解析、安全 URL 清洗、简/繁/英 i18n、密码强度、实时日期预设、Vercel AI SDK `fromAiSdkMessage` 适配器）。
- `@washi/web`：Web 主组件库，支持全量导出及 `@washi/web/core`、`@washi/web/charts`、`@washi/web/ai` 独立子路径，内置 `clsx + tailwind-merge`、`WashiProvider`、全量 `"use client"` 与 `ref` 透传。
- `@washi/pc`：Tauri / Electron 桌面工作台（`data-tauri-drag-region` 标题栏、图标栏、工作区标签、指针拖拽 `SplitPane`、状态栏）。
- `@washi/app`：零 DOM 移动原生模组（`WashiAppProvider` 可直接注入 `react-native` 的 `View/Text/Pressable/ScrollView`，零 `@washi/web` 依赖）。
- `@washi/mini-app`：零 DOM Mini App 模组（`WashiMiniProvider` 可直接注入 `@tarojs/components`，附纯 WXSS `mini-app.wxss`）。
- 双轨分发与 AI 工具链：`pnpm registry && pnpm washi:add <id> --to <dir>`（自动依赖解析 + import 路径重写 + 54 套无冗余全端模板单装）与 `@washi/mcp-server` v0.3.0（`pnpm mcp`，6 个实时工具 + 4 个 MCP 资源 + 代码静态审计）。
