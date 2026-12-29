# `@washi/mcp-server` (v1.0.0)

Zero-dependency, relocatable stdio MCP Server powered by TypeScript Compiler AST API introspection (190+ public symbols across all 6 Washi packages), WCAG 2.1 contrast & accessible palette generation, multi-platform UI planning, anti-hallucination code auditing, project inspection, 7 MCP resources, and 4 guided MCP prompts.

## Tools (10)
- `washi_list_modules` — List all 6 modules (`tokens`, `core`, `web`, `pc`, `app`, `mini-app`), default Neutral-Modern + opt-in `washi`/`gov-blue` palettes, and live AST symbol counts by package & category.
- `washi_search_components` — Search 190+ AST-indexed components, hooks, utilities, prop names, modules, items, and templates by keyword, platform, category, or domain group.
- `washi_get_component_api` — Return exact TypeScript AST-extracted Props schema (including inherited `extends` props), defaults, subpath import, optional peers, and minimal JSX usage snippet.
- `washi_get_source` — Read live source code for any exported symbol, module, registry item, template ID, or existing safe relative path.
- `washi_get_tokens` — Fetch live design tokens in `json`, `dtcg` (W3C Design Tokens JSON), `css`, `element-plus` (Vue 3 / Element Plus CSS bridge), `wxss`, `rn`, or `styles` (`washi.css`).
- `washi_check_contrast` — Evaluate WCAG 2.1 contrast ratios (with nearest AA-compliant suggestion) or generate a complete Light & Dark `[data-palette]` CSS override from any `brandHex`.
- `washi_plan_ui` — Map natural-language feature requirements + target platform (`web`, `pc`, `app`, `mini-app`, `vue-element-plus`) to exact components, subpaths, specialized engine boundaries, and setup commands.
- `washi_audit_code` — Deep multi-platform static audit (`web`, `pc`, `app`, `mini-app`, `core`, `vue`): token drift, `unslop`, WCAG a11y, Route B isolation, RN StyleSheet / Mini App Flex hygiene, and multi-line `@washi/*` anti-hallucination import verification.
- `washi_inspect_project` — Inspect a target workspace (`package.json` & lockfiles) to detect framework, Tailwind, Element Plus, and emit Route A/B setup steps.
- `washi_get_guidelines` — Read the authoritative `DESIGN.md` v3.0 + `skills/washi-ui/SKILL.md` v3.0.

## Resources (7)
- `washi://design-spec` · `washi://skill` · `washi://llms` · `washi://api-index` · `washi://tokens/css` · `washi://tokens/dtcg` · `washi://tokens/element-plus`

## Prompts (4)
- `build-washi-screen` · `audit-washi-ui` · `create-brand-palette` · `migrate-vue-element-plus`

## MCP Client Configuration (Antigravity / Cursor / Claude Code / VS Code)

```json
{
  "mcpServers": {
    "washi-ui": {
      "command": "node",
      "args": ["<path-to-washi>/packages/mcp-server/src/index.mjs"]
    }
  }
}
```
