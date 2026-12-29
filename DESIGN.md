# Washi 设计规范（DESIGN.md · v2.3）

> 浅色主导、明暗同步、三材质色阶（瓷白 / 和纸 / 政务亮蓝）、WCAG 2.1 AA 达标的大厂工程级真跨端 UI 设计规范。所有基础令牌单源定义在 `packages/tokens/src/tokens.ts`，一次构建同步导出 Web CSS（HeroUI v3 桥接）、Vue 3 / Element Plus 桥接（`element-plus.css`）、`tokens.json`、微信小程序 `tokens.wxss` 与 React Native `tokens.rn.ts`。

## 1. 设计原则

- **三材质世界观与默认身份（拒绝中性模板贴纸感）**：
  - **和纸暖白系（`data-palette="washi"`，品牌默认）**：手工和纸微暖画布 `#F5F2EB`（暗色 `#141311`）配象牙纸面 `#FFFDF9`（暗色 `#1C1A17`）、暖墨字 `#1E1B18`、深靛蓝 `#1F4E9E` 与朱砂红 `#B83227`。
  - **瓷白光学系（`data-palette="optical"`，现代工程预设）**：微蓝冷瓷白画布 `#F2F5FA`（暗色 `#090C12`）托起纯白纸面 `#FFFFFF`（暗色 `#101520`），配合深海墨蓝主文字 `#0E1525` 与钴蓝主行动色 `#2450FF`。
  - **政务亮蓝系（`data-palette="gov-blue"`，党政/政企预设）**：亮蓝 `#1677FF` 行动色配 `.w-gov-red-*`（党建暗红）、`.w-gov-sky-*` / `.w-gov-azure-topbar`（清澈天蓝）、`.w-gov-blue-sidebar`（深政蓝），严禁使用死黑顶栏或死黑侧栏。
- **单层纸面与细墨线秩序（零套娃卡片）**：最多保留两层容器关系（画布 `canvas` → 纸面 `surface`），内部区域使用 `1px` `border-separator` 细线切分，禁止卡片套卡片（nested cards）与等宽图标三列营销卡片。
- **操作态 7 态完备（Impeccable Operate + Nielsen 十大原则）**：核心数据组件（`DataTable`、`TreeView`、`ChartCard`、`ListFilterBar`）标配 `default / hover / focus / active / disabled / loading（骨架屏优先）/ error（含原地重试恢复）`，搜索与筛选必须提供一键清空/撤销退路。
- **平衡几何与字腔分离**：控件、按钮、输入框圆角统一 `8px`，卡片与弹窗统一 `14px`；业务操作区使用纯无衬线（`Inter + Noto Sans SC`），展示型品牌大标题采用 `.w-display-serif` 宋体字腔形成视觉辨识度。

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

- `@washi/tokens`：单源令牌，构建输出 `theme.css`、`element-plus.css`（Vue 3 / Element Plus 零 JS 换肤桥接，内置 `optical` / `washi` / `gov-blue` 与暗色/紧凑密度）、`tokens.json`、`tokens.wxss`、`tokens.rn.ts`。
- `@washi/core`：零 DOM 纯逻辑层（真 ISO 二维码 `uqr`、流式 Markdown/表格/公式解析、安全 URL 清洗、简/繁/英 i18n、密码强度、实时日期预设、Vercel AI SDK `fromAiSdkMessage` 适配器）。
- `@washi/web`：Web 主组件库，支持全量导出及 `@washi/web/core`（含 `ListFilterBar`、带每页条数与跳页的 `Pagination`、支持三态勾选与节点操作的 `TreeView`）、`@washi/web/charts`、`@washi/web/ai` 独立子路径与 `./ai.css`；`katex`/`mermaid`/`recharts`/`shiki` 均为可选 peer 依赖，信创与内网项目可零负担按需使用。
- `@washi/pc`：Tauri / Electron 桌面工作台（`data-tauri-drag-region` 标题栏、图标栏、工作区标签、指针拖拽 `SplitPane`、状态栏）。
- `@washi/app`：零 DOM 移动原生模组（`WashiAppProvider` 可直接注入 `react-native` 的 `View/Text/Pressable/ScrollView`，零 `@washi/web` 依赖）。
- `@washi/mini-app`：零 DOM Mini App 模组（`WashiMiniProvider` 可直接注入 `@tarojs/components`，附纯 WXSS `mini-app.wxss`）。
- 双轨分发与 AI 工具链：`pnpm registry && pnpm washi:add <id> --to <dir>`（自动依赖解析 + import 路径重写 + 54 套无冗余全端模板单装）与 `@washi/mcp-server` v0.4.0（`pnpm mcp`，6 个实时工具 + 5 个 MCP 资源 + 代码静态审计）。

## 7. Vue 3 / Element Plus 跨栈桥接与专业引擎外挂规范

### 7.1 存量 Vue 3 + Element Plus 项目接入（路线 A 推荐）
对于已完成大量业务逻辑的 Vue 3 + Element Plus 项目（如数据治理中台、政务系统），**无需推倒重写 React**，直接消费单源令牌与官方桥接样式：
```ts
import "element-plus/dist/index.css";
import "@washi/tokens/theme.css";
import "@washi/tokens/element-plus.css";
// 可选：纯 TS 业务工具（日期预设、密码强度、安全 URL、i18n）
import { getDatePresetRange, evaluatePasswordStrength } from "@washi/core";
```
在 `<html>` 上切换 `data-palette="gov-blue"`（政务亮蓝 `#1677FF`）/ `data-palette="optical"`（瓷白钴蓝 `#2450FF`）/ `data-palette="washi"`（和纸暖白 `#1F4E9E`）、`data-theme="dark"` 与 `data-density="compact"` 即可同步全站换肤。

### 7.2 专业业务引擎外挂规范（只换壳、不强替代）
Washi 保持轻盈克制，**不内置**图形拓扑编排、代码 IDE 或 Excel 级电子表格；遇到以下专业引擎时必须保留原引擎，仅在容器与主题变量层对齐 Washi：
- **流程画布 / 字段级血缘（AntV X6 / Dagre / React Flow）**：保留画布内核；外框使用 `.w-paper`（14px 圆角微环影），节点背景读 `--w-surface`、边线读 `--w-border-strong`、高亮选中读 `--w-accent`，右侧属性面板复用 Washi `Drawer` 或 `.el-drawer`。
- **在线 SQL / 脚本 IDE（CodeMirror 6 / Monaco）**：保留编辑器内核（Washi `CodeBlock` 仅用于只读 DDL / HOCON / SQL 展示）；编辑器字体绑定 `--w-font-mono`，容器采用 `8px`–`12px` 圆角与 `--w-shadow-field`，暗色主题跟随 `data-theme="dark"` 切换。
- **重型可视化图表（ECharts / 地图）**：主色序依次读取 `--w-chart-1`（冷静岩灰）→ `--w-accent`（强调蓝）→ `--w-success` / `--w-warning` / `--w-danger`，坐标轴与网格线读 `--w-fg-muted` 与 `--w-separator`，Tooltip 对齐 `--w-overlay` 与 `--w-shadow-overlay`。
- **超重型行内可编辑表格 / 复杂表单校验**：在 Vue 3 中保留 `el-table` / `el-form` 并叠加 `element-plus.css`（支持 `.w-gov-table` 浅蓝表头）；在 React 中使用 `react-hook-form` + `zod` 配合 Washi 表单控件，不强行改造只读台账 `DataTable`。
