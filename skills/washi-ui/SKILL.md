---
name: washi-ui
description: Enforce Washi v2.3 design language (Optical Porcelain, Washi Warm Paper & Gov-Blue palettes), WCAG 2.1 AA tokens, official Vue 3 / Element Plus CSS bridge, unslop + CJK typography rules, Route B true multi-platform isolation (Web, Tauri PC, RN App, Taro/WXSS Mini App), specialized engine theming boundaries (X6/CodeMirror/ECharts), 54 curated templates, Registry CLI, and Washi MCP Server v0.4.0.
---

# Washi UI Skill (v2.3)

Whenever you create or modify UI in a project using Washi, follow `DESIGN.md` and `packages/tokens/src/tokens.ts`. When `@washi/mcp-server` (`pnpm mcp`) is connected, prefer calling:
1. `washi_search_components` (supports `platform` + `group` filters) to locate existing components or templates;
2. `washi_get_source` (supports modules, exports, and template IDs like `gov-data-hub` / `qdata-studio`) to read real APIs instead of guessing;
3. `washi_get_tokens` (`json` / `css` / `element-plus` / `wxss` / `rn` / `styles`) for exact tokens or Vue 3 Element Plus bridge CSS;
4. `washi_audit_code` to self-audit generated TS/TSX snippets before finalizing.

## 1. Visual, Multi-Palette, Unslop & CJK Rules

1. **Three Official Material Palettes (Zero Cold-Gray Template Look)**:
   - **Optical Porcelain (`data-palette="optical"`, default)**: Cool-porcelain canvas `#F2F5FA` (dark `#090C12`), pure white surface `#FFFFFF` (dark `#101520`), deep navy-ink text `#0E1525`, anodized cobalt accent `#2450FF` (dark `#3B63F6`).
   - **Washi Warm Paper (`data-palette="washi"`)**: Handmade paper canvas `#F5F2EB` (dark `#141311`), warm ivory surface `#FFFDF9` (dark `#1C1A17`), sumi-ink text `#1E1B18` (dark `#EFE9DE`), deep Japanese indigo accent `#1F4E9E` (dark `#5584D6`), seal vermilion `#B83227`.
   - **Bright Gov-Blue (`data-palette="gov-blue"`)**: Cool-porcelain canvas paired with Chinese Government bright blue `#1677FF` (dark `#3B8CFF`) so buttons & focus states harmonize cleanly with `.w-gov-blue-header`.
   - **Party-Government / Gov-Cloud Surfaces**: Never use pitch-black bars for Chinese government/SOE portals. Use `.w-gov-red-bar` / `.w-gov-red-banner` (solemn party crimson `#8F111C → #B31926`), `.w-gov-sky-canvas` / `.w-gov-sky-header` / `.w-gov-azure-topbar` (sky/azure gov blue), `.w-gov-blue-sidebar` (royal gov blue `#0E3882`), or `.w-qdata-sidebar` (DataOps midnight blue `#0B1D3A`).
2. **Whisper-Tactile Craft (Light Touch, Never Heavy 3D)**:
   - Use `.w-btn-primary` / `.w-btn-secondary` (delicate `1px` top catchlight + light 2px grounding shadow, no neon halos) and `.w-optical-tray` / `.w-optical-tray-inner` nested bezel frames (`16px` outer / `12px` inner) for hero/component showcases.
3. **WCAG 2.1 AA Contrast Verified**: `fgMuted` (`#525C70` optical / `#6E675D` washi) and primary accents maintain `≥ 4.5:1` contrast in both light and dark modes.
4. **Balanced Geometry**: Controls use `8px` corners (`--radius: 0.5rem`), cards/overlays use `14px`. Always merge `className` with `cn()` (`clsx` + `tailwind-merge`).
5. **Optical Icons (`@gravity-ui/icons`)** on Web/PC only. Never introduce `lucide-react`, never use emoji as UI icons, and avoid `<Sparkles>` decoration on non-AI controls. Never import DOM icon packs inside `@washi/core`, `@washi/app`, or `@washi/mini-app`.
6. **CJK-First Typography (`Inter Variable` + `Noto Sans SC Variable` + `Geist Mono`)**: Never fall back to `Microsoft YaHei`. Headings use `600` weight with `text-wrap: balance`; body uses `line-break: strict` and `0` letter-spacing (never negative tracking on `≤15px` text, never italic on CJK). Apply `.w-num` (`tabular-nums`) to numbers, metrics, and timestamps.
7. **Anti-Slop Guardrails** *(adapted from `unslop` by Damir Sokolovsky `@heydamir`, CC BY 4.0)*:
   - Never add uppercase tracked eyebrow kickers (`DESIGN PHILOSOPHY`, `NAVIGATION`) or floating pill badges above headings.
   - Never use greeting headlines (`欢迎回来`, `下午好！`) or exclamation marks in operational dashboards.
   - Never use `transition-all`, `hover:scale` on cards, or looping glow/pulse animations on non-live elements. Name explicit CSS transitions (`transition-colors`, `transition-[width]`).
   - Avoid the "Template Look" trap: keep chrome quiet, give each key screen **one clear bright focal moment** (a rich live chart, interactive workflow stage, or domain visual) rather than flat monochrome text boxes.
   - Heroes allow at most 1 primary + 1 secondary CTA button.
8. **Semantic Tokens Only & Route B Isolation**: Zero hex literals or raw Tailwind palette classes in `.ts`/`.tsx`. `@washi/core`, `@washi/app`, and `@washi/mini-app` MUST NEVER import `@washi/web`, `@heroui/react`, or `react-dom`.

## 2. True Multi-Platform Module Matrix (Route B)

| Module | Target Runtime | Subpaths / Key Exports |
|---|---|---|
| `@washi/tokens` | All (incl. Vue 3) | `.` (TS), `./theme.css` (Web), `./element-plus.css` (Vue 3 / Element Plus zero-JS bridge), `./tokens.json`, `./wxss` (WeChat/uni-app), `./rn` (React Native) |
| `@washi/core` | All (Zero DOM) | `parseMarkdownBlocks`, `parseSseChunk`, `sanitizeHref`, `generateQrMatrix` (`uqr`), `getDatePresetRange`, `evaluatePasswordStrength`, `getWashiMessages` (`zh-CN`/`zh-TW`/`en-US`), `fromAiSdkMessage` |
| `@washi/web` | Browser / Next.js RSC | `.` (all), `./core` (`ListFilterBar`, `Pagination` w/ pageSize + quickJumper, tri-state checkable `TreeView` w/ `renderActions`, `ContextMenu`, `FloatingPortal`, TanStack `DataTable`, `@dnd-kit` `KanbanBoard`, `CodeBlock`), `./charts`, `./ai` (`useWashiChat`, `StreamingMarkdown`, `ComposerPanel`, `ApprovalCard`), `./styles.css`, `./ai.css`; `katex`/`mermaid`/`recharts`/`shiki` are optional peer deps |
| `@washi/pc` | Tauri / Electron | Re-exports `@washi/web` (incl. `ContextMenu`) + `WindowTitlebar` (`data-tauri-drag-region`), `ActivityRail`, `WorkbenchTabs`, `SplitPane` (pointer-drag), `StatusBar`, `ShortcutBadge` |
| `@washi/app` | React Native / Expo / Web preview | `WashiAppProvider` (inject `{ View, Text, Pressable, ScrollView }` from `react-native`) + `MobileShell`, `MobileListGroup`, `SwipeCell`, `PullToRefresh`, `ResultView`, `BottomTabBar`, `ActionSheet` |
| `@washi/mini-app` | Taro 4 / WeChat WXSS / uni-app | `WashiMiniProvider` (inject `{ View, Text, Button, ScrollView }` from `@tarojs/components`) + `CapsuleNavbar`, `NoticeBar`, `GridMenu`, `PickupCodeCard`, `SkuActionBar`, `CascaderPicker`, `MiniTabBar` + `./wxss` |

## 3. Vue 3 Bridge & Specialized Engine Boundaries

- **Existing Vue 3 + Element Plus Projects (Route A)**: Do NOT rewrite mature Vue 3 business apps to React just to adopt Washi. Import `element-plus/dist/index.css`, `@washi/tokens/theme.css`, and `@washi/tokens/element-plus.css` (plus `@washi/core` for shared TS utilities), and toggle `data-palette="gov-blue" | "optical" | "washi"` + `data-theme="dark"` + `data-density="compact"`.
- **Specialized Engines (Chrome-Only Theming)**: Never replace **AntV X6 / Dagre** (DAG & lineage canvases), **CodeMirror 6 / Monaco** (editable SQL/code IDEs), **ECharts** (heavy BI/map visualizations), or **Excel-grade inline-editable grids / schema form validators** with Washi display primitives. Keep the specialized engine and style its chrome, borders, toolbars, drawers, and chart palettes with `--w-*` tokens.
- **Offline / Intranet Bundles**: Do NOT bundle `@fontsource-variable/noto-sans-sc` (docs-only) into intranet apps; rely on system `PingFang SC / HarmonyOS Sans SC / Noto Sans CJK SC` + local `Inter Variable` / `Geist Mono`, and only install optional peers (`katex`, `mermaid`, `recharts`, `shiki`) if actually used.

## 4. Distribution & AI Agent Workflow

- **Copy-to-project Registry CLI** (54 curated zero-duplicate templates + 6 modules; auto-resolves dependencies & rewrites `@washi/*` imports):
  ```bash
  pnpm registry
  pnpm washi:add <module|item|template-id> --to <target-dir> [--alias @/components/washi]
  ```
- **Live MCP Server (`@washi/mcp-server` v0.4.0)**: `pnpm mcp` (`packages/mcp-server/src/index.mjs`) — 6 tools (`washi_list_modules`, `washi_search_components`, `washi_get_source`, `washi_get_tokens` incl. `element-plus`, `washi_get_guidelines`, `washi_audit_code`) + 5 MCP resources (`washi://design-spec`, `washi://skill`, `washi://llms`, `washi://tokens/css`, `washi://tokens/element-plus`).

## 5. Mandatory Verification

1. `pnpm tokens && pnpm registry`
2. `pnpm check:washi` (0 drift issues + Route B isolation check)
3. `pnpm test && pnpm typecheck && pnpm build`
4. Visually verify light mode, dark mode, both palettes (`optical` / `washi`), and `390px` mobile width with `0px` horizontal overflow.
