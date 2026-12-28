/**
 * Washi design tokens — single source of truth.
 *
 * Craft direction (Balanced Enterprise + HeroUI Precision):
 * - Crisp neutral canvas (#F6F6F8) + pure white layered surfaces (#FFFFFF) separated
 *   by whisper-subtle 5% hairline rings & soft elevation rather than noisy 1px wireframes.
 * - Balanced technical geometry: 8px controls/inputs, 14px cards/panels, 500-weight headings.
 * - Restrained slate-first charts with surgical cobalt (#2450FF) & obsidian (#0D0E12) CTAs.
 * - Inter Variable + Noto Sans SC Variable (explicitly avoiding Windows Microsoft YaHei).
 */

export const palette = {
  ink: {
    0: "#FFFFFF",
    25: "#F8FAFD",
    50: "#F2F5FA",
    100: "#E8EDF6",
    150: "#DDE4F0",
    200: "#CFD8E8",
    300: "#B8C4D9",
    400: "#8B97AD",
    500: "#525C70",
    600: "#3E4758",
    700: "#2B3342",
    800: "#1E2738",
    850: "#161D2B",
    900: "#101520",
    950: "#090C12",
  },
  /** Refined enterprise cobalt blue */
  ai: {
    50: "#EEF2FF",
    100: "#DCE4FF",
    200: "#BCC9FF",
    300: "#92A8FF",
    400: "#5D7DFB",
    500: "#2450FF",
    600: "#1841E8",
    700: "#1234C2",
    800: "#0E2796",
    900: "#091B6E",
  },
  green: { 50: "#E8F7F0", 500: "#10B981", 600: "#059669", 700: "#047857" },
  amber: { 50: "#FEF5EB", 500: "#EC7A2E", 600: "#CE6018", 700: "#9C440B" },
  red: { 50: "#FDECEE", 500: "#E54858", 600: "#CA3242", 700: "#9E202E" },
  cyan: { 500: "#0EA5E9" },
} as const;

type Theme = {
  canvas: string;
  surface: string;
  surfaceMuted: string;
  surfaceHover: string;
  overlay: string;
  border: string;
  borderStrong: string;
  separator: string;
  fg: string;
  fgSecondary: string;
  fgMuted: string;
  accent: string;
  accentHover: string;
  accentFg: string;
  accentSoft: string;
  accentSoftFg: string;
  success: string;
  successSoft: string;
  successFg: string;
  warning: string;
  warningSoft: string;
  warningFg: string;
  danger: string;
  dangerSoft: string;
  dangerFg: string;
  focus: string;
  bubble: string;
  scrim: string;
};

const p = palette;

export const color: { light: Theme; dark: Theme } = {
  light: {
    canvas: p.ink[50],
    surface: p.ink[0],
    surfaceMuted: p.ink[100],
    surfaceHover: p.ink[150],
    overlay: p.ink[0],
    border: "rgba(14, 21, 37, 0.072)",
    borderStrong: "rgba(14, 21, 37, 0.13)",
    separator: "rgba(14, 21, 37, 0.058)",
    fg: "#0E1525",
    fgSecondary: p.ink[600],
    fgMuted: p.ink[500],
    accent: p.ai[500],
    accentHover: p.ai[600],
    accentFg: "#FFFFFF",
    accentSoft: "rgba(36, 80, 255, 0.075)",
    accentSoftFg: p.ai[600],
    success: p.green[500],
    successSoft: p.green[50],
    successFg: p.green[700],
    warning: p.amber[500],
    warningSoft: p.amber[50],
    warningFg: p.amber[700],
    danger: p.red[500],
    dangerSoft: p.red[50],
    dangerFg: p.red[700],
    focus: p.ai[500],
    bubble: "#ECEEF5",
    scrim: "rgba(13, 14, 18, 0.34)",
  },
  dark: {
    canvas: p.ink[950],
    surface: p.ink[900],
    surfaceMuted: p.ink[850],
    surfaceHover: p.ink[800],
    overlay: "#161922",
    border: "rgba(255, 255, 255, 0.08)",
    borderStrong: "rgba(255, 255, 255, 0.15)",
    separator: "rgba(255, 255, 255, 0.065)",
    fg: "#F3F4F6",
    fgSecondary: "#A8AEBF",
    fgMuted: "#8B92A6",
    accent: "#3B63F6",
    accentHover: "#5176FF",
    accentFg: "#FFFFFF",
    accentSoft: "rgba(78, 120, 255, 0.15)",
    accentSoftFg: "#9BB5FF",
    success: "#20C990",
    successSoft: "rgba(32, 201, 144, 0.14)",
    successFg: "#73E6BF",
    warning: "#F59342",
    warningSoft: "rgba(245, 147, 66, 0.14)",
    warningFg: "#FAC08B",
    danger: "#F06470",
    dangerSoft: "rgba(240, 100, 112, 0.15)",
    dangerFg: "#FCA5AD",
    focus: "#4E78FF",
    bubble: p.ink[800],
    scrim: "rgba(0, 0, 0, 0.58)",
  },
};

export const chart = {
  light: ["#64748B", p.ai[500], p.green[500], "#18181B", p.amber[500], "#94A3B8"],
  dark: ["#94A3B8", "#5C7CFA", "#20C990", "#E4E4E7", "#F59342", "#64748B"],
};

export const iris = {
  stops: [p.ai[500], p.cyan[500], "#5D7DFB"],
  angle: 120,
};

export const radius = {
  xs: 4,
  sm: 8,
  md: 10,
  lg: 12,
  xl: 14,
  "2xl": 18,
  full: 9999,
} as const;

export const space = {
  0: 0, 0.5: 2, 1: 4, 1.5: 6, 2: 8, 2.5: 10, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64,
} as const;

export const font = {
  /** Inter Variable + Noto Sans SC Variable (no Microsoft YaHei) */
  sans: '"Inter Variable", "Inter", "PingFang SC", "Hiragino Sans GB", "Noto Sans SC Variable", "Noto Sans SC", sans-serif',
  mono: '"Geist Mono Variable", "Geist Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace',
  scale: {
    "2xs": [11, 16, 0, 500],
    xs: [12, 18, 0, 400],
    sm: [13.5, 21, 0, 400],
    base: [15, 24, 0, 400],
    lg: [17, 26, -0.008, 600],
    xl: [20, 29, -0.012, 600],
    "2xl": [24, 33, -0.016, 600],
    "3xl": [30, 39, -0.02, 600],
    "4xl": [38, 46, -0.024, 600],
  },
} as const;

export const shadow = {
  light: {
    /** Optical porcelain hairline ring + gentle layered elevation */
    paper: "0 0 0 1px rgba(14, 21, 37, 0.058), 0 1px 2px 0 rgba(14, 21, 37, 0.04), 0 4px 12px -4px rgba(14, 21, 37, 0.04)",
    field: "0 0 0 1px rgba(14, 21, 37, 0.1), 0 1px 2px 0 rgba(14, 21, 37, 0.03), inset 0 1px 0 rgba(255, 255, 255, 0.85)",
    raised: "0 0 0 1px rgba(14, 21, 37, 0.068), 0 8px 22px -6px rgba(14, 21, 37, 0.095), 0 2px 6px -2px rgba(14, 21, 37, 0.045)",
    studio: "0 0 0 1px rgba(14, 21, 37, 0.065), 0 12px 32px -8px rgba(14, 21, 37, 0.11), 0 4px 12px -4px rgba(14, 21, 37, 0.055)",
    glass: "0 0 0 1px rgba(14, 21, 37, 0.06), 0 4px 16px -4px rgba(14, 21, 37, 0.055)",
    overlay: "0 0 0 1px rgba(14, 21, 37, 0.075), 0 18px 42px -8px rgba(14, 21, 37, 0.16)",
    thumb: "0 0 0 1px rgba(14, 21, 37, 0.06), 0 1px 3px 0 rgba(14, 21, 37, 0.075), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
  },
  dark: {
    paper: "0 0 0 1px rgba(255, 255, 255, 0.085), 0 1px 2px 0 rgba(0, 0, 0, 0.4)",
    field: "0 0 0 1px rgba(255, 255, 255, 0.12)",
    raised: "0 0 0 1px rgba(255, 255, 255, 0.11), 0 8px 22px -4px rgba(0, 0, 0, 0.48)",
    studio: "0 0 0 1px rgba(255, 255, 255, 0.1), 0 10px 26px -6px rgba(0, 0, 0, 0.52)",
    glass: "0 0 0 1px rgba(255, 255, 255, 0.1), 0 6px 20px -4px rgba(0, 0, 0, 0.48)",
    overlay: "0 0 0 1px rgba(255, 255, 255, 0.12), 0 18px 40px -8px rgba(0, 0, 0, 0.65)",
    thumb: "0 0 0 1px rgba(255, 255, 255, 0.09), 0 1px 2px 0 rgba(0, 0, 0, 0.4)",
  },
};

export const motion = {
  duration: { instant: 80, fast: 150, base: 240, slow: 360, stream: 1600 },
  ease: {
    out: "cubic-bezier(0.32, 0.72, 0, 1)",
    inOut: "cubic-bezier(0.65, 0, 0.35, 1)",
    spring: { stiffness: 420, damping: 34, mass: 0.9 },
  },
} as const;

export const size = {
  /** HeroUI v3 tight micro-scale heights (sm=32, md=36, lg=40) */
  comfortable: { xs: 26, sm: 32, md: 36, lg: 40 },
  compact: { xs: 24, sm: 28, md: 32, lg: 36 },
  touchMin: 44,
  sidebar: 236,
  sidebarCollapsed: 64,
  inspector: 332,
  readingWidth: 720,
} as const;

export const tokens = { palette, color, chart, iris, radius, space, font, shadow, motion, size };
export default tokens;
