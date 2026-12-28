# `@washi/mcp-server`

Zero-dependency stdio MCP Server exposing Washi v2.1 live components, design tokens (`json` / `css` / `wxss` / `rn`), 53 templates, and `DESIGN.md` / `SKILL.md` rules directly to AI coding agents.

## Tools
- `washi_list_modules` — List all 6 multi-platform modules (`tokens`, `core`, `web`, `pc`, `app`, `mini-app`), registry items, and template count.
- `washi_search_components` — Search components/templates by keyword and platform (`web`, `pc`, `app`, `mini-app`).
- `washi_get_source` — Read live TypeScript/CSS/WXSS source code for any module, registry item, or `packages/*` path.
- `washi_get_tokens` — Fetch live design tokens in `json`, `css`, `wxss` (WeChat/uni-app), or `rn` (React Native) format.
- `washi_get_guidelines` — Read the authoritative `DESIGN.md` + `skills/washi-ui/SKILL.md`.

## MCP Client Configuration (Antigravity / Cursor / Claude Code / VS Code)

```json
{
  "mcpServers": {
    "washi-ui": {
      "command": "node",
      "args": ["D:/Coding/washi/packages/mcp-server/src/index.mjs"]
    }
  }
}
```
