"use client";

import {
  createContext,
  useContext,
  useMemo,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
} from "react";
import { getWashiMessages, type WashiLocale, type WashiLocaleMessages } from "@washi/core";
import { color, radius } from "@washi/tokens";

export type MiniStyle = CSSProperties;

export interface MiniViewProps {
  className?: string;
  style?: MiniStyle;
  children?: ReactNode;
  onClick?: () => void;
}

export interface MiniTextProps {
  className?: string;
  style?: MiniStyle;
  children?: ReactNode;
}

export interface MiniButtonProps {
  className?: string;
  style?: MiniStyle;
  children?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  "aria-label"?: string;
}

export interface MiniScrollViewProps {
  className?: string;
  style?: MiniStyle;
  scrollY?: boolean;
  children?: ReactNode;
}

/**
 * Route B Mini App Primitive Adapter:
 * - In Taro 4 (WeChat / Alipay / Douyin Mini Program):
 *   `import { View, Text, Button, ScrollView } from "@tarojs/components";`
 *   `<WashiMiniProvider primitives={{ View, Text, Button, ScrollView }} theme="light">`
 * - In Docs / H5 preview: falls back seamlessly without importing `@washi/web` or `react-dom`.
 */
export interface WashiMiniPrimitives {
  View: ComponentType<any>;
  Text: ComponentType<any>;
  Button: ComponentType<any>;
  ScrollView: ComponentType<any>;
}

const FallbackView: ComponentType<MiniViewProps> = ({ className, style, children, onClick }) => (
  <div
    className={className}
    onClick={onClick}
    style={{ display: "flex", flexDirection: "column", boxSizing: "border-box", ...style }}
  >
    {children}
  </div>
);

const FallbackText: ComponentType<MiniTextProps> = ({ className, style, children }) => (
  <span className={className} style={{ display: "inline-block", ...style }}>
    {children}
  </span>
);

const FallbackButton: ComponentType<MiniButtonProps> = ({
  className,
  style,
  children,
  onClick,
  disabled,
  "aria-label": ariaLabel,
}) => (
  <button
    type="button"
    className={className}
    disabled={disabled}
    aria-label={ariaLabel}
    onClick={onClick}
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      background: "transparent",
      border: "none",
      padding: 0,
      margin: 0,
      cursor: disabled ? "not-allowed" : "pointer",
      font: "inherit",
      color: "inherit",
      boxSizing: "border-box",
      ...style,
    }}
  >
    {children}
  </button>
);

const FallbackScrollView: ComponentType<MiniScrollViewProps> = ({ className, style, children }) => (
  <div className={className} style={{ overflowY: "auto", boxSizing: "border-box", ...style }}>
    {children}
  </div>
);

export const defaultWebMiniPrimitives: WashiMiniPrimitives = {
  View: FallbackView,
  Text: FallbackText,
  Button: FallbackButton,
  ScrollView: FallbackScrollView,
};

export interface WashiMiniColors {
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
  successSoft: string;
  successFg: string;
  warningSoft: string;
  warningFg: string;
  danger: string;
  scrim: string;
  fill: string;
}

const cssVarMiniColors: WashiMiniColors = {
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
  successSoft: "var(--w-success-soft)",
  successFg: "var(--w-success-fg)",
  warningSoft: "var(--w-warning-soft)",
  warningFg: "var(--w-warning-fg)",
  danger: "var(--w-danger)",
  scrim: "var(--w-scrim)",
  fill: "var(--fill, var(--w-surface-muted))",
};

function concreteMiniColors(mode: "light" | "dark"): WashiMiniColors {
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
    successSoft: c.successSoft,
    successFg: c.successFg,
    warningSoft: c.warningSoft,
    warningFg: c.warningFg,
    danger: c.danger,
    scrim: c.scrim,
    fill: c.surfaceMuted,
  };
}

export interface WashiMiniContextValue {
  primitives: WashiMiniPrimitives;
  colors: WashiMiniColors;
  radius: typeof radius;
  locale: WashiLocale;
  messages: WashiLocaleMessages;
  isTaro: boolean;
}

const WashiMiniContext = createContext<WashiMiniContextValue>({
  primitives: defaultWebMiniPrimitives,
  colors: cssVarMiniColors,
  radius,
  locale: "zh-CN",
  messages: getWashiMessages("zh-CN"),
  isTaro: false,
});

export interface WashiMiniProviderProps {
  primitives?: WashiMiniPrimitives;
  theme?: "auto" | "light" | "dark";
  locale?: WashiLocale;
  children: ReactNode;
}

export function WashiMiniProvider({
  primitives,
  theme = "auto",
  locale = "zh-CN",
  children,
}: WashiMiniProviderProps) {
  const value = useMemo<WashiMiniContextValue>(() => {
    const isTaro = Boolean(primitives);
    // When theme="auto", preserve CSS custom properties (--w-*) so WXSS `.washi-dark` toggles dynamically
    const colors =
      theme !== "auto"
        ? concreteMiniColors(theme === "dark" ? "dark" : "light")
        : cssVarMiniColors;
    return {
      primitives: primitives ?? defaultWebMiniPrimitives,
      colors,
      radius,
      locale,
      messages: getWashiMessages(locale),
      isTaro,
    };
  }, [primitives, theme, locale]);

  return <WashiMiniContext.Provider value={value}>{children}</WashiMiniContext.Provider>;
}

export function useWashiMini(): WashiMiniContextValue {
  return useContext(WashiMiniContext);
}
