---
name: washi-ui
description: Enforce Washi v2.1 design language, WCAG 2.1 AA Whisper Ring tokens, Route B true multi-platform isolation (Web, Tauri PC, RN App, Taro/WXSS Mini App), subpath exports, Registry CLI, and Washi MCP Server.
---

# Washi UI Skill (v2.1)

Whenever you create or modify UI in a project using Washi, follow `DESIGN.md` and `packages/tokens/src/tokens.ts`. If the Washi MCP Server (`pnpm mcp`) is connected, prefer calling `washi_search_components`, `washi_get_source`, and `washi_get_tokens` to read live APIs instead of guessing.

## 1. Visual, Unslop & Engineering Rules

1. **Balanced Enterprise + Whisper Ring Craft**: Canvas `#F6F6F8` (light) / `#0B0C11` (dark); surfaces `#FFFFFF` / `#11131A` with `5.2%` hairline ring shadow (`--w-shadow-paper`). For Party-Gov / Gov-Cloud surfaces, use `.w-gov-red-*`, `.w-gov-sky-*`, and `.w-gov-blue-*` (never pitch-black bars).
2. **WCAG 2.1 AA Contrast Verified**: `fgMuted` (`#5D6270` light / `#8B92A6` dark) and `accent` (`#2450FF` light / `#3B63F6` dark) maintain `≥ 4.5:1` contrast.
3. **Balanced Geometry & Nested Radius**: Controls use `8px` corners (`--radius: 0.5rem`), cards/overlays use `14px`. Use `cn()` (`clsx` + `tailwind-merge`) so consumer overrides merge deterministically.
4. **Optical Icons (`@gravity-ui/icons`)** on Web/PC only. Never introduce `lucide-react`, never use emoji as UI icons, and avoid generic `<Sparkles>` decoration on non-AI controls. Never import DOM icon packs inside `@washi/core`, `@washi/app`, or `@washi/mini-app`.
5. **CJK-First Typography (`Inter Variable` + `Noto Sans SC Variable` + `Geist Mono`)**: Never fall back to `Microsoft YaHei`. Headings use `600` weight with `text-wrap: balance`; body uses `line-break: strict` and `0` letter-spacing (never negative tracking on `≤14px` text, never italic on CJK). Apply `.w-num` (`tabular-nums`) to numbers, metrics, and timestamps.
6. **Anti-Slop Guardrails** *(adapted from `unslop` by Damir Sokolovsky `@heydamir`, CC BY 4.0)*:
   - Never add uppercase tracked eyebrow kickers (`DESIGN PHILOSOPHY`, `NAVIGATION`) or floating pill badges above headings.
   - Never use greeting headlines (`欢迎回来`, `下午好！`) or exclamation marks in operational dashboards.
   - Never use `transition-all`, `hover:scale` on cards, or looping glow/pulse animations on non-live elements. Always name explicit CSS transition properties.
   - Heroes allow at most 1 primary + 1 secondary CTA button; let content structure dictate layout rather than uniform 3-card or numbered `01/02/03` templates.
7. **Semantic Tokens Only & Route B Isolation**: Zero hex literals or raw Tailwind palette classes in `.ts`/`.tsx`. `@washi/core`, `@washi/app`, and `@washi/mini-app` MUST NEVER import `@washi/web`, `@heroui/react`, or `react-dom`.

## 2. True Multi-Platform Module Matrix (Route B)

| Module | Target Runtime | Subpaths / Key Exports |
|---|---|---|
| `@washi/tokens` | All | `.` (TS), `./theme.css` (Web), `./tokens.json`, `./wxss` (WeChat/uni-app), `./rn` (React Native) |
| `@washi/core` | All (Zero DOM) | `parseMarkdownBlocks`, `parseSseChunk`, `sanitizeHref`, `generateQrMatrix` (`uqr`), `getDatePresetRange`, `evaluatePasswordStrength`, `getWashiMessages` (`zh-CN`/`zh-TW`/`en-US`), `fromAiSdkMessage` |
| `@washi/web` | Browser / Next.js RSC | `.` (all), `./core` (`ContextMenu`, `FloatingPortal`, TanStack `DataTable` w/ virtualized + columnToggle + renderSubRow, `@dnd-kit` `KanbanBoard`, `shiki/core` `CodeBlock`), `./charts` (`AreaChartCard`/`BarChartCard`/`LineChartCard`/`ComboChartCard`/`BarList`/`DonutChartCard`/`Tracker`/`CategoryBar`), `./ai` (`useWashiChat`, KaTeX + Mermaid `StreamingMarkdown`, `ComposerPanel`, `ApprovalCard`), `./styles.css`; includes `WashiProvider`, `"use client"`, `ref` forwarding |
| `@washi/pc` | Tauri / Electron | Re-exports `@washi/web` (incl. `ContextMenu`) + `WindowTitlebar` (`data-tauri-drag-region`), `ActivityRail`, `WorkbenchTabs`, `SplitPane` (pointer-drag), `StatusBar`, `ShortcutBadge` |
| `@washi/app` | React Native / Expo / Web preview | `WashiAppProvider` (inject `{ View, Text, Pressable, ScrollView }` from `react-native`) + `MobileShell`, `MobileListGroup`, `SwipeCell`, `PullToRefresh`, `ResultView`, `BottomTabBar`, `ActionSheet` |
| `@washi/mini-app` | Taro 4 / WeChat WXSS / uni-app | `WashiMiniProvider` (inject `{ View, Text, Button, ScrollView }` from `@tarojs/components`) + `CapsuleNavbar`, `NoticeBar`, `GridMenu`, `PickupCodeCard`, `SkuActionBar`, `CascaderPicker`, `MiniTabBar` + `./wxss` |

## 3. Distribution & AI Agent Workflow

- **Copy-to-project Registry CLI** (auto-resolves dependencies & rewrites `@washi/*` imports):
  ```bash
  pnpm registry
  pnpm washi:add <module|item|template-id> --to <target-dir> [--alias @/components/washi]
  ```
- **Live MCP Server**: `pnpm mcp` (`packages/mcp-server/src/index.mjs`).

## 4. Mandatory Verification

1. `pnpm tokens && pnpm registry`
2. `pnpm check:washi` (0 drift issues + Route B isolation check)
3. `pnpm test && pnpm typecheck && pnpm build`
4. Verify light mode, dark mode, and `390px` mobile width with `0px` horizontal overflow.
