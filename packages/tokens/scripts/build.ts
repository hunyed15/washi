// Generates dist/theme.css, dist/element-plus.css, dist/tokens.json, dist/tokens.dtcg.json, dist/tokens.wxss, and dist/tokens.rn.ts from src/tokens.ts.
// Run: pnpm tokens  (node --experimental-strip-types)
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { tokens } from "../src/tokens.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "dist");
mkdirSync(out, { recursive: true });

const kebab = (s: string) =>
  s
    .replace(/([a-z])(\d)/g, "$1-$2")
    .replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
const { color, optInPalettes, chart, iris, radius, font, shadow, motion, size } = tokens;

function varsFromRecord(rec: Record<string, string>) {
  return Object.entries(rec)
    .map(([k, v]) => `    --w-${kebab(k)}: ${v};`)
    .join("\n");
}

function themeBlock(mode: "light" | "dark") {
  const c = color[mode];
  const lines: string[] = [];
  for (const [k, v] of Object.entries(c)) lines.push(`--w-${kebab(k)}: ${v};`);
  chart[mode].forEach((v, i) => lines.push(`--w-chart-${i + 1}: ${v};`));
  for (const [k, v] of Object.entries(shadow[mode])) lines.push(`--w-shadow-${k}: ${v};`);

  // HeroUI v3 native variable bridge (dynamically bound to --w-* so ALL palettes & dark modes stay 100% synced)
  const hero: Record<string, string> = {
    background: "var(--w-canvas)",
    foreground: "var(--w-fg)",
    surface: "var(--w-surface)",
    "surface-foreground": "var(--w-fg)",
    "surface-secondary": "var(--w-surface-muted)",
    "surface-tertiary": "var(--w-surface-hover)",
    overlay: "var(--w-overlay)",
    "overlay-foreground": "var(--w-fg)",
    muted: "var(--w-fg-muted)",
    default: "var(--w-surface-muted)",
    "default-hover": "var(--w-surface-hover)",
    "default-foreground": "var(--w-fg)",
    accent: "var(--w-accent)",
    "accent-hover": "var(--w-accent-hover)",
    "accent-foreground": "var(--w-accent-fg)",
    "accent-soft": "var(--w-accent-soft)",
    "accent-soft-foreground": "var(--w-accent-soft-fg)",
    success: "var(--w-success)",
    "success-foreground": "#042F1E",
    "success-soft": "var(--w-success-soft)",
    "success-soft-foreground": "var(--w-success-fg)",
    warning: "var(--w-warning)",
    "warning-foreground": "#18181B",
    "warning-soft": "var(--w-warning-soft)",
    "warning-soft-foreground": "var(--w-warning-fg)",
    danger: "var(--w-danger)",
    "danger-foreground": "#FFFFFF",
    "danger-soft": "var(--w-danger-soft)",
    "danger-soft-foreground": "var(--w-danger-fg)",
    border: "var(--w-border)",
    separator: "var(--w-separator)",
    focus: "var(--w-focus)",
    link: "var(--w-accent-soft-fg)",
    fill:
      mode === "light"
        ? "color-mix(in oklab, var(--w-fg) 4.5%, transparent)"
        : "color-mix(in oklab, var(--w-fg) 8.5%, transparent)",
    "fill-hover":
      mode === "light"
        ? "color-mix(in oklab, var(--w-fg) 7.5%, transparent)"
        : "color-mix(in oklab, var(--w-fg) 12%, transparent)",
    "field-background": mode === "light" ? "var(--w-surface)" : "var(--w-surface-muted)",
    "field-foreground": "var(--w-fg)",
    "field-placeholder": "var(--w-fg-muted)",
    "field-border": "var(--w-border-strong)",
    "field-border-width": "1px",
    segment: mode === "light" ? "var(--w-surface)" : "var(--w-surface-hover)",
    "segment-foreground": "var(--w-fg)",
    scrollbar: "var(--w-border-strong)",
    backdrop: "var(--w-scrim)",
    "surface-shadow": "var(--w-shadow-paper)",
    "overlay-shadow": "var(--w-shadow-overlay)",
    "field-shadow": "var(--w-shadow-field)",
  };
  for (const [k, v] of Object.entries(hero)) lines.push(`--${k}: ${v};`);
  return lines.map((l) => "  " + l).join("\n");
}

function wxssThemeVars(mode: "light" | "dark") {
  const c = color[mode];
  const lines: string[] = [];
  for (const [k, v] of Object.entries(c)) lines.push(`  --w-${kebab(k)}: ${v};`);
  for (const [k, v] of Object.entries(shadow[mode])) lines.push(`  --w-shadow-${k}: ${v};`);
  lines.push(
    `  --w-fill: ${mode === "light" ? "rgba(13, 14, 18, 0.045)" : "rgba(243, 244, 246, 0.085)"};`,
    `  --w-fill-hover: ${mode === "light" ? "rgba(13, 14, 18, 0.075)" : "rgba(243, 244, 246, 0.12)"};`
  );
  for (const [k, v] of Object.entries(radius)) lines.push(`  --w-radius-${k}: ${v}px;`);
  return lines.join("\n");
}

const statics: string[] = [];
for (const [k, v] of Object.entries(radius)) statics.push(`--w-radius-${k}: ${v}px;`);
statics.push(`--w-font-sans: ${font.sans};`, `--w-font-mono: ${font.mono};`);
for (const [k, [fs, lh, ls, fw]] of Object.entries(font.scale)) {
  statics.push(
    `--w-text-${k}: ${fs}px;`,
    `--w-text-${k}-lh: ${lh}px;`,
    `--w-text-${k}-ls: ${ls}em;`,
    `--w-text-${k}-fw: ${fw};`
  );
}
for (const [k, v] of Object.entries(motion.duration)) statics.push(`--w-dur-${k}: ${v}ms;`);
statics.push(`--w-ease-out: ${motion.ease.out};`, `--w-ease-in-out: ${motion.ease.inOut};`);
statics.push(`--w-iris: linear-gradient(${iris.angle}deg, ${iris.stops.join(", ")});`);
statics.push(`--w-iris-conic: conic-gradient(from 0deg, ${[...iris.stops, iris.stops[0]].join(", ")});`);
for (const [k, v] of Object.entries(size.comfortable)) statics.push(`--w-h-${k}: ${v}px;`);
statics.push(
  `--w-sidebar: ${size.sidebar}px;`,
  `--w-inspector: ${size.inspector}px;`,
  `--w-reading: ${size.readingWidth}px;`,
  `--w-touch-min: ${size.touchMin}px;`
);
statics.push(`--radius: 0.5rem;`, `--field-radius: 0.5rem;`, `--field-border-width: 1px;`);

const compact = Object.entries(size.compact)
  .map(([k, v]) => `  --w-h-${k}: ${v}px;`)
  .join("\n");

const css = `/* AUTO-GENERATED by @washi/tokens — do not edit. Source: packages/tokens/src/tokens.ts */
@layer base {
  :root,
  :host {
${statics.map((l) => "    " + l).join("\n")}
  }

  :root,
  [data-theme="light"],
  .light {
    color-scheme: light;
${themeBlock("light").split("\n").map((l) => "  " + l).join("\n")}
  }

  [data-theme="dark"],
  .dark {
    color-scheme: dark;
${themeBlock("dark").split("\n").map((l) => "  " + l).join("\n")}
  }

  [data-density="compact"] {
${compact.split("\n").map((l) => "  " + l).join("\n")}
  }

  /* Official Warm Handmade Paper Palette ([data-palette="washi"]) — single-sourced from optInPalettes.washi */
  [data-palette="washi"] {
${varsFromRecord(optInPalettes.washi.light)}
    --success-foreground: #FFFFFF;
  }

  [data-theme="dark"][data-palette="washi"],
  .dark[data-palette="washi"],
  [data-theme="dark"] [data-palette="washi"],
  .dark [data-palette="washi"] {
${varsFromRecord(optInPalettes.washi.dark)}
    --success-foreground: #042F1E;
  }

  /* Bright Gov-Blue Accent Preset ([data-palette="gov-blue"]) — WCAG 2.1 AA >= 4.5:1 */
  [data-palette="gov-blue"] {
${varsFromRecord(optInPalettes["gov-blue"].light)}
  }

  [data-theme="dark"][data-palette="gov-blue"],
  .dark[data-palette="gov-blue"],
  [data-theme="dark"] [data-palette="gov-blue"],
  .dark [data-palette="gov-blue"] {
${varsFromRecord(optInPalettes["gov-blue"].dark)}
  }
}
`;

// Official Vue 3 / Element Plus Washi Design Bridge (zero JS, zero Tailwind dependency)
// Usage in Vue 3:
//   import "element-plus/dist/index.css";
//   import "@washi/tokens/theme.css";
//   import "@washi/tokens/element-plus.css";
const elementPlusCss = `/* AUTO-GENERATED by @washi/tokens — Official Element Plus (Vue 3) Washi Design Bridge
 * Supports light / dark ([data-theme="dark"] or .dark),
 * neutral-modern (default) / washi ([data-palette="washi"]) / gov-blue ([data-palette="gov-blue"]),
 * and compact density ([data-density="compact"]). Zero JS & zero Tailwind required. */

:root,
[data-theme="light"],
[data-theme="dark"],
.dark,
[data-palette="washi"],
[data-palette="gov-blue"] {
  /* Core brand & semantic colors mapped to Washi tokens */
  --el-color-primary: var(--w-accent);
  --el-color-primary-light-3: color-mix(in srgb, var(--w-accent) 72%, var(--w-surface));
  --el-color-primary-light-5: color-mix(in srgb, var(--w-accent) 52%, var(--w-surface));
  --el-color-primary-light-7: color-mix(in srgb, var(--w-accent) 32%, var(--w-surface));
  --el-color-primary-light-8: color-mix(in srgb, var(--w-accent) 20%, var(--w-surface));
  --el-color-primary-light-9: var(--w-accent-soft);
  --el-color-primary-dark-2: var(--w-accent-hover);

  --el-color-success: var(--w-success);
  --el-color-success-light-3: color-mix(in srgb, var(--w-success) 72%, var(--w-surface));
  --el-color-success-light-5: color-mix(in srgb, var(--w-success) 50%, var(--w-surface));
  --el-color-success-light-7: color-mix(in srgb, var(--w-success) 30%, var(--w-surface));
  --el-color-success-light-8: color-mix(in srgb, var(--w-success) 18%, var(--w-surface));
  --el-color-success-light-9: var(--w-success-soft);
  --el-color-success-dark-2: var(--w-success-fg);

  --el-color-warning: var(--w-warning);
  --el-color-warning-light-3: color-mix(in srgb, var(--w-warning) 72%, var(--w-surface));
  --el-color-warning-light-5: color-mix(in srgb, var(--w-warning) 50%, var(--w-surface));
  --el-color-warning-light-7: color-mix(in srgb, var(--w-warning) 30%, var(--w-surface));
  --el-color-warning-light-8: color-mix(in srgb, var(--w-warning) 18%, var(--w-surface));
  --el-color-warning-light-9: var(--w-warning-soft);
  --el-color-warning-dark-2: var(--w-warning-fg);

  --el-color-danger: var(--w-danger);
  --el-color-danger-light-3: color-mix(in srgb, var(--w-danger) 72%, var(--w-surface));
  --el-color-danger-light-5: color-mix(in srgb, var(--w-danger) 50%, var(--w-surface));
  --el-color-danger-light-7: color-mix(in srgb, var(--w-danger) 30%, var(--w-surface));
  --el-color-danger-light-8: color-mix(in srgb, var(--w-danger) 18%, var(--w-surface));
  --el-color-danger-light-9: var(--w-danger-soft);
  --el-color-danger-dark-2: var(--w-danger-fg);

  --el-color-info: var(--w-fg-muted);
  --el-color-info-light-9: var(--w-surface-muted);

  /* Surfaces, text & borders */
  --el-bg-color: var(--w-surface);
  --el-bg-color-page: var(--w-canvas);
  --el-bg-color-overlay: var(--w-overlay);
  --el-text-color-primary: var(--w-fg);
  --el-text-color-regular: var(--w-fg-secondary);
  --el-text-color-secondary: var(--w-fg-muted);
  --el-text-color-placeholder: var(--w-fg-muted);
  --el-border-color: var(--w-border-strong);
  --el-border-color-light: var(--w-border);
  --el-border-color-lighter: var(--w-separator);
  --el-border-color-extra-light: var(--w-separator);
  --el-fill-color: var(--w-surface-muted);
  --el-fill-color-light: color-mix(in srgb, var(--w-surface-muted) 68%, var(--w-surface));
  --el-fill-color-lighter: color-mix(in srgb, var(--w-surface-muted) 42%, var(--w-surface));
  --el-fill-color-blank: var(--w-surface);
  --el-mask-color: var(--w-scrim);

  /* Geometry, typography & elevation */
  --el-font-family: var(--w-font-sans);
  --el-font-size-base: 14px;
  --el-border-radius-base: var(--w-radius-sm, 8px);
  --el-border-radius-small: 6px;
  --el-box-shadow-light: var(--w-shadow-paper);
  --el-box-shadow: var(--w-shadow-raised);
  --el-box-shadow-dark: var(--w-shadow-overlay);
  --el-component-size: var(--w-h-md, 36px);
  --el-component-size-small: var(--w-h-sm, 32px);
}

[data-density="compact"] {
  --el-component-size: var(--w-h-md, 32px);
  --el-component-size-small: var(--w-h-sm, 28px);
}

body {
  background-color: var(--w-canvas);
  color: var(--w-fg);
  font-family: var(--w-font-sans);
  line-break: strict;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

/* Tabular figures & Washi surface helpers for Vue 3 projects */
.w-num {
  font-variant-numeric: tabular-nums;
}

.w-paper {
  background-color: var(--w-surface);
  box-shadow: var(--w-shadow-paper);
  border-radius: var(--w-radius-xl, 14px);
}

.w-optical-tray {
  border-radius: 16px;
  padding: 5px;
  background-color: color-mix(in srgb, var(--w-surface) 92%, var(--w-canvas));
  box-shadow:
    0 0 0 1px var(--w-border),
    inset 0 1px 0 rgba(255, 255, 255, 0.8),
    0 6px 20px -10px rgba(14, 21, 37, 0.09);
}

.w-optical-tray-inner {
  border-radius: 12px;
  background-color: var(--w-canvas);
  box-shadow: inset 0 1px 1.5px rgba(14, 21, 37, 0.03);
}

[data-theme="dark"] .w-optical-tray,
.dark .w-optical-tray {
  background-color: color-mix(in srgb, var(--w-surface) 88%, var(--w-canvas));
  box-shadow:
    0 0 0 1px var(--w-border),
    inset 0 1px 0 rgba(255, 255, 255, 0.06),
    0 8px 24px -10px rgba(0, 0, 0, 0.5);
}

/* Washi Government & DataOps Surface Primitives */
.w-gov-blue-header {
  background: linear-gradient(90deg, #1352c4 0%, #1677ff 58%, #268eff 100%);
  color: #ffffff;
}

.w-gov-sky-sidebar {
  background: linear-gradient(180deg, #f3f8ff 0%, #eaf3ff 100%);
  border-right: 1px solid rgba(22, 119, 255, 0.12);
}

.w-gov-blue-sidebar {
  background: linear-gradient(180deg, #0e3882 0%, #154ba8 52%, #0d3275 100%);
  color: #eef5ff;
}

.w-qdata-sidebar {
  background: linear-gradient(180deg, #0b1d3a 0%, #0f264a 60%, #0a1933 100%);
  color: #e6eefc;
}

.w-gov-table-head {
  background-color: #edf4ff;
}

.w-gov-kpi-blue {
  background: radial-gradient(circle at 100% 100%, rgba(22, 119, 255, 0.12) 0%, var(--w-surface) 58%);
  box-shadow: var(--w-shadow-paper);
}

.w-gov-kpi-green {
  background: radial-gradient(circle at 100% 100%, rgba(16, 185, 129, 0.12) 0%, var(--w-surface) 58%);
  box-shadow: var(--w-shadow-paper);
}

.w-gov-kpi-amber {
  background: radial-gradient(circle at 100% 100%, rgba(236, 122, 46, 0.13) 0%, var(--w-surface) 58%);
  box-shadow: var(--w-shadow-paper);
}

.w-gov-kpi-red {
  background: radial-gradient(circle at 100% 100%, rgba(229, 72, 88, 0.12) 0%, var(--w-surface) 58%);
  box-shadow: var(--w-shadow-paper);
}

.w-qdata-notice {
  background: linear-gradient(90deg, #fff9ec 0%, #fffdf7 100%);
  border: 1px solid #f5dca4;
}

[data-theme="dark"] .w-gov-blue-header,
.dark .w-gov-blue-header {
  background: linear-gradient(90deg, #0f367a 0%, #154ba8 58%, #1a5bc7 100%);
}

[data-theme="dark"] .w-gov-sky-sidebar,
.dark .w-gov-sky-sidebar {
  background: linear-gradient(180deg, #101a2c 0%, #0e1726 100%);
  border-right-color: rgba(93, 155, 255, 0.14);
}

[data-theme="dark"] .w-gov-table-head,
.dark .w-gov-table-head {
  background-color: rgba(59, 99, 246, 0.14);
}

[data-theme="dark"] .w-qdata-notice,
.dark .w-qdata-notice {
  background: rgba(245, 147, 66, 0.12);
  border-color: rgba(245, 147, 66, 0.28);
}

/* ==========================================================================
 * Element Plus Component Refinements (Whisper-Tactile + Whisper-Ring Craft)
 * ======================================================================== */

/* Cards: whisper-ring paper elevation, 14px corners, no harsh wireframes */
.el-card {
  --el-card-border-radius: var(--w-radius-xl, 14px);
  --el-card-bg-color: var(--w-surface);
  --el-card-border-color: transparent;
  border: none;
  box-shadow: var(--w-shadow-paper);
}

.el-card__header {
  border-bottom: 1px solid var(--w-separator);
  font-weight: 600;
  color: var(--w-fg);
}

/* Buttons: 8px geometry + Whisper-Tactile 1px top catchlight (exponential ease-out) */
.el-button {
  border-radius: var(--w-radius-sm, 8px);
  font-weight: 500;
  transition:
    background-color 150ms cubic-bezier(0.16, 1, 0.3, 1),
    border-color 150ms cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 150ms cubic-bezier(0.16, 1, 0.3, 1),
    color 150ms cubic-bezier(0.16, 1, 0.3, 1),
    transform 100ms cubic-bezier(0.16, 1, 0.3, 1);
}

.el-button:active:not(.is-disabled) {
  transform: translateY(0.5px);
}

.el-button--primary:not(.is-plain):not(.is-text):not(.is-link) {
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.16),
    0 1px 2px rgba(14, 21, 37, 0.14);
}

.el-button--primary:not(.is-plain):not(.is-text):not(.is-link):hover {
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.18),
    0 2px 5px -1px rgba(14, 21, 37, 0.16);
}

.el-button--default:not(.is-text):not(.is-link) {
  background-color: var(--w-surface);
  border-color: var(--w-border-strong);
  color: var(--w-fg);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.65),
    0 1px 1.5px rgba(14, 21, 37, 0.035);
}

.el-button--default:not(.is-text):not(.is-link):hover {
  background-color: var(--w-surface-muted);
  border-color: var(--w-border-strong);
  color: var(--w-fg);
}

[data-theme="dark"] .el-button--default:not(.is-text):not(.is-link),
.dark .el-button--default:not(.is-text):not(.is-link) {
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.05),
    0 1px 2px rgba(0, 0, 0, 0.25);
}

/* Inputs, Selects & Textareas: 8px crisp field surface + soft focus halo */
.el-input__wrapper,
.el-select__wrapper,
.el-textarea__inner {
  border-radius: var(--w-radius-sm, 8px);
  background-color: var(--w-surface);
  box-shadow: var(--w-shadow-field);
  transition: box-shadow 150ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms ease;
}

.el-input__wrapper.is-focus,
.el-select__wrapper.is-focused,
.el-textarea__inner:focus {
  box-shadow:
    0 0 0 1.5px var(--w-focus),
    0 0 0 3.5px var(--w-accent-soft);
}

/* Data Tables: clean horizontal separators, tinted header tray, tabular numbers */
.el-table {
  --el-table-bg-color: var(--w-surface);
  --el-table-tr-bg-color: var(--w-surface);
  --el-table-header-bg-color: var(--w-surface-muted);
  --el-table-header-text-color: var(--w-fg-secondary);
  --el-table-text-color: var(--w-fg);
  --el-table-border-color: var(--w-separator);
  --el-table-row-hover-bg-color: color-mix(in srgb, var(--w-accent) 4.5%, var(--w-surface));
  border-radius: var(--w-radius-lg, 12px);
  overflow: hidden;
  font-variant-numeric: tabular-nums;
}

.el-table.w-gov-table {
  --el-table-header-bg-color: #edf4ff;
}

[data-theme="dark"] .el-table.w-gov-table,
.dark .el-table.w-gov-table {
  --el-table-header-bg-color: rgba(59, 99, 246, 0.14);
}

.el-table th.el-table__cell {
  font-weight: 600;
  font-size: 12.5px;
  letter-spacing: 0;
}

.el-table--border .el-table__cell {
  border-right: none;
}

/* Dialogs, Drawers & Poppers: 14px sculpted overlay */
.el-dialog,
.el-message-box {
  border-radius: var(--w-radius-xl, 14px);
  background-color: var(--w-overlay);
  box-shadow: var(--w-shadow-overlay);
  border: 1px solid var(--w-border);
  overflow: hidden;
}

.el-dialog__header {
  padding: 16px 20px;
  margin-right: 0;
  border-bottom: 1px solid var(--w-separator);
}

.el-dialog__title {
  font-size: 15px;
  font-weight: 600;
  color: var(--w-fg);
}

.el-dialog__body {
  padding: 20px;
  color: var(--w-fg-secondary);
}

.el-dialog__footer {
  padding: 12px 20px;
  border-top: 1px solid var(--w-separator);
}

.el-drawer {
  background-color: var(--w-overlay);
  box-shadow: var(--w-shadow-overlay);
}

.el-popper.is-light {
  border-radius: var(--w-radius-md, 10px);
  background-color: var(--w-overlay);
  border: 1px solid var(--w-border);
  box-shadow: var(--w-shadow-overlay);
}

/* Trees (Category & RBAC Permission Trees): 8px active pill, 30px compact rows */
.el-tree {
  background-color: transparent;
  color: var(--w-fg-secondary);
  --el-tree-node-hover-bg-color: var(--w-surface-muted);
}

.el-tree-node__content {
  height: 30px;
  border-radius: var(--w-radius-sm, 8px);
  margin-bottom: 2px;
  transition: background-color 140ms ease, color 140ms ease;
}

.el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content {
  background-color: var(--w-accent-soft);
  color: var(--w-accent-soft-fg);
  font-weight: 500;
}

/* Tags: Washi soft pills */
.el-tag {
  border-radius: 6px;
  border-color: transparent;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.el-tag--primary.el-tag--light {
  background-color: var(--w-accent-soft);
  color: var(--w-accent-soft-fg);
}

.el-tag--success.el-tag--light {
  background-color: var(--w-success-soft);
  color: var(--w-success-fg);
}

.el-tag--warning.el-tag--light {
  background-color: var(--w-warning-soft);
  color: var(--w-warning-fg);
}

.el-tag--danger.el-tag--light {
  background-color: var(--w-danger-soft);
  color: var(--w-danger-fg);
}

/* Pagination: tabular numbers + crisp 8px buttons */
.el-pagination {
  font-variant-numeric: tabular-nums;
  gap: 4px;
}

.el-pagination.is-background .el-pager li,
.el-pagination.is-background .btn-prev,
.el-pagination.is-background .btn-next {
  border-radius: var(--w-radius-sm, 8px);
  background-color: var(--w-surface);
  box-shadow: var(--w-shadow-paper);
}

.el-pagination.is-background .el-pager li.is-active {
  background-color: var(--w-accent);
  color: var(--w-accent-fg);
  box-shadow: none;
}

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
  .el-button,
  .el-input__wrapper,
  .el-select__wrapper,
  .el-tree-node__content {
    transition-duration: 0ms;
  }
}
`;

// Genuine WeChat Mini Program / uni-app WXSS (no @layer, no :root, no color-mix oklab)
const wxss = `/* AUTO-GENERATED by @washi/tokens — WeChat Mini Program & uni-app compatible WXSS */
page {
${wxssThemeVars("light")}
  background-color: var(--w-canvas);
  color: var(--w-fg);
  font-size: 14px;
  line-height: 1.5;
}

.washi-dark {
${wxssThemeVars("dark")}
}
`;

// Genuine React Native / Expo native tokens module (zero DOM, zero CSS vars)
const rnTs = `/* AUTO-GENERATED by @washi/tokens — React Native / Expo typed tokens */
export const washiColor = ${JSON.stringify(color, null, 2)} as const;

export const washiRadius = ${JSON.stringify(radius, null, 2)} as const;

export const washiSpace = ${JSON.stringify(tokens.space, null, 2)} as const;

export const washiSize = ${JSON.stringify(size, null, 2)} as const;

export const washiShadowRN = {
  paper: {
    shadowColor: "#0D0E12",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  raised: {
    shadowColor: "#0D0E12",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  overlay: {
    shadowColor: "#0D0E12",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 6,
  },
} as const;

export type WashiThemeMode = "light" | "dark";
export const getWashiNativeTheme = (mode: WashiThemeMode = "light") => ({
  color: washiColor[mode],
  radius: washiRadius,
  space: washiSpace,
  size: washiSize,
  shadow: washiShadowRN,
});
`;

// W3C Design Tokens Community Group (DTCG 2025.10) interoperable JSON
function buildDtcgGroup(rec: Record<string, string | number>, type: string, unit = "") {
  const result: Record<string, { $value: string; $type: string }> = {};
  for (const [k, v] of Object.entries(rec)) {
    result[k] = { $value: `${v}${unit}`, $type: type };
  }
  return result;
}

function filterColorOnly(rec: Record<string, string>) {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(rec)) {
    if (!k.startsWith("shadow")) out[k] = v;
  }
  return out;
}

const dtcg = {
  $description: "Washi UI Design Tokens — W3C DTCG interoperable format (Figma Tokens Studio / Style Dictionary v4 / Terrazzo)",
  color: {
    $type: "color",
    light: buildDtcgGroup(color.light as unknown as Record<string, string>, "color"),
    dark: buildDtcgGroup(color.dark as unknown as Record<string, string>, "color"),
    palettes: {
      washi: {
        light: buildDtcgGroup(filterColorOnly(optInPalettes.washi.light as unknown as Record<string, string>), "color"),
        dark: buildDtcgGroup(filterColorOnly(optInPalettes.washi.dark as unknown as Record<string, string>), "color"),
      },
      "gov-blue": {
        light: buildDtcgGroup(filterColorOnly(optInPalettes["gov-blue"].light as unknown as Record<string, string>), "color"),
        dark: buildDtcgGroup(filterColorOnly(optInPalettes["gov-blue"].dark as unknown as Record<string, string>), "color"),
      },
    },
  },
  radius: buildDtcgGroup(radius as unknown as Record<string, number>, "dimension", "px"),
  spacing: buildDtcgGroup(tokens.space as unknown as Record<string, number>, "dimension", "px"),
  duration: buildDtcgGroup(motion.duration as unknown as Record<string, number>, "duration", "ms"),
  fontFamily: {
    sans: { $value: font.sans, $type: "fontFamily" },
    mono: { $value: font.mono, $type: "fontFamily" },
  },
};

writeFileSync(join(out, "theme.css"), css);
writeFileSync(join(out, "element-plus.css"), elementPlusCss);
writeFileSync(join(out, "tokens.json"), JSON.stringify(tokens, null, 2));
writeFileSync(join(out, "tokens.dtcg.json"), JSON.stringify(dtcg, null, 2));
writeFileSync(join(out, "tokens.wxss"), wxss);
writeFileSync(join(out, "tokens.rn.ts"), rnTs);

// Also emit compiled ESM JS + d.ts for @washi/tokens/rn so Node/Metro/npm publish works cleanly
const rnJs = rnTs
  .replace(/\s+as const;/g, ";")
  .replace(/export type WashiThemeMode = "light" \| "dark";\n/, "")
  .replace(/\(mode: WashiThemeMode = "light"\)/, '(mode = "light")');
const rnDts = `export declare const washiColor: typeof import("./tokens.js").color;
export declare const washiRadius: typeof import("./tokens.js").radius;
export declare const washiSpace: typeof import("./tokens.js").space;
export declare const washiSize: typeof import("./tokens.js").size;
export declare const washiShadowRN: typeof import("./tokens.js").shadowRN;
export type WashiThemeMode = "light" | "dark";
export declare const getWashiNativeTheme: (mode?: WashiThemeMode) => {
  color: (typeof washiColor)[WashiThemeMode];
  radius: typeof washiRadius;
  space: typeof washiSpace;
  size: typeof washiSize;
  shadow: typeof washiShadowRN;
};
`;
writeFileSync(join(out, "tokens.rn.js"), rnJs);
writeFileSync(join(out, "tokens.rn.d.ts"), rnDts);
console.log("tokens → dist/theme.css, dist/element-plus.css, dist/tokens.json, dist/tokens.dtcg.json, dist/tokens.wxss, dist/tokens.rn.{ts,js,d.ts}");
