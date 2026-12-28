# Washi（和纸）UI v2.3

> 在线官网与 54 套全端交互演示：**https://hunyed15.github.io/washi/**

浅色主导、明暗同步、三材质色阶（**瓷白 `optical` / 和纸 `washi` / 政务亮蓝 `gov-blue`**）、WCAG 2.1 AA 达标的真跨端工程级 UI 与 AI Agent 组件系统（Web · Vue 3 / Element Plus 桥接 · Tauri PC · Mobile App · Mini App）。

- **多端物理隔离（路线 B）+ Vue 3 官方桥接**：
  - `@washi/tokens` 单源构建导出 `theme.css`、**`element-plus.css`（Vue 3 / Element Plus 零 JS 换肤桥接）**、`tokens.json`、`tokens.wxss` 与 `tokens.rn.ts`。
  - `@washi/core` 完全零 DOM；`@washi/web`（含 `ListFilterBar`、企业级 `Pagination`、三态勾选 `TreeView` 等）与 `@washi/pc` 服务浏览器与 Tauri/Electron 桌面端；`@washi/app`（React Native 原语适配器）与 `@washi/mini-app`（Taro 原语适配器 + WXSS）彻底切断对 `@washi/web` / `react-dom` 的依赖。
- **双轨分发 + AI MCP v0.4.0 闭环**：既支持标准 npm 子路径按需引入（`@washi/web/core` / `@washi/web/charts` / `@washi/web/ai`，`katex`/`mermaid`/`recharts`/`shiki` 均为可选 peer 依赖），也提供源码拷贝 CLI（`pnpm washi:add` 自动解析依赖并重写 import 路径）以及零依赖 `@washi/mcp-server`（6 个实时工具 + 5 个 MCP 资源 + 静态代码审计）。
- **质量与防漂移门禁**：内置 `DESIGN.md`、`skills/washi-ui/SKILL.md`（融合 `unslop` 反 AI 味与 CJK 排版护栏）、`llms.txt`、`pnpm check:washi`、`Vitest` 29 项测试与 `vitest-axe` 零无障碍违规校验。

## 目录结构

```text
washi/
├─ DESIGN.md                     # v2.3 设计规范、Vue 3 桥接与专业引擎外挂规范
├─ llms.txt                      # AI 快速索引
├─ skills/washi-ui/SKILL.md      # AI 编码 Agent 专用 Skill (v2.3)
├─ scripts/
│  ├─ check-washi.mjs            # 令牌漂移 + 路线 B 零 DOM 隔离静态拦截
│  ├─ washi-add.mjs              # Registry 源码拷贝 CLI（自动重写 import）
│  └─ capture-review.py          # Playwright 明暗/多端视角视觉巡检
├─ packages/
│  ├─ tokens/                    # 单源令牌 → theme.css / element-plus.css / tokens.json / tokens.wxss / tokens.rn.ts
│  ├─ core/                      # 零 DOM 逻辑层（真 QR / Markdown / i18n / AI SDK 适配）
│  ├─ web/                       # @washi/web（core / charts / ai 子路径 + 50 组文档组件）
│  ├─ pc/                        # @washi/pc（Tauri / Electron 桌面工作台）
│  ├─ app/                       # @washi/app（零 DOM 移动原生原语适配层）
│  ├─ mini-app/                  # @washi/mini-app（零 DOM Taro 原语适配层 + WXSS）
│  ├─ registry/                  # 6 模组 + 10 注册项 + 54 套无冗余可单装业务模板索引
│  └─ mcp-server/                # @washi/mcp-server v0.4.0（零依赖 stdio MCP 服务）
├─ tests/                        # Vitest + Testing Library + vitest-axe + CLI + MCP 集成单测
└─ apps/docs/                    # 组件交互文档站、MCP & Skill 指南与 54 套全端业务模板
```

## Vue 3 / Element Plus 快速接入

```ts
import "element-plus/dist/index.css";
import "@washi/tokens/theme.css";
import "@washi/tokens/element-plus.css";
```

在 `<html>` 上切换 `data-palette="optical" | "washi" | "gov-blue"`、`data-theme="dark"` 与 `data-density="compact"` 即可全局同步换肤。

## 常用命令

```bash
pnpm install
pnpm tokens          # 生成 theme.css / element-plus.css / tokens.json / tokens.wxss / tokens.rn.ts
pnpm registry        # 生成 packages/registry/registry.json
pnpm dev             # 启动文档站 http://127.0.0.1:4310
pnpm check:washi     # 设计规范与路线 B 跨端隔离静态校验
pnpm test            # 运行 Vitest 单元、交互、跨端、无障碍、CLI 与 MCP 测试
pnpm typecheck       # 全仓库 TypeScript 校验
pnpm build           # 全量构建（6 个包 + docs）
pnpm washi:add list  # 查看可拷贝的模组、组件与 54 套模板
pnpm mcp             # 启动 Washi MCP Server (stdio)
```
