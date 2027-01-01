# Washi 设计规范（DESIGN.md · v3.1）

> 浅色主导、明暗同步、清爽大厂企业级（Arco Design Pro × 百度智能云 × interior.dev）+ 按需业务色板（`washi` 暖白 / `gov-blue` 政务亮蓝）、WCAG 2.1 AA 全组合达标的真跨端 UI 与 AI Agent 组件系统。所有令牌单源定义在 `packages/tokens/src/tokens.ts`，一次构建同步输出 Web CSS（HeroUI v3 动态桥接）、Vue 3 / Element Plus 桥接（`element-plus.css`）、W3C DTCG 标准（`tokens.dtcg.json`）、`tokens.json`、微信小程序 `tokens.wxss` 与 React Native `tokens.rn.ts`。

## 0. 大厂大气三铁律（Law 0 · 最高优先级）

动笔写任何页面前，先用这 3 条尺子砍掉所有“AI 小气味”：

1. **敢删 60% 的字（戒掉怕留白恐惧症）**：不在每个标题下补废话副标题，不在每个卡片角落贴多余徽章，严禁「欢迎回来 / 一站式 / 智能赋能 / 打造极致」等套话。一个标题、一个核心数字、一个清晰操作，其余留给空间说话。
2. **外宽内紧，严禁框套框**：大区块之间靠 **大留白（`24–40px`）与 1px 细线** 分组，不把卡片塞进卡片，不在 KPI 卡里再套彩色图标方框；顶栏关键指标优先用单层 `<MetricStrip />` 替代 4 个分散盒子；一屏只留 1 个视觉主角。
3. **90%+ 黑白灰，主色只给 1–2 个焦点**：90% 以上面积保持纯白 `#FFFFFF`、冷灰 `#F2F3F5`、深炭黑 `#1D2129` 与中性灰 `#606875`；表格与列表状态优先用 `<StatusDot />`（`6px` 语义圆点 + 深炭黑文字）而非满屏彩色底药丸；科技蓝 `#165DFF` 只留给全屏最关键的 1 个主按钮和当前导航选中态。

## 1. 设计原则

- **中性现代大厂默认视觉（零色偏、零文艺装饰）**：
  - **默认清爽企业级（Arco Design Pro × 百度智能云）**：纯白组件面 `#FFFFFF`（暗色 `#131418`）配干净冷灰画布 `#F2F3F5`（暗色 `#0B0C0E`）、清晰 `1px` 中性细边 `#E5E6EB`（暗色 `rgba(255,255,255,0.14)`）、深炭黑主文字 `#1D2129`（暗色 `#F2F3F5`）、稳健科技蓝 `#165DFF`（暗色 `#2667FF`，软链接 `#93B8FF`）与高对比危险色 `#D92D3E`。
  - **唯一默认配色原则（禁止多色板切换器）**：全站与应用界面只交付这一套默认中性大厂明暗系统，**禁止**在顶栏、模板页或设置栏中擅自添加多色板切换按钮（如「中性默认 / 政务亮蓝 / 和纸暖白」切换器）。底层令牌仍保留 `data-palette="gov-blue"` / `data-palette="washi"` 仅作定向品牌覆写钩子，默认不暴露 UI 切换。
- **统一工业级微细节与动效纪律**：
  - 按钮（`primary` / `ink` / `secondary` / `danger` / `SplitButton`）统一轻触感 `1px` 顶光、指数级缓出 `cubic-bezier(0.16, 1, 0.3, 1)`、`active:translate-y-[0.5px]` 按压反馈与 `.w-focus-ring` 焦点环；全部浮层共享 `overlayStack` LIFO 堆栈与 `prefers-reduced-motion` 降级。
- **单层纸面秩序与 7 态完备（Impeccable Operate + Nielsen 十大原则）**：
  - 核心数据与 AI 组件标配骨架加载（`SkeletonCard`/`SkeletonTable`）、隔离容错恢复（`WashiErrorBoundary`）、内联重试与一键清空筛选；拒绝多层卡片嵌套套娃。
- **纯无衬线现代排印**：
  - 统一 `Inter Variable + PingFang SC / Noto Sans SC` 与 `Geist Mono`（严禁回落至 `Microsoft YaHei`，最小字号 `11px`，数字/金额/时间强制 `.w-num` 等宽数字）。

## 2. 核心颜色与 WCAG 2.1 AA 对比度（单源 `packages/tokens/src/tokens.ts`）

组件只读 `--w-*` 与 HeroUI 桥接语义变量，禁止在 `.ts`/`.tsx` 中写死十六进制色值。所有默认与按需色板均自动化校验 `≥ 4.5:1`：

| 变量 | 默认浅色 | 默认暗色 | `washi`（按需）浅 / 暗 | `gov-blue`（按需）浅 / 暗 | 用途 |
|---|---|---|---|---|---|
| `--w-canvas` | `#F2F3F5` | `#0B0C0E` | `#F5F2EB` / `#141311` | 继承默认 | 页面与工作区画布 |
| `--w-surface` | `#FFFFFF` | `#131418` | `#FFFDF9` / `#1C1A17` | 继承默认 | 卡片、输入框、表格与顶栏 |
| `--w-surface-muted` | `#EBEDF0` | `#1B1D24` | `#ECE7DC` / `#24221E` | 继承默认 | 表头托盘、分组底色与次级填充 |
| `--w-fg` / `muted` | `#1D2129` / `#606875` | `#F2F3F5` / `#8E95A2` | 浅 `#1E1B18` / `#6E675D`；暗 `#EFE9DE` / `#938B7F` | 继承默认 | 文字与弱文案（全部 AA ≥ 4.5:1） |
| `--w-accent` | `#165DFF` | `#2667FF` | `#1F4E9E` / `#3564B8` | `#1468E0` / `#1A6CE8` | 主行动色（配白字全部 ≥ 4.5:1） |
| `--w-danger` | `#D92D3E` | `#D92D3E` | `#B83227` / `#C9362C` | 继承默认 | 危险按钮与错误态（配白字 ≥ 4.5:1） |

- 一屏内实心主按钮不超过 1 个；首屏 Hero 最多 1 主按钮 + 1 次按钮。
- 状态颜色必须同时搭配文字或图标，不靠纯色传意。

## 3. 圆角、密度与触屏热区

- 基础几何：`--radius: 0.375rem (6px)`，`--field-radius: 0.375rem (6px)`，`--field-border-width: 1px`；圆角阶梯 `xs: 2px / sm: 4px / md: 6px / lg: 8px / xl: 10px / 2xl: 12px`；卡片 `8px`、弹窗 `8px–10px`。
- 高度：舒适 `26 / 32 / 36 / 40px`；紧凑 `24 / 28 / 32 / 36px`（`data-density="compact"`，`Button` 与 `Input`/`Select` 像素齐平）。
- 触屏热区：`44px`（移动端与粗指针自动保障）。

## 4. 禁止清单（AI & Anti-Slop 护栏）

1. 在组件中写死十六进制颜色或原生 Tailwind 色板类（`bg-blue-500`、`text-gray-500`）。
2. 使用任意间距值（`p-[7px]`），一律按 4px 阶梯。
3. 大写宽字距眉标（`DESIGN PHILOSOPHY`）、标题上方悬浮药丸角标、问候式标题（`欢迎回来`、`下午好！`）及感叹号。
4. 紫粉渐变、发光光晕、非 AI 区域的 `<Sparkles>` 装饰、Emoji 充当 UI 图标。
5. `transition-all`、`hover:scale` 卡片弹跳或非实时元素的常驻脉冲动画。
6. 让 `@washi/core` / `@washi/app` / `@washi/mini-app` 依赖 `@washi/web` / `react-dom`，或在 `@washi/web/core` 静态引入 `recharts`/`katex`/`mermaid`/`shiki`。
7. 凑数的废话短句、标题上方多余药丸徽章、白底套灰框再套白瓦片的三层圆角套娃，以及非必要的大圆角悬浮侧栏（`>12px`）。
8. 蓝绿双径向渐变背景光晕、实心主按钮顶部高光渐变与彩色外发光阴影。
9. `Button` `loading` 状态直接插入 `<Spinner />` 导致宽度跳动、无宽限期闪圈或直接 `disabled` 锁死键盘焦点（须遵循 `interior.dev` 规范：绝对定位 Spinner + 透明文案占位 + `120ms` 宽限期 + `aria-busy`）。

## 5. 真跨端多模组架构（路线 B）与 AI 工具链 v3.0

- `@washi/tokens`：单源令牌，构建输出 `dist/tokens.js` + `.d.ts`、`theme.css`、`element-plus.css`、`tokens.json`、`tokens.dtcg.json`（W3C DTCG 标准）、`tokens.wxss`、`tokens.rn.ts`。
- `@washi/core`：零 DOM 纯逻辑层（WCAG 2.1 对比度 & 无障碍品牌色板生成器、ISO 二维码 `uqr`、流式 Markdown/表格/公式解析、安全 URL 清洗、简/繁/英 i18n、密码强度、实时日期预设、Vercel AI SDK `fromAiSdkMessage`、SSE 解析器）。
- `@washi/web`：Web 主组件库（135+ 导出），提供 `@washi/web/core`（含响应式 `WashiProvider`/`useIsDarkMode`、`CommandDialog`、`FormField`、`CopyButton`、`InlineEdit`、`SplitButton`、`FacetedFilter`、`WashiErrorBoundary`、`SkeletonCard`/`Table`、`ListFilterBar`、`DataTable`、`TreeView`、`Pagination`、`ContextMenu`、`FloatingPortal`）、`@washi/web/charts`、`@washi/web/ai`（含分支编辑 `useWashiChat`、动态按需 KaTeX/Mermaid `StreamingMarkdown`、带 ErrorBoundary 隔离的 `createGenerativeRegistry`/`GenerativeUIRenderer`、`ComposerPanel`、`ApprovalCard`）。
- `@washi/pc`：原生桌面工作台（拒绝 PC 套壳！38px 统一 `WindowTitlebar` 支持 `leftSlot`/`centerSlot`/`rightSlot` + macOS/Win11 原生窗口控件、44px `ActivityRail` 含 2px 左指示条、32px 底部连通 `WorkbenchTabs`、无缝贴边 1px 细线 `SplitPane`、22px `StatusBar`、`useGlobalShortcut`、`ContextMenu`；桌面窗格内严禁堆砌悬浮 Web 圆角大卡片）。
- `@washi/app`：零 DOM React Native / Expo 原生模组（`WashiAppProvider` + `MobileShell`、`MobileButton`、`MobileInput`、`MobileCard`、`MobileBadge`、`MobileListGroup`、`SwipeCell`、`PullToRefresh`、`ResultView`、`BottomTabBar`、`ActionSheet`）。
- `@washi/mini-app`：零 DOM Taro 4 / 微信 WXSS 模组（`WashiMiniProvider` + `CapsuleNavbar`、`NoticeBar`、`GridMenu`、`MiniButton`、`MiniCellGroup`、`MiniPopup`、`PickupCodeCard`、`SkuActionBar`、`CascaderPicker`、`MiniTabBar` + `./wxss`）。
- **AI 工具链 v1.1**：TS Compiler AST 实时提取 200+ 公共符号至 `packages/registry/api-index.json`；`@washi/mcp-server` 提供 10 个工具（含 `washi_get_component_api`、`washi_check_contrast`、`washi_plan_ui`、`washi_audit_code` 防幻觉导入与 JSX Prop 校验 / 大厂减法 / 桌面反套壳审计、`washi_inspect_project`）+ 7 个资源 + 4 个 Prompts。

## 6. Vue 3 / Element Plus 桥接与专业引擎外挂边界

- **存量 Vue 3 + Element Plus 项目（路线 A）**：直接引入 `element-plus/dist/index.css` + `@washi/tokens/theme.css` + `@washi/tokens/element-plus.css`（及可选 `@washi/core`），通过 `data-palette` / `data-theme="dark"` / `data-density="compact"` 零 JS 换肤，不推倒重写 React。
- **专业引擎边界**：AntV X6 / Dagre（DAG 血缘画布）、CodeMirror 6 / Monaco（可编辑 SQL/代码 IDE）、ECharts（重型地图/BI）与 Excel 级行内可编辑网格保留原引擎，仅用 `--w-*` 统一外壳与配色。
