---
name: washi-ui
description: Authoritative Washi UI v3.0 design system skill: Neutral-Modern default tokens (#F2F3F5 / #FFFFFF / #1D2129 / #165DFF / border #E5E6EB) + opt-in washi & gov-blue palettes, WCAG 2.1 AA contrast, W3C DTCG export, 180+ AST-indexed components across Web/PC/RN App/Mini App + Vue 3 Element Plus bridge, anti-slop guardrails, and @washi/mcp-server v1.0.0 protocol workflow.
---

# Washi UI Skill (v3.0)

Build crisp, modern, zero-AI-slop, cross-platform interfaces with **Washi UI**.

## 1. MCP-First Protocol (Never Guess Props or Imports)

When `@washi/mcp-server` (`pnpm mcp`, v1.0.0) is connected, follow this deterministic loop:
1. **Plan**: Call `washi_plan_ui({ prompt, platform })` (or `washi_inspect_project` on an existing workspace) to pick exact components, subpaths, optional peers, and specialized engine boundaries.
2. **Introspect (Zero Hallucination)**: Call `washi_get_component_api({ name })` to get exact TypeScript AST-extracted Props, types, defaults, and JSX snippets (~10× lighter than reading raw `.tsx`). Use `washi_search_components` to discover components by keyword, category, or prop name.
3. **Tokens & Contrast**: Call `washi_get_tokens({ format })` (`json` / `dtcg` / `css` / `element-plus` / `wxss` / `rn` / `styles`) or `washi_check_contrast({ brandHex, paletteName })` to generate WCAG 2.1 AA verified Light & Dark palettes.
4. **Self-Audit Before Finalizing**: Call `washi_audit_code({ code, platform })` — verifies tokens, anti-slop rules, WCAG a11y, Route B native isolation, RN/Mini App host rules, AND rejects hallucinated `@washi/*` imports against `api-index.json`.

For deep details when MCP is offline, read progressive references:
- Full AST catalog (180+ exports): `references/api-catalog.md`
- Cross-platform & Vue 3 bridge rules: `references/cross-platform.md`
- MCP tools, resources & CLI recipes: `references/mcp-workflow.md`

## 2. Visual System & WCAG 2.1 AA Guardrails

1. **Neutral-Modern Default (Zero Tint, Zero Decorative Slop)**:
   - **Light (Arco × Baidu Cloud)**: canvas `#F2F3F5`, surface `#FFFFFF`, muted `#EBEDF0`, border `#E5E6EB` / strong `#C9CDD4`, text `#1D2129` / secondary `#4E5969` / muted `#606875`, accent `#165DFF` (hover `#0E42D2`), danger `#D92D3E`.
   - **Dark (`[data-theme="dark"]` or `.dark`)**: canvas `#0B0C0E`, surface `#131418`, muted `#1B1D24`, border `rgba(255,255,255,0.14)`, text `#F2F3F5` / muted `#8E95A2`, accent `#2667FF` (soft link `#93B8FF`), danger `#D92D3E`.
   - **Opt-In Palettes Only**: Apply `data-palette="washi"` (warm paper `#F5F2EB` / indigo `#1F4E9E`, dark AA `#3564B8` / `#C9362C`) or `data-palette="gov-blue"` (Chinese gov blue `#1468E0`, dark AA `#1A6CE8`) ONLY when explicitly requested. Never default to cream backgrounds or serif titles.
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
- **Theme Management**: Wrap Web/PC roots in `<WashiProvider theme="system" palette="default" locale="zh-CN">`. Use `useWashi()` for reactive theme/palette/density/locale and `useIsDarkMode()` for custom dark-reactive canvases.
- **Route B Native Isolation**: `@washi/core`, `@washi/app` (React Native / Expo), and `@washi/mini-app` (Taro 4 / WeChat WXSS) MUST NEVER import `@washi/web`, `@heroui/react`, `react-dom`, or `@gravity-ui/icons`.
  - In `@washi/app`: always use string `fontWeight` (`"500"`), `shadowRN` (never `boxShadow`), and zero `color` on `<View>`.
  - In `@washi/mini-app`: always pair `flexDirection: "row"` with explicit `display: "flex"` on `<View>` and import `@washi/mini-app/wxss`.
- **Vue 3 / Element Plus (Route A)**: Never rewrite mature Vue 3 apps to React. Import `element-plus/dist/index.css`, `@washi/tokens/theme.css`, and `@washi/tokens/element-plus.css` + optional `@washi/core`.
- **Specialized Engine Boundaries**: Keep **AntV X6/Dagre** (DAG/lineage), **CodeMirror 6/Monaco** (editable SQL/code IDE), and **ECharts** (maps/heavy BI) — theme only their chrome/tokens via `--w-*`.

## 4. Mandatory Verification Gate

1. `pnpm tokens && pnpm registry` (rebuilds CSS/DTCG/WXSS/RN tokens + AST `api-index.json` + `registry.json`)
2. `pnpm check:washi` (0 token drift, Route B isolation, optional-peer purity)
3. `pnpm typecheck && pnpm test && pnpm build` (0 TS errors, 0 `vitest-axe` WCAG violations, clean dist)
