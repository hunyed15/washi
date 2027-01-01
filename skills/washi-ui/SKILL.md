---
name: washi-ui
description: Authoritative Washi UI v3.1 design system skill: single default Neutral-Modern palette (#F2F3F5 / #FFFFFF / #1D2129 / #165DFF / border #E5E6EB, Light & Dark, no palette switcher UI), WCAG 2.1 AA contrast, W3C DTCG export, 200+ AST-indexed components across Web/Native PC/RN App/Mini App + Vue 3 Element Plus bridge, Big-Tech subtraction & anti-slop guardrails, and @washi/mcp-server v1.0.0 protocol workflow.
---

# Washi UI Skill (v3.1)

Build crisp, spacious, big-tech enterprise, zero-AI-slop, cross-platform interfaces with **Washi UI**.

## 0. Big-Tech Subtraction Constitution (Law 0 — Highest Priority)

Every screen MUST feel calm, open, and authoritative (Arco Pro × Baidu Cloud × Linear × Stripe) — never cramped, chatty, or boxed-in:

1. **Cut 60% of Microcopy**: Never put an explanatory subtitle under every title or a badge in every card corner. Let one heading + one tabular number + one primary action speak. Ban AI filler copy (`欢迎回来`, `一站式`, `智能赋能`, `打造极致`).
2. **Outer Wide, Inner Tight — Zero Box-in-Box**: Separate major blocks with `24–40px` whitespace or a single `1px` hairline (`border-border`), NOT nested cards or boxed icon tiles. Prefer single-surface `<MetricStrip />` over 4 boxed KPI cards. Keep 1 focal hero per viewport.
3. **90%+ Monochrome, 1–2 Focal Accents**: Keep >90% of pixels white `#FFFFFF`, cold gray `#F2F3F5`, charcoal `#1D2129`, and muted `#606875`. Use `<StatusDot />` (6px semantic dot + neutral text) for table statuses instead of colorful pill spam. Reserve `#165DFF` strictly for the 1 primary CTA and active nav state.
4. **Heavy Enterprise Primitives First**: Use `useWashiForm` (declarative rules + auto-focus first invalid field), `DataTable` (`resizable`, `density="compact"`, inline `editable` cells, `footer` aggregation row), `TreeView` (`checkable`, `draggable` with cycle guard), `MetricStrip`, and `StatusDot`.

```tsx
// GOOD (Big-Tech Calm — zero box-in-box, zero pill spam, crisp hierarchy):
<MetricStrip
  items={[
    { label: "今日吞吐", value: "334.9 万", delta: { value: "+8.4%", direction: "up" } },
    { label: "规则通过率", value: "99.6%" },
    { label: "异常待处置", value: "1", tone: "danger" },
  ]}
/>
<StatusDot tone="success" label="运行中" live />
```

## 1. MCP-First Protocol (Never Guess Props or Imports)

When `@washi/mcp-server` (`pnpm mcp`, v1.0.0) is connected, follow this deterministic loop:
1. **Plan**: Call `washi_plan_ui({ prompt, platform })` (or `washi_inspect_project` on an existing workspace) to pick exact components, subpaths, optional peers, and specialized engine boundaries.
2. **Introspect (Zero Hallucination)**: Call `washi_get_component_api({ name })` to get exact TypeScript AST-extracted Props, types, defaults, and JSX snippets (~10× lighter than reading raw `.tsx`). Use `washi_search_components` to discover components by keyword, category, or prop name.
3. **Tokens & Contrast**: Call `washi_get_tokens({ format })` (`json` / `dtcg` / `css` / `element-plus` / `wxss` / `rn` / `styles`) or `washi_check_contrast({ brandHex, paletteName })` to generate WCAG 2.1 AA verified Light & Dark palettes.
4. **Self-Audit Before Finalizing**: Call `washi_audit_code({ code, platform })` — verifies tokens, AST-backed JSX prop names (`washi-unknown-prop`), Big-Tech subtraction rules (`bigtech-too-many-primary-ctas`, `bigtech-color-chip-spam`, `bigtech-box-in-box`, `bigtech-banned-microcopy`), single-palette discipline (`no-unrequested-palette-switcher`), native desktop anti-wrapper rules (`pc-no-web-card-wrapper`), WCAG a11y, Route B native isolation, RN/Mini App host rules, AND rejects hallucinated `@washi/*` imports against `api-index.json`.

For deep details when MCP is offline, read progressive references:
- Full AST catalog (200+ exports): `references/api-catalog.md`
- Cross-platform & Vue 3 bridge rules: `references/cross-platform.md`
- MCP tools, resources & CLI recipes: `references/mcp-workflow.md`

## 2. Visual System & WCAG 2.1 AA Guardrails

1. **Neutral-Modern Default (Zero Tint, Zero Decorative Slop)**:
   - **Light (Arco × Baidu Cloud)**: canvas `#F2F3F5`, surface `#FFFFFF`, muted `#EBEDF0`, border `#E5E6EB` / strong `#C9CDD4`, text `#1D2129` / secondary `#4E5969` / muted `#606875`, accent `#165DFF` (hover `#0E42D2`), danger `#D92D3E`.
   - **Dark (`[data-theme="dark"]` or `.dark`)**: canvas `#0B0C0E`, surface `#131418`, muted `#1B1D24`, border `rgba(255,255,255,0.14)`, text `#F2F3F5` / muted `#8E95A2`, accent `#2667FF` (soft link `#93B8FF`), danger `#D92D3E`.
   - **Single Default Palette Discipline (No Palette Switcher UI)**: Ship ONLY the single default Neutral-Modern Light/Dark system (`#F2F3F5` / `#FFFFFF` / `#1D2129` / `#165DFF`). NEVER add multi-palette switcher buttons (e.g. `中性默认 / 政务亮蓝 / 和纸暖白`) into app headers or toolbars. Low-level token overrides (`data-palette="washi"` / `data-palette="gov-blue"`) remain strictly internal token-layer hooks for rare explicit brand builds only.
2. **Geometry, Micro-Craft & Motion**:
   - Controls use `4px–6px` radius (`--radius: 0.375rem`), cards/overlays use `8px–10px`, compact desktop mode (`data-density="compact"`) aligns `Button` (`var(--w-h-sm/md/lg)`) flush with `Input`/`Select`.
   - Pure sans-serif stack (`Inter Variable` + `PingFang SC / Noto Sans SC` + `Geist Mono`); forbid `Microsoft YaHei`; enforce `>= 11px` floor and `.w-num` (`tabular-nums`) on all metrics, prices, counts, and timestamps.
   - Motion uses exponential ease-out (`cubic-bezier(0.16, 1, 0.3, 1)`), `active:translate-y-[0.5px]` tactile press, `.w-focus-ring` unified keyboard focus, and honors `prefers-reduced-motion`.
3. **Anti-Slop Rules** *(adapted from `unslop` & `impeccable`)*:
   - Never hardcode hex values or raw Tailwind palette classes (`bg-blue-500`, `text-gray-500`) in `.ts`/`.tsx`.
   - Never use arbitrary spacing (`p-[7px]`), `transition-all`, `hover:scale` card bounce, uppercase tracked eyebrows, greeting headlines (`欢迎回来`, `下午好！`), emoji UI icons, or decorative `<Sparkles>` on non-AI controls.
   - Keep at most 1 solid primary CTA per viewport; avoid filler copy, 3-layer nested cards, decorative badges, and dual radial-gradient hero glows. Follow `interior.dev` micro-interaction craft: zero layout-width jump on loading buttons (invisible label placeholder + centered spinner), `120ms` spinner grace period, and `aria-busy` instead of focus-locking `disabled`. Pair async views with `WashiErrorBoundary` + loading skeleton + retry recovery.

## 3. Cross-Platform & Packaging Rules (Route B)

- **Subpath Hygiene (`@washi/web`)**: Import lightweight controls from `@washi/web/core` (zero `recharts`/`katex`/`mermaid`/`shiki` static overhead), charts from `@washi/web/charts`, AI Agent workflows from `@washi/web/ai` (optional peer `katex` & `mermaid` load lazily on demand).
- **Theme Management**: Wrap Web/PC roots in `<WashiProvider theme="system" locale="zh-CN">`. Use `useWashi()` for reactive light/dark/density/locale and `useIsDarkMode()` for custom dark-reactive canvases. Do not expose palette switchers.
- **Native Desktop (`@washi/pc`) Anti-Web-Wrapper Discipline**: Desktop apps (Tauri / Electron) MUST feel native (Cursor / Zed / TablePlus craft), NEVER like a web app wrapped in a PC window:
  - Use ONE unified `38px` `WindowTitlebar` (`leftSlot` / `centerSlot` / `rightSlot` for sidebar toggles, mode switches, and panel toggles) — never stack 3 web headers.
  - Use flush edge-to-edge `1px` hairline `SplitPane` panes (`p-0`, zero floating `w-soft-panel` / `w-paper` rounded web cards inside IDE or DB panes).
  - Use native desktop chrome metrics: `44px` `ActivityRail` (2px left active bar), `32px` bottom-connected `WorkbenchTabs`, `22px` `StatusBar`, `24–26px` high-density tree/grid rows, right-click `ContextMenu`, and `useGlobalShortcut` (`Mod+B` / `Mod+J` / `Mod+I` / `Mod+Enter`).
- **Route B Native Isolation**: `@washi/core`, `@washi/app` (React Native / Expo), and `@washi/mini-app` (Taro 4 / WeChat WXSS) MUST NEVER import `@washi/web`, `@heroui/react`, `react-dom`, or `@gravity-ui/icons`.
  - In `@washi/app`: always use string `fontWeight` (`"500"`), `shadowRN` (never `boxShadow`), and zero `color` on `<View>`.
  - In `@washi/mini-app`: always pair `flexDirection: "row"` with explicit `display: "flex"` on `<View>` and import `@washi/mini-app/wxss`.
- **Vue 3 / Element Plus (Route A)**: Never rewrite mature Vue 3 apps to React. Import `element-plus/dist/index.css`, `@washi/tokens/theme.css`, and `@washi/tokens/element-plus.css` + optional `@washi/core`.
- **Specialized Engine Boundaries**: Keep **AntV X6/Dagre** (DAG/lineage), **CodeMirror 6/Monaco** (editable SQL/code IDE), and **ECharts** (maps/heavy BI) — theme only their chrome/tokens via `--w-*`.

## 4. Mandatory Verification Gate

1. `pnpm tokens && pnpm registry` (rebuilds CSS/DTCG/WXSS/RN tokens + AST `api-index.json` + `registry.json`)
2. `pnpm check:washi` (0 token drift, Route B isolation, optional-peer purity)
3. `pnpm typecheck && pnpm test && pnpm build` (0 TS errors, 0 `vitest-axe` WCAG violations, clean dist)
