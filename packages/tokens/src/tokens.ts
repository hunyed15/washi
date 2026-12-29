/**
 * Washi design tokens — single source of truth.
 *
 * Craft direction (Neutral-Modern Enterprise Precision):
 * - Achromatic neutral canvas (#F7F7F8) + pure white surfaces (#FFFFFF) separated by
 *   crisp 6% hairline rings and light grounding shadows (zero yellow tint, zero washed-out blue-gray).
 * - Sharp technical geometry: 8px controls/inputs, 12px-14px cards/overlays, 600-weight headings.
 * - High-clarity enterprise blue (#0066FF) & obsidian (#111214) CTAs, slate-first charts.
 * - Inter Variable + PingFang SC / Noto Sans SC (never Microsoft YaHei, never serif in UI).
 */

export const palette = {
  ink: {
    0: "#FFFFFF",
    25: "#FAFAFB",
    50: "#F7F7F8",
    100: "#EFEFF2",
    150: "#E6E6EB",
    200: "#DADAE0",
    300: "#C4C5CE",
    400: "#9194A1",
    500: "#5A5E6B",
    600: "#424550",
    700: "#2B2D35",
    800: "#202228",
    850: "#191B20",
    900: "#131418",
    950: "#0B0C0E",
  },
  /** Crisp modern enterprise blue (WCAG AA >= 4.5:1 with white text) */
  ai: {
    50: "#EDF4FF",
    100: "#D9E8FF",
    200: "#B5D2FF",
    300: "#85B5FF",
    400: "#4D91FF",
    500: "#0066FF",
    600: "#0052D9",
    700: "#0041B3",
    800: "#00318A",
    900: "#002263",
  },
  green: { 50: "#E8F7F0", 500: "#10B981", 600: "#059669", 700: "#047857" },
  amber: { 50: "#FEF5EB", 500: "#EC7A2E", 600: "#CE6018", 700: "#9C440B" },
  red: { 50: "#FDECEE", 500: "#D92D3E", 600: "#BE1E2E", 700: "#961522" },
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
    border: "rgba(17, 18, 20, 0.08)",
    borderStrong: "rgba(17, 18, 20, 0.14)",
    separator: "rgba(17, 18, 20, 0.065)",
    fg: "#111214",
    fgSecondary: p.ink[600],
    fgMuted: p.ink[500],
    accent: p.ai[500],
    accentHover: p.ai[600],
    accentFg: "#FFFFFF",
    accentSoft: "rgba(0, 102, 255, 0.08)",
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
    bubble: "#F0F1F4",
    scrim: "rgba(17, 18, 20, 0.36)",
  },
  dark: {
    canvas: p.ink[950],
    surface: p.ink[900],
    surfaceMuted: p.ink[850],
    surfaceHover: p.ink[800],
    overlay: "#181A1F",
    border: "rgba(255, 255, 255, 0.085)",
    borderStrong: "rgba(255, 255, 255, 0.16)",
    separator: "rgba(255, 255, 255, 0.07)",
    fg: "#F4F5F7",
    fgSecondary: "#A8ACB8",
    fgMuted: "#8D92A0",
    accent: "#2667FF",
    accentHover: "#407AFF",
    accentFg: "#FFFFFF",
    accentSoft: "rgba(38, 103, 255, 0.16)",
    accentSoftFg: "#8BB5FF",
    success: "#20C990",
    successSoft: "rgba(32, 201, 144, 0.14)",
    successFg: "#73E6BF",
    warning: "#F59342",
    warningSoft: "rgba(245, 147, 66, 0.14)",
    warningFg: "#FAC08B",
    danger: "#D92D3E",
    dangerSoft: "rgba(217, 45, 62, 0.16)",
    dangerFg: "#FCA5AD",
    focus: "#407AFF",
    bubble: p.ink[800],
    scrim: "rgba(0, 0, 0, 0.6)",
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
    /** Crisp neutral hairline ring + light grounding lift (zero color cast) */
    paper: "0 0 0 1px rgba(17, 18, 20, 0.065), 0 1px 2px 0 rgba(17, 18, 20, 0.035)",
    field: "0 0 0 1px rgba(17, 18, 20, 0.11), 0 1px 1.5px 0 rgba(17, 18, 20, 0.025)",
    raised: "0 0 0 1px rgba(17, 18, 20, 0.075), 0 6px 18px -6px rgba(17, 18, 20, 0.08)",
    studio: "0 0 0 1px rgba(17, 18, 20, 0.07), 0 10px 24px -8px rgba(17, 18, 20, 0.09)",
    glass: "0 0 0 1px rgba(17, 18, 20, 0.06), 0 4px 14px -6px rgba(17, 18, 20, 0.05)",
    overlay: "0 0 0 1px rgba(17, 18, 20, 0.085), 0 16px 36px -10px rgba(17, 18, 20, 0.14)",
    thumb: "0 0 0 1px rgba(17, 18, 20, 0.06), 0 1px 2px 0 rgba(17, 18, 20, 0.06)",
  },
  dark: {
    /** Anodized dark-mode rim-light: crisp 1px top catchlight + subtle border + deep grounding */
    paper: "inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 0 0 1px rgba(255, 255, 255, 0.08), 0 1px 2px 0 rgba(0, 0, 0, 0.45)",
    field: "inset 0 1px 2px rgba(0, 0, 0, 0.32), 0 0 0 1px rgba(255, 255, 255, 0.11)",
    raised: "inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 0 0 1px rgba(255, 255, 255, 0.1), 0 10px 26px -6px rgba(0, 0, 0, 0.56)",
    studio: "inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 0 0 1px rgba(255, 255, 255, 0.1), 0 14px 32px -8px rgba(0, 0, 0, 0.6)",
    glass: "inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 0 0 1px rgba(255, 255, 255, 0.09), 0 6px 20px -4px rgba(0, 0, 0, 0.5)",
    overlay: "inset 0 1px 0 rgba(255, 255, 255, 0.09), 0 0 0 1px rgba(255, 255, 255, 0.12), 0 20px 44px -10px rgba(0, 0, 0, 0.72)",
    thumb: "inset 0 1px 0 rgba(255, 255, 255, 0.09), 0 0 0 1px rgba(255, 255, 255, 0.08), 0 1px 2px 0 rgba(0, 0, 0, 0.45)",
  },
};

export const motion = {
  duration: { instant: 100, fast: 150, base: 220, slow: 320, stream: 1600 },
  ease: {
    /** Exponential ease-out for confident, crisp arrivals (Impeccable timing discipline) */
    out: "cubic-bezier(0.16, 1, 0.3, 1)",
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

export const shadowRN = {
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

export const tokens = { palette, color, chart, iris, radius, space, font, shadow, shadowRN, motion, size };
export default tokens;
