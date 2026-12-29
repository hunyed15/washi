# Washi Cross-Platform & Vue 3 Integration Reference

## Module Matrix

| Package | Runtime | Key Exports | Strict Constraints |
|---|---|---|---|
| `@washi/tokens` | Universal | `.` (TS + `shadowRN`), `./theme.css`, `./element-plus.css`, `./tokens.json`, `./dtcg` (W3C DTCG), `./wxss`, `./rn` | Single source of truth (`src/tokens.ts`); all Light/Dark/Opt-in palettes verified WCAG 2.1 AA >= 4.5:1 |
| `@washi/core` | Universal (Zero DOM) | `parseMarkdownBlocks`, `parseSseChunk`, `sanitizeHref`, `generateQrMatrix` (`uqr`), `getDatePresetRange`, `evaluatePasswordStrength`, `getWashiMessages` (`zh-CN`/`zh-TW`/`en-US`), `fromAiSdkMessage`, `getContrastRatio`, `evaluateContrast`, `generateAccessibleBrandPalette` | Zero DOM, zero React, zero browser globals |
| `@washi/web` | React 19 + Tailwind v4 | `./core` (zero heavy peers: `WashiProvider`, `Button`, `SplitButton`, `FormField`, `CopyButton`, `InlineEdit`, `FacetedFilter`, `CommandDialog`, `ListFilterBar`, `DataTable`, `TreeView`, `Pagination`, `ContextMenu`, `FloatingPortal`, `WashiErrorBoundary`, `SkeletonCard`/`Table`), `./charts` (`KpiCard`, `Area/Bar/Line/ComboChartCard`, `DonutChartCard`, `BarList`, `Tracker`, `CategoryBar`), `./ai` (`useWashiChat`, `StreamingMarkdown`, `ComposerPanel`, `ApprovalCard`, `GenerativeUIRenderer`, `createGenerativeRegistry`, `ToolCallCard`, `ReasoningPanel`, `TokenQuotaMeter`) | `katex`, `mermaid`, `recharts`, `shiki` are optional peer deps; `katex` & `mermaid` load dynamically |
| `@washi/pc` | Tauri / Electron | Re-exports `@washi/web/core` + `WindowTitlebar` (`data-tauri-drag-region` + Electron `WebkitAppRegion`), `ActivityRail`, `WorkbenchTabs` (W3C APG deletable tabs), `SplitPane` (horizontal/vertical pointer-capture), `StatusBar`, `ShortcutBadge`, `useGlobalShortcut` (`Mod+K`) + `./styles.css` | Supports both macOS (`metaKey`) and Windows/Linux (`ctrlKey`); zero chart/AI peer bloat (import charts/AI explicitly from `@washi/web/charts` or `@washi/web/ai`) |
| `@washi/app` | React Native / Expo | `WashiAppProvider` (inject `{ View, Text, Pressable, ScrollView, TextInput }`), `MobileShell`, `MobileButton`, `MobileInput`, `MobileCard`, `MobileBadge`, `MobileListGroup`, `SwipeCell`, `PullToRefresh`, `ResultView`, `BottomTabBar`, `ActionSheet` | Zero DOM; string `fontWeight`; `shadowRN` only; no `color` on `<View>` |
| `@washi/mini-app` | Taro 4 / WeChat / uni-app | `WashiMiniProvider` (inject `@tarojs/components`), `CapsuleNavbar`, `NoticeBar`, `GridMenu`, `MiniButton`, `MiniCellGroup`, `MiniPopup`, `PickupCodeCard`, `SkuActionBar`, `CascaderPicker`, `MiniTabBar` + `./wxss` | Zero DOM; explicit `display: "flex"` on every row `<View>`; `<button>::after` border reset |

## Vue 3 + Element Plus Route A Bridge

```ts
import "element-plus/dist/index.css";
import "@washi/tokens/theme.css";
import "@washi/tokens/element-plus.css";
import { getDatePresetRange, evaluatePasswordStrength } from "@washi/core";
```

Toggle themes on `<html>`:
- Default Neutral-Modern: no `data-palette` attribute
- Bright Gov-Blue: `data-palette="gov-blue"`
- Warm Paper: `data-palette="washi"`
- Dark mode: `data-theme="dark"` or `.dark`
- Dense enterprise tables/controls: `data-density="compact"`
