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
    accentHover: "#1D5AE8", // WCAG AA 5.2:1 with #FFFFFF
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

export const optInPalettes = {
  /** Warm Handmade Paper ([data-palette="washi"]) — all pairs WCAG 2.1 AA >= 4.5:1 */
  washi: {
    light: {
      canvas: "#F5F2EB",
      surface: "#FFFDF9",
      surfaceMuted: "#ECE7DC",
      surfaceHover: "#E3DDD0",
      overlay: "#FFFDF9",
      border: "rgba(30, 27, 24, 0.078)",
      borderStrong: "rgba(30, 27, 24, 0.145)",
      separator: "rgba(30, 27, 24, 0.062)",
      fg: "#1E1B18",
      fgSecondary: "#4D473F",
      fgMuted: "#6E675D",
      accent: "#1F4E9E",
      accentHover: "#183E80",
      accentFg: "#FFFDF9",
      accentSoft: "rgba(31, 78, 158, 0.088)",
      accentSoftFg: "#183E80",
      success: "#2A7B5F",
      successSoft: "#E9F3EE",
      successFg: "#1F5F48",
      warning: "#C46A20",
      warningSoft: "#FAF1E6",
      warningFg: "#8C4812",
      danger: "#B83227",
      dangerSoft: "#FAEAE8",
      dangerFg: "#8C2219",
      focus: "#1F4E9E",
      bubble: "#EBE5D9",
      chart1: "#6E675D",
      chart2: "#1F4E9E",
      chart3: "#2A7B5F",
      chart4: "#1E1B18",
      chart5: "#C46A20",
      shadowPaper: "0 0 0 1px rgba(30, 27, 24, 0.062), 0 1px 2px 0 rgba(30, 27, 24, 0.035)",
      shadowField: "0 0 0 1px rgba(30, 27, 24, 0.11), 0 1px 1.5px 0 rgba(30, 27, 24, 0.03)",
      shadowRaised: "0 0 0 1px rgba(30, 27, 24, 0.072), 0 6px 18px -6px rgba(30, 27, 24, 0.085)",
    },
    dark: {
      canvas: "#141311",
      surface: "#1C1A17",
      surfaceMuted: "#24221E",
      surfaceHover: "#2D2A25",
      overlay: "#211F1B",
      border: "rgba(239, 233, 222, 0.085)",
      borderStrong: "rgba(239, 233, 222, 0.16)",
      separator: "rgba(239, 233, 222, 0.068)",
      fg: "#EFE9DE",
      fgSecondary: "#B8B0A3",
      fgMuted: "#938B7F",
      accent: "#3564B8", // WCAG AA 5.7:1 with #FFFFFF
      accentHover: "#2B55A3", // WCAG AA 6.9:1 with #FFFFFF
      accentFg: "#FFFFFF",
      accentSoft: "rgba(53, 100, 184, 0.2)",
      accentSoftFg: "#A4C3F7",
      success: "#20C990",
      successSoft: "rgba(32, 201, 144, 0.14)",
      successFg: "#73E6BF",
      warning: "#F59342",
      warningSoft: "rgba(245, 147, 66, 0.14)",
      warningFg: "#FAC08B",
      danger: "#C9362C", // WCAG AA 5.2:1 with #FFFFFF
      dangerSoft: "rgba(201, 54, 44, 0.18)",
      dangerFg: "#F7ABA4",
      focus: "#5584D6",
      bubble: "#26231E",
      chart1: "#A8A093",
      chart2: "#6F9CEB",
      chart3: "#35C496",
      chart4: "#EFE9DE",
      chart5: "#F59342",
      shadowPaper: "inset 0 1px 0 rgba(239, 233, 222, 0.06), 0 0 0 1px rgba(239, 233, 222, 0.085), 0 1px 2px 0 rgba(0, 0, 0, 0.48)",
      shadowField: "inset 0 1px 2px rgba(0, 0, 0, 0.34), 0 0 0 1px rgba(239, 233, 222, 0.12)",
      shadowRaised: "inset 0 1px 0 rgba(239, 233, 222, 0.08), 0 0 0 1px rgba(239, 233, 222, 0.1), 0 10px 26px -6px rgba(0, 0, 0, 0.58)",
    },
  },
  /** Chinese Government Bright Blue ([data-palette="gov-blue"]) — all pairs WCAG 2.1 AA >= 4.5:1 */
  "gov-blue": {
    light: {
      accent: "#1468E0", // crisp gov blue with 5.08:1 white contrast
      accentHover: "#0E56C2",
      accentFg: "#FFFFFF",
      accentSoft: "rgba(20, 104, 224, 0.085)",
      accentSoftFg: "#0E56C2",
      focus: "#1468E0",
    },
    dark: {
      accent: "#1A6CE8", // WCAG AA 4.82:1 with #FFFFFF
      accentHover: "#145CC9", // WCAG AA 6.2:1 with #FFFFFF
      accentFg: "#FFFFFF",
      accentSoft: "rgba(26, 108, 232, 0.18)",
      accentSoftFg: "#93C2FF",
      focus: "#3B8CFF",
    },
  },
} as const;

export const tokens = { palette, color, optInPalettes, chart, iris, radius, space, font, shadow, shadowRN, motion, size };
export default tokens;
