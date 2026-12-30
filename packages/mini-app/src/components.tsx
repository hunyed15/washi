"use client";

import { useState, type ReactNode } from "react";
import type { WashiTone } from "@washi/core";
import { useWashiMini } from "./primitives";

/* ---------- CapsuleNavbar (Taro / Mini Program Header + Authentic Capsule Pill) ---------- */
export interface CapsuleNavbarProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  onMenuPress?: () => void;
  onClosePress?: () => void;
}

export function CapsuleNavbar({
  title,
  subtitle,
  onBack,
  onMenuPress,
  onClosePress,
}: CapsuleNavbarProps) {
  const { primitives, colors, radius } = useWashiMini();
  const { View, Text, Button } = primitives;

  return (
    <View
      className="washi-mini-navbar"
      style={{
        display: "flex",
        height: 48,
        width: "100%",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: colors.surface,
        borderBottomWidth: 1,
        borderBottomStyle: "solid",
        borderBottomColor: colors.separator,
        paddingLeft: 12,
        paddingRight: 12,
      }}
    >
      <View
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          flex: 1,
          minWidth: 0,
        }}
      >
        {onBack && (
          <Button
            aria-label="返回"
            onClick={onBack}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 28,
              height: 28,
              borderRadius: radius.full,
            }}
          >
            <Text style={{ fontSize: 16, color: colors.fgSecondary }}>‹</Text>
          </Button>
        )}
        <View style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
          <Text style={{ fontSize: 14, fontWeight: "500", color: colors.fg }}>{title}</Text>
          {subtitle && <Text style={{ fontSize: 11, color: colors.fgMuted }}>{subtitle}</Text>}
        </View>
      </View>

      {/* Mini App Capsule Pill (··· | ◎) — pure primitive elements, zero DOM SVG */}
      <View
        className="washi-mini-capsule"
        style={{
          display: "flex",
          height: 28,
          flexDirection: "row",
          alignItems: "center",
          borderRadius: radius.full,
          borderWidth: 1,
          borderStyle: "solid",
          borderColor: colors.border,
          backgroundColor: colors.surface,
          paddingLeft: 4,
          paddingRight: 4,
        }}
      >
        <Button
          aria-label="更多 Mini App 选项"
          onClick={onMenuPress}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 28,
            height: 20,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "700", color: colors.fgSecondary }}>•••</Text>
        </Button>
        <View style={{ width: 1, height: 14, backgroundColor: colors.separator }} />
        <Button
          aria-label="关闭 Mini App"
          onClick={onClosePress}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 28,
            height: 20,
          }}
        >
          <View
            style={{
              display: "flex",
              width: 14,
              height: 14,
              borderRadius: radius.full,
              borderWidth: 1.5,
              borderStyle: "solid",
              borderColor: colors.fgSecondary,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <View
              style={{
                width: 4,
                height: 4,
                borderRadius: radius.full,
                backgroundColor: colors.fgSecondary,
              }}
            />
          </View>
        </Button>
      </View>
    </View>
  );
}

/* ---------- NoticeBar ---------- */
export interface NoticeBarProps {
  text: string;
  tone?: Extract<WashiTone, "warning" | "accent" | "neutral">;
  closable?: boolean;
  onAction?: () => void;
  actionLabel?: string;
}

export function NoticeBar({
  text,
  tone = "warning",
  closable = true,
  onAction,
  actionLabel,
}: NoticeBarProps) {
  const { primitives, colors, radius } = useWashiMini();
  const { View, Text, Button } = primitives;
  const [closed, setClosed] = useState(false);
  if (closed) return null;

  const toneMap = {
    warning: { bg: colors.warningSoft, fg: colors.warningFg },
    accent: { bg: colors.accentSoft, fg: colors.accentSoftFg },
    neutral: { bg: colors.fill, fg: colors.fgSecondary },
  }[tone];

  return (
    <View
      className="washi-mini-notice"
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        borderRadius: radius.md,
        backgroundColor: toneMap.bg,
        paddingLeft: 12,
        paddingRight: 12,
        paddingTop: 8,
        paddingBottom: 8,
      }}
    >
      <Text style={{ flex: 1, fontSize: 12, fontWeight: "500", color: toneMap.fg }}>{text}</Text>
      <View style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 8 }}>
        {actionLabel && (
          <Button onClick={onAction}>
            <Text style={{ fontSize: 12, fontWeight: "500", color: toneMap.fg }}>{actionLabel}</Text>
          </Button>
        )}
        {closable && (
          <Button aria-label="关闭通知" onClick={() => setClosed(true)}>
            <Text style={{ fontSize: 13, color: toneMap.fg }}>×</Text>
          </Button>
        )}
      </View>
    </View>
  );
}

/* ---------- GridMenu (金刚区) ---------- */
export interface GridMenuItem {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: string | number;
  onPress?: () => void;
}

export interface GridMenuProps {
  items: GridMenuItem[];
  columns?: 4 | 5;
}

export function GridMenu({ items, columns = 4 }: GridMenuProps) {
  const { primitives, colors, radius } = useWashiMini();
  const { View, Text, Button } = primitives;
  const itemWidth = `${100 / columns}%`;

  return (
    <View
      className="washi-mini-card"
      style={{
        display: "flex",
        flexDirection: "row",
        flexWrap: "wrap",
        borderRadius: radius.xl,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: colors.border,
        padding: 8,
      }}
    >
      {items.map((item) => (
        <Button
          key={item.id}
          onClick={item.onPress}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: itemWidth,
            position: "relative",
            flexDirection: "column",
            gap: 6,
            paddingTop: 8,
            paddingBottom: 8,
            borderRadius: radius.md,
          }}
        >
          <View
            style={{
              display: "flex",
              width: 40,
              height: 40,
              borderRadius: radius.lg,
              backgroundColor: colors.accentSoft,
              color: colors.accent,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {item.icon}
          </View>
          <Text style={{ fontSize: 11.5, fontWeight: "500", color: colors.fg }}>{item.label}</Text>
          {item.badge !== undefined &&
            (typeof item.badge === "number"
              ? item.badge > 0
              : String(item.badge).trim().length > 0) && (
            <View
              className="washi-mini-badge"
              style={{
                display: "flex",
                position: "absolute",
                top: 2,
                right: 6,
                minWidth: 16,
                height: 16,
                borderRadius: radius.full,
                backgroundColor: colors.danger,
                paddingLeft: 5,
                paddingRight: 5,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: "600", color: colors.accentFg }}>
                {item.badge}
              </Text>
            </View>
          )}
        </Button>
      ))}
    </View>
  );
}

/* ---------- PickupCodeCard (核销取餐凭证) ---------- */
export interface PickupCodeCardProps {
  code: string;
  storeName: string;
  statusLabel: string;
  etaText?: string;
  onShowQr?: () => void;
}

export function PickupCodeCard({
  code,
  storeName,
  statusLabel,
  etaText,
  onShowQr,
}: PickupCodeCardProps) {
  const { primitives, colors, radius } = useWashiMini();
  const { View, Text, Button } = primitives;

  return (
    <View
      className="washi-mini-card"
      style={{
        overflow: "hidden",
        borderRadius: radius.xl,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: colors.border,
        padding: 0,
      }}
    >
      <View
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingLeft: 16,
          paddingRight: 16,
          paddingTop: 14,
          paddingBottom: 10,
        }}
      >
        <View style={{ display: "flex", flexDirection: "column" }}>
          <Text style={{ fontSize: 11, color: colors.fgMuted }}>{storeName}</Text>
          <Text
            style={{
              fontSize: 26,
              fontWeight: "600",
              lineHeight: 1.15,
              color: colors.fg,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {code}
          </Text>
        </View>
        <View
          style={{
            borderRadius: radius.full,
            backgroundColor: colors.successSoft,
            paddingLeft: 10,
            paddingRight: 10,
            paddingTop: 4,
            paddingBottom: 4,
          }}
        >
          <Text style={{ fontSize: 11.5, fontWeight: "500", color: colors.successFg }}>
            {statusLabel}
          </Text>
        </View>
      </View>

      <View
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          borderTopWidth: 1,
          borderTopStyle: "dashed",
          borderTopColor: colors.separator,
          backgroundColor: colors.surfaceMuted,
          paddingLeft: 16,
          paddingRight: 16,
          paddingTop: 10,
          paddingBottom: 10,
        }}
      >
        <Text style={{ fontSize: 12, color: colors.fgSecondary }}>
          {etaText ?? "凭取件码至前台核销领取"}
        </Text>
        {onShowQr && (
          <Button
            onClick={onShowQr}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: radius.sm,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderStyle: "solid",
              borderColor: colors.border,
              paddingLeft: 10,
              paddingRight: 10,
              paddingTop: 4,
              paddingBottom: 4,
            }}
          >
            <Text style={{ fontSize: 11.5, fontWeight: "500", color: colors.accent }}>核销码</Text>
          </Button>
        )}
      </View>
    </View>
  );
}

/* ---------- SkuActionBar ---------- */
export interface SkuActionBarProps {
  cartCount?: number;
  priceLabel?: string;
  secondaryLabel?: string;
  primaryLabel?: string;
  onCartPress?: () => void;
  onSecondaryPress?: () => void;
  onPrimaryPress?: () => void;
}

export function SkuActionBar({
  cartCount = 0,
  priceLabel,
  secondaryLabel = "加入清单",
  primaryLabel = "立即下单",
  onCartPress,
  onSecondaryPress,
  onPrimaryPress,
}: SkuActionBarProps) {
  const { primitives, colors, radius } = useWashiMini();
  const { View, Text, Button } = primitives;

  return (
    <View
      className="washi-mini-sku-bar"
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 10,
        borderRadius: radius.xl,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: colors.border,
        paddingLeft: 12,
        paddingRight: 12,
        paddingTop: 8,
        paddingBottom: 8,
      }}
    >
      <View style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Button
          onClick={onCartPress}
          style={{
            display: "inline-flex",
            position: "relative",
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            paddingLeft: 8,
            paddingRight: cartCount > 0 ? 18 : 8,
            paddingTop: 4,
            paddingBottom: 4,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "500", color: colors.fgSecondary }}>购物袋</Text>
          {cartCount > 0 && (
            <View
              style={{
                display: "flex",
                position: "absolute",
                top: -2,
                right: 0,
                minWidth: 16,
                height: 16,
                borderRadius: radius.full,
                backgroundColor: colors.danger,
                alignItems: "center",
                justifyContent: "center",
                paddingLeft: 4,
                paddingRight: 4,
              }}
            >
              <Text style={{ fontSize: 11, fontWeight: "600", color: colors.accentFg }}>
                {cartCount}
              </Text>
            </View>
          )}
        </Button>
        {priceLabel && (
          <Text
            style={{
              fontSize: 15,
              fontWeight: "600",
              color: colors.fg,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {priceLabel}
          </Text>
        )}
      </View>

      <View style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Button
          onClick={onSecondaryPress}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            height: 34,
            borderRadius: radius.full,
            backgroundColor: colors.accentSoft,
            paddingLeft: 14,
            paddingRight: 14,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "500", color: colors.accentSoftFg }}>
            {secondaryLabel}
          </Text>
        </Button>
        <Button
          onClick={onPrimaryPress}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            height: 34,
            borderRadius: radius.full,
            backgroundColor: colors.accent,
            paddingLeft: 16,
            paddingRight: 16,
          }}
        >
          <Text style={{ fontSize: 12, fontWeight: "500", color: colors.accentFg }}>
            {primaryLabel}
          </Text>
        </Button>
      </View>
    </View>
  );
}

/* ---------- CascaderPicker ---------- */
export interface CascaderOption {
  value: string;
  label: string;
  children?: CascaderOption[];
}

export interface CascaderPickerProps {
  title?: string;
  options: CascaderOption[];
  onComplete?: (path: string[]) => void;
}

export function CascaderPicker({
  title = "选择地区 / 分类",
  options,
  onComplete,
}: CascaderPickerProps) {
  const { primitives, colors, radius } = useWashiMini();
  const { View, Text, Button, ScrollView } = primitives;
  const [path, setPath] = useState<CascaderOption[]>([]);

  const activeList: CascaderOption[] =
    path.length === 0 ? options : path[path.length - 1]?.children ?? [];

  const handleSelect = (opt: CascaderOption) => {
    const nextPath = [...path, opt];
    setPath(nextPath);
    if (!opt.children || opt.children.length === 0) {
      onComplete?.(nextPath.map((p) => p.label));
    }
  };

  return (
    <View
      className="washi-mini-card"
      style={{
        overflow: "hidden",
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: colors.border,
      }}
    >
      <View
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: colors.surfaceMuted,
          borderBottomWidth: 1,
          borderBottomStyle: "solid",
          borderBottomColor: colors.separator,
          paddingLeft: 12,
          paddingRight: 12,
          paddingTop: 8,
          paddingBottom: 8,
        }}
      >
        <Text style={{ fontSize: 12, fontWeight: "500", color: colors.fg }}>{title}</Text>
        {path.length > 0 && (
          <Button onClick={() => setPath([])}>
            <Text style={{ fontSize: 11.5, color: colors.accent }}>重选</Text>
          </Button>
        )}
      </View>

      <View
        style={{
          display: "flex",
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 6,
          borderBottomWidth: 1,
          borderBottomStyle: "solid",
          borderBottomColor: colors.separator,
          paddingLeft: 12,
          paddingRight: 12,
          paddingTop: 8,
          paddingBottom: 8,
        }}
      >
        <Button onClick={() => setPath([])}>
          <Text style={{ fontSize: 12, color: colors.fgMuted }}>全部</Text>
        </Button>
        {path.map((item, idx) => (
          <View
            key={item.value}
            style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 4 }}
          >
            <Text style={{ fontSize: 11, color: colors.fgMuted }}>›</Text>
            <Button onClick={() => setPath(path.slice(0, idx + 1))}>
              <Text style={{ fontSize: 12, fontWeight: "500", color: colors.accent }}>
                {item.label}
              </Text>
            </Button>
          </View>
        ))}
      </View>

      <ScrollView scrollY style={{ maxHeight: 144 }}>
        {activeList.length === 0 ? (
          <View style={{ padding: 12 }}>
            <Text style={{ fontSize: 12, color: colors.successFg }}>
              已选择：{path.map((p) => p.label).join(" / ")}
            </Text>
          </View>
        ) : (
          activeList.map((opt, idx) => (
            <Button
              key={opt.value}
              onClick={() => handleSelect(opt)}
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                width: "100%",
                justifyContent: "space-between",
                paddingLeft: 12,
                paddingRight: 12,
                paddingTop: 9,
                paddingBottom: 9,
                borderTopWidth: idx > 0 ? 1 : 0,
                borderTopStyle: "solid",
                borderTopColor: colors.separator,
              }}
            >
              <Text style={{ fontSize: 12.5, color: colors.fg }}>{opt.label}</Text>
              {opt.children && opt.children.length > 0 && (
                <Text style={{ fontSize: 13, color: colors.fgMuted }}>›</Text>
              )}
            </Button>
          ))
        )}
      </ScrollView>
    </View>
  );
}

/* ---------- MiniTabBar ---------- */
export interface MiniTabItem {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: number;
}

export interface MiniTabBarProps {
  items: MiniTabItem[];
  activeId: string;
  onChange: (id: string) => void;
}

export function MiniTabBar({ items, activeId, onChange }: MiniTabBarProps) {
  const { primitives, colors, radius } = useWashiMini();
  const { View, Text, Button } = primitives;

  return (
    <View
      className="washi-mini-tabbar"
      style={{
        display: "flex",
        flexDirection: "row",
        width: "100%",
        borderRadius: radius.xl,
        backgroundColor: colors.surface,
        padding: 4,
      }}
    >
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <Button
            key={item.id}
            onClick={() => onChange(item.id)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flex: 1,
              position: "relative",
              flexDirection: "column",
              gap: 2,
              paddingTop: 4,
              paddingBottom: 4,
              borderRadius: radius.sm,
            }}
          >
            <View
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: active ? colors.accent : colors.fgMuted,
              }}
            >
              {item.icon}
            </View>
            <Text
              style={{
                fontSize: 11,
                fontWeight: active ? "500" : "400",
                color: active ? colors.accent : colors.fgMuted,
              }}
            >
              {item.label}
            </Text>
            {item.badge !== undefined && item.badge > 0 && (
              <View
                style={{
                  display: "flex",
                  position: "absolute",
                  top: 0,
                  right: 14,
                  minWidth: 16,
                  height: 16,
                  borderRadius: radius.full,
                  backgroundColor: colors.danger,
                  alignItems: "center",
                  justifyContent: "center",
                  paddingLeft: 4,
                  paddingRight: 4,
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: "600", color: colors.accentFg }}>
                  {item.badge}
                </Text>
              </View>
            )}
          </Button>
        );
      })}
    </View>
  );
}

/* ---------- MiniButton (Taro / WeChat WXSS Safe Primary Button) ---------- */
export interface MiniButtonControlProps {
  label: string;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  disabled?: boolean;
  block?: boolean;
}

export function MiniButton({
  label,
  onClick,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  block = false,
}: MiniButtonControlProps) {
  const { primitives, colors, radius, messages } = useWashiMini();
  const { Button, Text } = primitives;
  const isDisabled = disabled || loading;

  const height = size === "sm" ? 32 : size === "lg" ? 44 : 38;
  const palette = {
    primary: { bg: colors.accent, fg: colors.accentFg, border: colors.accent },
    secondary: { bg: colors.surface, fg: colors.fg, border: colors.border },
    ghost: { bg: "transparent", fg: colors.fgSecondary, border: "transparent" },
    danger: { bg: colors.danger, fg: colors.accentFg, border: colors.danger },
  }[variant];

  return (
    <Button
      className={variant === "primary" ? "washi-mini-btn" : "washi-mini-btn-reset"}
      disabled={isDisabled}
      aria-label={label}
      onClick={onClick}
      style={{
        display: block ? "flex" : "inline-flex",
        width: block ? "100%" : undefined,
        height,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: radius.sm,
        borderWidth: variant === "secondary" ? 1 : 0,
        borderStyle: "solid",
        borderColor: palette.border,
        backgroundColor: palette.bg,
        paddingLeft: 16,
        paddingRight: 16,
        opacity: isDisabled ? 0.55 : 1,
      }}
    >
      <Text style={{ fontSize: size === "sm" ? 12.5 : 13.5, fontWeight: "500", color: palette.fg }}>
        {loading ? messages.loading : label}
      </Text>
    </Button>
  );
}

/* ---------- MiniCellGroup (WeChat Native Grouped Settings Card) ---------- */
export interface MiniCellItem {
  id: string;
  label: string;
  description?: string;
  value?: string;
  badge?: string | number;
  onPress?: () => void;
}

export interface MiniCellGroupProps {
  title?: string;
  items: MiniCellItem[];
}

export function MiniCellGroup({ title, items }: MiniCellGroupProps) {
  const { primitives, colors, radius } = useWashiMini();
  const { View, Text, Button } = primitives;

  return (
    <View className="washi-mini-cell-group" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {title && (
        <Text style={{ paddingLeft: 4, fontSize: 11.5, fontWeight: "500", color: colors.fgMuted }}>
          {title}
        </Text>
      )}
      <View
        className="washi-mini-card"
        style={{
          overflow: "hidden",
          borderRadius: radius.xl,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderStyle: "solid",
          borderColor: colors.border,
          padding: 0,
        }}
      >
        {items.map((item, idx) => {
          const inner = (
            <View
              style={{
                display: "flex",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                width: "100%",
                paddingLeft: 14,
                paddingRight: 14,
                paddingTop: 11,
                paddingBottom: 11,
                borderTopWidth: idx > 0 ? 1 : 0,
                borderTopStyle: "solid",
                borderTopColor: colors.separator,
              }}
            >
              <View
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  textAlign: "left",
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <Text style={{ fontSize: 13.5, fontWeight: "500", color: colors.fg, textAlign: "left" }}>
                  {item.label}
                </Text>
                {item.description && (
                  <Text style={{ fontSize: 11.5, color: colors.fgMuted, textAlign: "left" }}>
                    {item.description}
                  </Text>
                )}
              </View>
              <View style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 0 }}>
                {item.value && (
                  <Text style={{ fontSize: 12.5, color: colors.fgSecondary }}>{item.value}</Text>
                )}
                {item.badge !== undefined &&
                  (typeof item.badge === "number"
                    ? item.badge > 0
                    : String(item.badge).trim().length > 0) && (
                  <View
                    className="washi-mini-badge"
                    style={{
                      display: "flex",
                      minWidth: 18,
                      height: 18,
                      borderRadius: radius.full,
                      backgroundColor:
                        typeof item.badge === "number" ? colors.danger : colors.accentSoft,
                      paddingLeft: 6,
                      paddingRight: 6,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontSize: 10.5,
                        fontWeight: "600",
                        color:
                          typeof item.badge === "number" ? colors.accentFg : colors.accentSoftFg,
                      }}
                    >
                      {item.badge}
                    </Text>
                  </View>
                )}
                {item.onPress && (
                  <Text style={{ fontSize: 14, color: colors.fgMuted }}>›</Text>
                )}
              </View>
            </View>
          );

          return item.onPress ? (
            <Button
              key={item.id}
              onClick={item.onPress}
              style={{ display: "flex", width: "100%", textAlign: "left" }}
            >
              {inner}
            </Button>
          ) : (
            <View key={item.id}>{inner}</View>
          );
        })}
      </View>
    </View>
  );
}

/* ---------- MiniPopup (Bottom Drawer with Safe-Area Inset) ---------- */
export interface MiniPopupProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

export function MiniPopup({ open, onClose, title, children }: MiniPopupProps) {
  const { primitives, colors, radius, messages } = useWashiMini();
  const { View, Text, Button } = primitives;
  if (!open) return null;

  return (
    <View
      className="washi-mini-popup"
      style={{
        display: "flex",
        position: "fixed",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 50,
        flexDirection: "column",
        justifyContent: "flex-end",
        backgroundColor: colors.scrim,
      }}
    >
      <View onClick={onClose} style={{ flex: 1, width: "100%" }} />
      <View
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          borderTopLeftRadius: radius["2xl"],
          borderTopRightRadius: radius["2xl"],
          backgroundColor: colors.surface,
          overflow: "hidden",
          paddingBottom: "env(safe-area-inset-bottom, 12px)",
        }}
      >
        <View
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottomWidth: 1,
            borderBottomStyle: "solid",
            borderBottomColor: colors.separator,
            paddingLeft: 16,
            paddingRight: 12,
            paddingTop: 12,
            paddingBottom: 12,
          }}
        >
          <Text style={{ fontSize: 14.5, fontWeight: "600", color: colors.fg }}>
            {title ?? ""}
          </Text>
          <Button
            aria-label={messages.close}
            onClick={onClose}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 28,
              height: 28,
              borderRadius: radius.full,
            }}
          >
            <Text style={{ fontSize: 16, color: colors.fgMuted }}>×</Text>
          </Button>
        </View>
        <View style={{ padding: 16 }}>{children}</View>
      </View>
    </View>
  );
}
