# `@washi/mcp-server`

Zero-dependency stdio MCP Server (v0.4.0) exposing Washi v2.3 live components, three palettes (`optical` / `washi` / `gov-blue`), design tokens (`json` / `css` / `element-plus` / `wxss` / `rn` / `styles`), 54 templates, `DESIGN.md` / `SKILL.md` guardrails, 5 MCP resources, and static code auditing directly to AI coding agents.

## Tools (6)
- `washi_list_modules` — List all 6 multi-platform modules (`tokens`, `core`, `web`, `pc`, `app`, `mini-app`), palettes, registry items, and 54 template count.
- `washi_search_components` — Search components/templates by keyword, platform (`web`, `pc`, `app`, `mini-app`), and domain group (`gov`, `admin`, `saas`, `marketing`, `desktop`, `mobile`, `style`).
- `washi_get_source` — Read live TypeScript/CSS/WXSS source code for any module, registry item, exported symbol, template ID (e.g. `gov-data-hub`, `qdata-studio`), or safe repo path.
- `washi_get_tokens` — Fetch live design tokens in `json`, `css`, `element-plus` (Vue 3 / Element Plus CSS bridge), `wxss` (WeChat/uni-app), `rn` (React Native), or `styles` (`washi.css` with dual palettes & gov surface utilities).
- `washi_get_guidelines` — Read the authoritative `DESIGN.md` + `skills/washi-ui/SKILL.md`.
- `washi_audit_code` — Run Washi token, `unslop`, and Route B zero-DOM isolation checks on a TS/TSX snippet before committing.

## Resources (5)
- `washi://design-spec` (`DESIGN.md`)
- `washi://skill` (`skills/washi-ui/SKILL.md`)
- `washi://llms` (`llms.txt`)
- `washi://tokens/css` (`packages/tokens/dist/theme.css`)
- `washi://tokens/element-plus` (`packages/tokens/dist/element-plus.css`)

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
