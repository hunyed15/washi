# Washi（和纸）UI v2.1

浅色主导、明暗同步、WCAG 2.1 AA 达标的真跨端工程级 UI 与 AI Agent 组件系统（Web · Tauri PC · Mobile App · Mini App）。

- **多端物理隔离（路线 B）**：`@washi/tokens` 与 `@washi/core` 完全零 DOM；`@washi/web` 与 `@washi/pc` 服务浏览器与 Tauri/Electron 桌面端；`@washi/app`（React Native 原语适配器）与 `@washi/mini-app`（Taro 原语适配器 + WXSS）彻底切断对 `@washi/web` / `react-dom` 的依赖。
- **双轨分发 + AI MCP 闭环**：既支持标准 npm 子路径按需引入（`@washi/web/core` / `@washi/web/charts` / `@washi/web/ai`），也提供 `shadcn` 风格源码拷贝 CLI（`pnpm washi:add` 自动解析依赖并重写 import 路径）以及零依赖 `@washi/mcp-server`（`pnpm mcp`）。
- **质量与防漂移门禁**：内置 `DESIGN.md`、`skills/washi-ui/SKILL.md`、`llms.txt`、`pnpm check:washi`（防色值/间距漂移与跨端依赖污染）、`Vitest` 交互单测与 Playwright 17 视角截图回归。

## 目录结构

```text
washi/
├─ DESIGN.md                     # 视觉与架构规范
├─ llms.txt                      # AI 快速索引
├─ skills/washi-ui/SKILL.md      # AI 编码 Agent 专用 Skill
├─ scripts/
│  ├─ check-washi.mjs            # 令牌漂移 + 路线 B 零 DOM 隔离静态拦截
│  ├─ washi-add.mjs              # Registry 源码拷贝 CLI（自动重写 import）
│  └─ capture-review.py          # Playwright 明暗/多端 17 视角视觉巡检
├─ packages/
│  ├─ tokens/                    # 单源令牌 → theme.css / tokens.json / tokens.wxss / tokens.rn.ts
│  ├─ core/                      # 零 DOM 逻辑层（真 QR / Markdown / i18n / AI SDK 适配）
│  ├─ web/                       # @washi/web（core / charts / ai 子路径 + 49 组文档组件）
│  ├─ pc/                        # @washi/pc（Tauri / Electron 桌面工作台）
│  ├─ app/                       # @washi/app（零 DOM 移动原生原语适配层）
│  ├─ mini-app/                  # @washi/mini-app（零 DOM Taro 原语适配层 + WXSS）
│  ├─ registry/                  # 6 模组 + 7 注册项 + 49 套可单装业务模板索引
│  └─ mcp-server/                # @washi/mcp-server（零依赖 stdio MCP 服务）
├─ tests/                        # Vitest + Testing Library + CLI + MCP 集成单测
└─ apps/docs/                    # 组件交互文档站、规范页与 49 套全端业务模板
```

## 常用命令

```bash
pnpm install
pnpm tokens          # 生成 theme.css / tokens.json / tokens.wxss / tokens.rn.ts
pnpm registry        # 生成 packages/registry/registry.json
pnpm dev             # 启动文档站 http://127.0.0.1:4310
pnpm check:washi     # 设计规范与路线 B 跨端隔离静态校验
pnpm test            # 运行 Vitest 单元、交互、跨端、CLI 与 MCP 测试
pnpm typecheck       # 全仓库 TypeScript 校验
pnpm build           # 全量构建（6 个包 + docs）
pnpm washi:add list  # 查看可拷贝的模组、组件与 49 套模板
pnpm mcp             # 启动 Washi MCP Server (stdio)
```
