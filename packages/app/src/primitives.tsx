"use client";

import {
  createContext,
  useContext,
  useMemo,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
} from "react";
import { color, radius, shadowRN } from "@washi/tokens";

export type NativeStyle = CSSProperties & {
  shadowColor?: string;
  shadowOffset?: { width: number; height: number };
  shadowOpacity?: number;
  shadowRadius?: number;
  elevation?: number;
};

export interface WashiPrimitiveViewProps {
  style?: NativeStyle;
  children?: ReactNode;
  accessibilityRole?: string;
  accessibilityLabel?: string;
}

export interface WashiPrimitiveTextProps {
  style?: NativeStyle;
  children?: ReactNode;
  numberOfLines?: number;
}

export interface WashiPrimitivePressableProps {
  style?: NativeStyle;
  children?: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityRole?: string;
}

export interface WashiPrimitiveScrollViewProps {
  style?: NativeStyle;
  contentContainerStyle?: NativeStyle;
  children?: ReactNode;
}

/**
 * Route B Native Primitive Adapter:
 * - In React Native / Expo: pass `{ View, Text, Pressable, ScrollView }` from `"react-native"`
 * - In Web preview / SSR: falls back cleanly with zero `@washi/web` or `react-dom` dependency.
 */
export interface WashiAppPrimitives {
  View: ComponentType<WashiPrimitiveViewProps>;
  Text: ComponentType<WashiPrimitiveTextProps>;
  Pressable: ComponentType<WashiPrimitivePressableProps>;
  ScrollView: ComponentType<WashiPrimitiveScrollViewProps>;
}

function stripNativeOnlyStyle(style?: NativeStyle): CSSProperties | undefined {
  if (!style) return undefined;
  const {
    shadowColor: _sc,
    shadowOffset: _so,
    shadowOpacity: _sop,
    shadowRadius: _sr,
    elevation: _el,
    ...webStyle
  } = style;
  return webStyle;
}

const WebFallbackView: ComponentType<WashiPrimitiveViewProps> = ({
  style,
  children,
  accessibilityRole,
  accessibilityLabel,
}) => (
  <div
    role={accessibilityRole}
    aria-label={accessibilityLabel}
    style={{
      display: "flex",
      flexDirection: "column",
      boxSizing: "border-box",
      ...stripNativeOnlyStyle(style),
    }}
  >
    {children}
  </div>
);

const WebFallbackText: ComponentType<WashiPrimitiveTextProps> = ({
  style,
  children,
  numberOfLines,
}) => (
  <span
    style={{
      display: "inline-block",
      ...(numberOfLines === 1
        ? { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }
        : {}),
      ...style,
    }}
  >
    {children}
  </span>
);

const WebFallbackPressable: ComponentType<WashiPrimitivePressableProps> = ({
  style,
  children,
  onPress,
  disabled,
  accessibilityLabel,
  accessibilityRole,
}) => (
  <button
    type="button"
    disabled={disabled}
    role={accessibilityRole}
    aria-label={accessibilityLabel}
    onClick={onPress}
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "stretch",
      background: "transparent",
      border: "none",
      padding: 0,
      margin: 0,
      cursor: disabled ? "not-allowed" : "pointer",
      textAlign: "left",
      boxSizing: "border-box",
      font: "inherit",
      color: "inherit",
      ...style,
    }}
  >
    {children}
  </button>
);

const WebFallbackScrollView: ComponentType<WashiPrimitiveScrollViewProps> = ({
  style,
  contentContainerStyle,
  children,
}) => (
  <div style={{ overflowY: "auto", boxSizing: "border-box", ...style }}>
    <div style={{ display: "flex", flexDirection: "column", ...contentContainerStyle }}>
      {children}
    </div>
  </div>
);

export const defaultWebAppPrimitives: WashiAppPrimitives = {
  View: WebFallbackView,
  Text: WebFallbackText,
  Pressable: WebFallbackPressable,
  ScrollView: WebFallbackScrollView,
};

export interface WashiAppColors {
  canvas: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  separator: string;
  fg: string;
  fgSecondary: string;
  fgMuted: string;
  accent: string;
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
  scrim: string;
  fill: string;
}

const cssVarColors: WashiAppColors = {
  canvas: "var(--w-canvas)",
  surface: "var(--w-surface)",
  surfaceMuted: "var(--w-surface-muted)",
  border: "var(--w-border)",
  separator: "var(--w-separator)",
  fg: "var(--w-fg)",
  fgSecondary: "var(--w-fg-secondary)",
  fgMuted: "var(--w-fg-muted)",
  accent: "var(--w-accent)",
  accentFg: "var(--w-accent-fg)",
  accentSoft: "var(--w-accent-soft)",
  accentSoftFg: "var(--w-accent-soft-fg)",
  success: "var(--w-success)",
  successSoft: "var(--w-success-soft)",
  successFg: "var(--w-success-fg)",
  warning: "var(--w-warning)",
  warningSoft: "var(--w-warning-soft)",
  warningFg: "var(--w-warning-fg)",
  danger: "var(--w-danger)",
  dangerSoft: "var(--w-danger-soft)",
  dangerFg: "var(--w-danger-fg)",
  scrim: "var(--w-scrim)",
  fill: "var(--fill, var(--w-surface-muted))",
};

function resolveConcreteColors(mode: "light" | "dark"): WashiAppColors {
  const c = color[mode];
  return {
    canvas: c.canvas,
    surface: c.surface,
    surfaceMuted: c.surfaceMuted,
    border: c.border,
    separator: c.separator,
    fg: c.fg,
    fgSecondary: c.fgSecondary,
    fgMuted: c.fgMuted,
    accent: c.accent,
    accentFg: c.accentFg,
    accentSoft: c.accentSoft,
    accentSoftFg: c.accentSoftFg,
    success: c.success,
    successSoft: c.successSoft,
    successFg: c.successFg,
    warning: c.warning,
    warningSoft: c.warningSoft,
    warningFg: c.warningFg,
    danger: c.danger,
    dangerSoft: c.dangerSoft,
    dangerFg: c.dangerFg,
    scrim: c.scrim,
    fill: c.surfaceMuted,
  };
}

export interface WashiAppContextValue {
  primitives: WashiAppPrimitives;
  colors: WashiAppColors;
  radius: typeof radius;
  shadow: typeof shadowRN;
  isNative: boolean;
}

const WashiAppContext = createContext<WashiAppContextValue>({
  primitives: defaultWebAppPrimitives,
  colors: cssVarColors,
  radius,
  shadow: shadowRN,
  isNative: false,
});

export interface WashiAppProviderProps {
  primitives?: WashiAppPrimitives;
  theme?: "auto" | "light" | "dark";
  children: ReactNode;
}

export function WashiAppProvider({
  primitives,
  theme = "auto",
  children,
}: WashiAppProviderProps) {
  const value = useMemo<WashiAppContextValue>(() => {
    const isNative = Boolean(primitives);
    const colors =
      isNative || theme !== "auto"
        ? resolveConcreteColors(theme === "dark" ? "dark" : "light")
        : cssVarColors;
    return {
      primitives: primitives ?? defaultWebAppPrimitives,
      colors,
      radius,
      shadow: shadowRN,
      isNative,
    };
  }, [primitives, theme]);

  return <WashiAppContext.Provider value={value}>{children}</WashiAppContext.Provider>;
}

export function useWashiApp(): WashiAppContextValue {
  return useContext(WashiAppContext);
}
