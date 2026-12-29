# Washi UI v3.0

> 在线官网与交互文档：**https://hunyed15.github.io/washi/**

中性现代大厂默认视觉（`#F7F7F8` / `#FFFFFF` / `#111214` / `#0066FF` / `#D92D3E`，暗色 `#0B0C0E` / `#131418` / `#2667FF` 阳极氧化顶光边）+ 按需业务色板（**和纸 `washi` / 政务亮蓝 `gov-blue`**）、全组合 WCAG 2.1 AA 达标、W3C DTCG 令牌标准、真跨端工程级 UI 与 AI Agent 组件系统（Web · Vue 3 / Element Plus 桥接 · Tauri/Electron PC · React Native App · Taro/WXSS Mini App）。

- **多端物理隔离（路线 B）+ Vue 3 官方桥接**：
  - `@washi/tokens` 单源构建导出编译版 ESM JS/d.ts、`theme.css`、**`element-plus.css`（Vue 3 / Element Plus 零 JS 换肤桥接）**、`tokens.json`、**`tokens.dtcg.json`（W3C DTCG）**、`tokens.wxss` 与 `tokens.rn.{ts,js,d.ts}`。
  - `@washi/core` 完全零 DOM（含 WCAG 2.1 对比度 & 无障碍品牌色板生成引擎、ISO QR、Markdown/SSE、三语 i18n、Vercel AI SDK 适配器）。
  - `@washi/web`（135+ 导出，按 `@washi/web/core` / `@washi/web/charts` / `@washi/web/ai` 拆分，含响应式 `WashiProvider`、`CommandDialog`、`FormField`、`CopyButton`、`InlineEdit`、`SplitButton`、`FacetedFilter`、`WashiErrorBoundary`、`createGenerativeRegistry`、`useWashiChat` 分支编辑重试；`katex`/`mermaid`/`recharts`/`shiki` 均为可选 peer 依赖）。
  - `@washi/pc`（Tauri + Electron 双拖拽标题栏、W3C APG 可关闭标签、`useGlobalShortcut`、横纵 `SplitPane`）；`@washi/app`（RN 原语适配 + `MobileButton`/`MobileInput`/`MobileCard`/`MobileBadge`）；`@washi/mini-app`（Taro 原语适配 + `MiniButton`/`MiniCellGroup`/`MiniPopup` + WXSS）。
- **AI 原生工具链 v1.0**：
  - **TypeScript Compiler AST 实时提取器**自动生成 `packages/registry/api-index.json`（覆盖全仓 6 个包 190+ 公共符号、继承 Props 与子路径）。
  - **零依赖独立可发布 `@washi/mcp-server` v1.0.0**（10 个工具 + 7 个 MCP 资源 + 4 个 Prompts，内置 `washi_get_component_api`、`washi_check_contrast`、`washi_plan_ui`、`washi_inspect_project` 与多行 import 防幻觉 `washi_audit_code`）。
  - **自包含源码拷贝 CLI**（`pnpm washi:add <component|module|template>` 自动解析传递式本地依赖并重写 import 路径）。
- **全链路硬性质量门禁**：`DESIGN.md` v3.0、`skills/washi-ui/SKILL.md` v3.0 + 自动同步 `references/`、`llms.txt` v3.0、`pnpm check:washi`、`Vitest` + `vitest-axe` 0 违规、真实 Chrome Playwright E2E 与 `impeccable` Light/Dark/Align/Optical 0 findings。

## 目录结构

```text
washi/
├─ DESIGN.md                     # v3.0 设计规范、Vue 3 桥接与专业引擎外挂边界
├─ llms.txt                      # AI 快速索引 (v3.0)
├─ skills/washi-ui/              # AI 编码 Agent 专用 Skill v3.0 + 自动同步 references/
├─ scripts/
│  ├─ check-washi.mjs            # 令牌漂移 + 路线 B 零 DOM 隔离 + 可选 peer 纯净度拦截
│  ├─ fix-esm-extensions.mjs     # 编译产物 Node 原生 ESM 扩展名规范化
│  ├─ washi-add.mjs              # Registry 自包含源码拷贝 CLI（传递依赖 + 路径重写）
│  └─ verify-e2e.py              # 真实 Chrome Playwright E2E / 令牌 / 零溢出校验
├─ packages/
│  ├─ tokens/                    # 单源令牌 → JS/d.ts / theme.css / element-plus.css / dtcg / wxss / rn
│  ├─ core/                      # 零 DOM 逻辑层（WCAG 引擎 / QR / Markdown / i18n / AI SDK）
│  ├─ web/                       # @washi/web（core / charts / ai 子路径 + 135+ 导出）
│  ├─ pc/                        # @washi/pc（Tauri / Electron 桌面工作台）
│  ├─ app/                       # @washi/app（零 DOM React Native 原语适配层）
│  ├─ mini-app/                  # @washi/mini-app（零 DOM Taro 原语适配层 + WXSS）
│  ├─ registry/                  # AST api-index.json + 全粒度可单装 registry.json
│  └─ mcp-server/                # @washi/mcp-server v1.0.0（10 Tools / 7 Resources / 4 Prompts）
├─ tests/                        # Vitest + Testing Library + vitest-axe + CLI + MCP 集成单测
└─ apps/docs/                    # 组件交互文档站、MCP & Skill 指南与业务演示
```

## Vue 3 / Element Plus 快速接入

```ts
import "element-plus/dist/index.css";
import "@washi/tokens/theme.css";
import "@washi/tokens/element-plus.css";
```

在 `<html>` 上按需切换 `data-palette="gov-blue" | "washi"`（省略即中性现代默认）、`data-theme="dark"` 与 `data-density="compact"`。

## 常用命令

```bash
pnpm install
pnpm tokens          # 生成 theme.css / element-plus.css / tokens.json / tokens.dtcg.json / wxss / rn / JS+d.ts
pnpm registry        # 运行 TS AST 提取器生成 api-index.json、registry.json 并同步 mcp-server/assets
pnpm dev             # 启动文档站 http://127.0.0.1:4310
pnpm check:washi     # 设计规范、路线 B 隔离与可选 peer 纯净度静态校验
pnpm test            # 运行 Vitest 单元、交互、跨端、无障碍、CLI 与 MCP v1.0 测试
pnpm typecheck       # 全仓库 TypeScript 校验
pnpm build           # 全量构建（6 个包原生 ESM + docs）
pnpm washi:add list  # 查看可拷贝的模组、组件与模板
pnpm mcp             # 启动 Washi MCP Server v1.0.0 (stdio)
```
