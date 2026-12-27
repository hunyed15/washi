# Washi 设计规范（DESIGN.md）

> 浅色主导、明暗同步、WCAG 2.1 AA 达标的大厂工程级真跨端 UI 设计规范。所有数值单源定义在 `packages/tokens/src/tokens.ts`，一次构建同步导出 Web CSS（HeroUI v3 桥接）、`tokens.json`、微信小程序 `tokens.wxss` 与 React Native `tokens.rn.ts`。

## 1. 原则

- **微环影层次与轻边界（Whisper Ring）**：画布采用纯净中性灰 `#F6F6F8`（暗色 `#0B0C11`），卡片与容器采用纯白 `#FFFFFF`（暗色 `#11131A`）配 `5.2%` 微弱发丝环影（`--w-shadow-paper`），兼顾大厂结构感与 HeroUI 的通透层次。
- **平衡现代几何比例**：控件、按钮、输入框圆角统一 `8px`（`--radius: 0.5rem`），卡片、弹窗与面板统一 `14px`，表格与分割区保留克制发丝线。
- **克制色阶与高对比主操作**：深邃黑曜石 `#0D0E12`（`variant="ink"`）与云控制台蓝 `#2450FF`（暗色 `#3B63F6`，`variant="primary"`）引导主行动，图表默认采用冷静岩灰与低饱和辅色。
- **Medium 500 字重主导**：标题与控件以 `500` 字重为主（紧字距 `-0.02em~-0.03em`），配合留白拉开视觉呼吸感。

## 2. 颜色与 WCAG 2.1 AA 对比度

组件只读 `--w-*` 与 HeroUI 桥接语义变量，禁止在 `.tsx` 中写死十六进制色值。全部正文与弱文案配对均达到 WCAG AA `4.5:1+`：

| 变量 | 浅色 | 暗色 | 用途 |
|---|---|---|---|
| `--w-canvas` / `--background` | `#F6F6F8` | `#0B0C11` | 页面与工作区画布 |
| `--w-surface` / `--surface` | `#FFFFFF` | `#11131A` | 卡片、输入框、表格主体与顶栏 |
| `--w-surface-muted` / `--default` | `#EFEFF3` | `#171A23` | 表头托盘、分组底色与次级填充 |
| `--w-border` / `--border` | `rgba(13,14,18,0.068)` | `rgba(255,255,255,0.08)` | 常规轻发丝分割 |
| `--w-fg` / `secondary` / `muted` | `#0D0E12` / `#4E525E` / `#5D6270` | `#F3F4F6` / `#A8AEBF` / `#8B92A6` | 文字与标题层级（全量 AA 达标） |
| `--w-accent` / `--accent` | `#2450FF` | `#3B63F6` | 品牌主色与交互焦点（配纯白文字均 ≥ 4.5:1） |
| `--w-chart-1` | `#64748B` | `#94A3B8` | 默认数据柱/趋势冷静主色 |

- 一屏内实心主按钮不超过 1 个。
- 状态颜色必须同时搭配文字或图标，不靠纯色传意。

## 3. 排版与数字

- 西文 **Inter Variable**（开启 `cv02/cv03/cv04/cv11`），中文 **PingFang SC / Noto Sans SC Variable**（严禁回落到 Windows 微软雅黑 `Microsoft YaHei`），代码 **Geist Mono**。
- 金额、计数、时间、百分比、编号全部加 `.w-num`（`tabular-nums`）。

## 4. 圆角、阴影、密度与触屏热区

- 基础几何单位：`--radius: 0.5rem (8px)`，`--field-radius: 0.5rem (8px)`，`--field-border-width: 1px`。
- 圆角阶梯：`xs 4` · `sm 8` · `md 10` · `lg 12` · `xl 14` · `2xl 18` · `full 9999`。
- 高度：舒适 `26 / 32 / 36 / 40px`；Tauri 桌面紧凑 `24 / 28 / 32 / 36px`（`data-density="compact"`）。
- 触屏可点击最小热区：`44px`（粗指针设备自动通过 `.w-touch-target` 扩展热区）。

## 5. 禁止清单（AI 必读）

1. 在组件中写死十六进制颜色或原生 Tailwind 色板类（`bg-blue-500`、`text-gray-500`）。
2. 使用任意间距值（`p-[7px]`），一律按 4px 阶梯。
3. 3D 拟物渐变按钮、`inset 0 1px 0` 立体高光边，或 24px 以上过度软萌大胶囊按钮。
4. 紫粉渐变、发光球、每张卡片悬停上跳。
5. 绕过 `@washi/web` 已有组件重复手写同类控件，或让 `@washi/core` / `@washi/app` / `@washi/mini-app` 反向依赖 `@washi/web` / `react-dom`。

## 6. 真跨端多模组架构（路线 B）与双轨分发

- `@washi/tokens`：单源令牌，构建输出 `theme.css`、`tokens.json`、`tokens.wxss`、`tokens.rn.ts`。
- `@washi/core`：零 DOM 纯逻辑层（真 ISO 二维码 `uqr`、流式 Markdown/表格/公式解析、安全 URL 清洗、中英 i18n、密码强度、实时日期预设、Vercel AI SDK `fromAiSdkMessage` 适配器）。
- `@washi/web`：Web 主组件库，支持全量导出及 `@washi/web/core`、`@washi/web/charts`、`@washi/web/ai` 独立子路径，内置 `clsx + tailwind-merge`、`WashiProvider`、全量 `"use client"` 与 `ref` 透传。
- `@washi/pc`：Tauri / Electron 桌面工作台（`data-tauri-drag-region` 标题栏、图标栏、工作区标签、指针拖拽 `SplitPane`、状态栏）。
- `@washi/app`：零 DOM 移动原生模组（`WashiAppProvider` 可直接注入 `react-native` 的 `View/Text/Pressable/ScrollView`，零 `@washi/web` 依赖）。
- `@washi/mini-app`：零 DOM Mini App 模组（`WashiMiniProvider` 可直接注入 `@tarojs/components`，附纯 WXSS `mini-app.wxss`）。
- 双轨分发与 AI 工具链：`pnpm registry && pnpm washi:add <id> --to <dir>`（自动依赖解析 + import 路径重写 + 49 套模板单装）与 `@washi/mcp-server`（`pnpm mcp`）。
