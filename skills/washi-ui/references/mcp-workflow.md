# Washi MCP Server v1.0.0 & Registry CLI Workflow

## Connecting `@washi/mcp-server`

```json
{
  "mcpServers": {
    "washi": {
      "command": "node",
      "args": ["packages/mcp-server/src/index.mjs"]
    }
  }
}
```

## 10 Tools

1. `washi_list_modules` — All 6 packages, palettes, and AST symbol counts by category.
2. `washi_search_components({ query, platform?, category?, group? })` — Searches 180+ AST symbols, props, modules, items, and templates.
3. `washi_get_component_api({ name, platform? })` — Exact TypeScript AST props (`name`, `type`, `required`, `defaultValue`, `description`), subpath, optional peers, and minimal JSX snippet.
4. `washi_get_source({ idOrPath, platform? })` — Reads live source for any symbol, module, item, template, or safe relative path.
5. `washi_get_tokens({ format })` — `json` | `dtcg` | `css` | `element-plus` | `wxss` | `rn` | `styles`.
6. `washi_check_contrast({ foreground?, background?, brandHex?, paletteName? })` — WCAG 2.1 AA/AAA verifier + accessible Light/Dark `[data-palette]` CSS generator.
7. `washi_plan_ui({ prompt, platform? })` — Maps feature brief -> exact components, subpaths, engine boundaries, and install commands.
8. `washi_audit_code({ code, platform? })` — Multi-platform audit (`web`/`pc`/`app`/`mini-app`/`core`/`vue`) + anti-hallucination `@washi/*` import checker.
9. `washi_inspect_project({ projectDir? })` — Detects framework, Tailwind, Element Plus, lockfile, and setup steps.
10. `washi_get_guidelines()` — Live `DESIGN.md` + `SKILL.md`.

## 7 Resources & 4 Prompts

- **Resources**: `washi://design-spec`, `washi://skill`, `washi://llms`, `washi://api-index`, `washi://tokens/css`, `washi://tokens/dtcg`, `washi://tokens/element-plus`
- **Prompts**: `build-washi-screen`, `audit-washi-ui`, `create-brand-palette`, `migrate-vue-element-plus`

## Copy-to-Project Registry CLI

```bash
pnpm registry
pnpm washi:add list
pnpm washi:add split-button --to src/washi --alias @/washi
pnpm washi:add mini-app --to src/washi --install
```
