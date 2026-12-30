"use client";

import { useState, type ReactNode } from "react";
import type { WashiTone } from "@washi/core";
import { useWashiApp } from "./primitives";

/* ---------- MobileShell (Zero-DOM Native-Compatible App Frame) ---------- */
export interface MobileShellProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  rightSlot?: ReactNode;
  bottomSlot?: ReactNode;
  framed?: boolean;
  children: ReactNode;
}

export function MobileShell({
  title,
  subtitle,
  onBack,
  rightSlot,
  bottomSlot,
  framed = true,
  children,
}: MobileShellProps) {
  const { primitives, colors, radius, isNative } = useWashiApp();
  const { View, Text, Pressable, ScrollView } = primitives;

  return (
    <View
      style={{
        backgroundColor: colors.canvas,
        overflow: "hidden",
        width: "100%",
        ...(framed && !isNative
          ? {
              maxWidth: 390,
              marginLeft: "auto",
              marginRight: "auto",
              borderRadius: 22,
              borderWidth: 1,
              borderStyle: "solid",
              borderColor: colors.border,
              boxShadow: "var(--w-shadow-paper)",
            }
          : { flex: 1, height: "100%", minHeight: 0 }),
      }}
    >
      <View
        style={{
          height: 48,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: colors.surface,
          borderBottomWidth: 1,
          borderBottomColor: colors.separator,
          borderStyle: "solid",
          paddingLeft: 12,
          paddingRight: 12,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flex: 1, minWidth: 0 }}>
          {onBack && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="返回上一页"
              onPress={onBack}
              style={{
                width: 44,
                height: 44,
                marginLeft: -8,
                borderRadius: radius.full,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 18, color: colors.fgSecondary }}>‹</Text>
            </Pressable>
          )}
          <View style={{ minWidth: 0, flex: 1 }}>
            <Text
              numberOfLines={1}
              style={{ fontSize: 14.5, fontWeight: "500", color: colors.fg }}
            >
              {title}
            </Text>
            {subtitle && (
              <Text numberOfLines={1} style={{ fontSize: 11, color: colors.fgMuted }}>
                {subtitle}
              </Text>
            )}
          </View>
        </View>
        {rightSlot && (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>{rightSlot}</View>
        )}
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 14, gap: 12 }}
      >
        {children}
      </ScrollView>

      {bottomSlot && (
        <View
          style={{
            backgroundColor: colors.surface,
            borderTopWidth: 1,
            borderTopColor: colors.separator,
            borderStyle: "solid",
            padding: 8,
          }}
        >
          {bottomSlot}
        </View>
      )}
    </View>
  );
}

/* ---------- MobileListGroup (Grouped Settings / Cell List) ---------- */
export interface MobileListItem {
  id: string;
  label: string;
  description?: string;
  value?: ReactNode;
  icon?: ReactNode;
  onPress?: () => void;
}

export interface MobileListGroupProps {
  title?: string;
  items: MobileListItem[];
}

export function MobileListGroup({ title, items }: MobileListGroupProps) {
  const { primitives, colors, radius, shadow, isNative } = useWashiApp();
  const { View, Text, Pressable } = primitives;

  return (
    <View style={{ gap: 6 }}>
      {title && (
        <Text style={{ paddingLeft: 4, fontSize: 11.5, fontWeight: "500", color: colors.fgMuted }}>
          {title}
        </Text>
      )}
      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderStyle: "solid",
          borderColor: colors.border,
          overflow: "hidden",
          ...(isNative ? shadow.paper : { boxShadow: "var(--w-shadow-paper)" }),
        }}
      >
        {items.map((item, idx) => {
          const content = (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                paddingLeft: 14,
                paddingRight: 14,
                paddingTop: 10,
                paddingBottom: 10,
                borderTopWidth: idx > 0 ? 1 : 0,
                borderTopColor: colors.separator,
                borderStyle: "solid",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1, minWidth: 0 }}>
                {item.icon && (
                  <View
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: radius.sm,
                      backgroundColor: colors.fill,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {item.icon}
                  </View>
                )}
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text numberOfLines={1} style={{ fontSize: 13.5, fontWeight: "500", color: colors.fg }}>
                    {item.label}
                  </Text>
                  {item.description && (
                    <Text numberOfLines={1} style={{ fontSize: 11.5, color: colors.fgMuted }}>
                      {item.description}
                    </Text>
                  )}
                </View>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                {typeof item.value === "string" ? (
                  <Text style={{ fontSize: 12.5, color: colors.fgSecondary }}>{item.value}</Text>
                ) : (
                  item.value
                )}
                {item.onPress && (
                  <Text style={{ fontSize: 14, color: colors.fgMuted }}>›</Text>
                )}
              </View>
            </View>
          );

          return item.onPress ? (
            <Pressable key={item.id} onPress={item.onPress} style={{ width: "100%" }}>
              {content}
            </Pressable>
          ) : (
            <View key={item.id}>{content}</View>
          );
        })}
      </View>
    </View>
  );
}

/* ---------- SwipeCell (Touch / Tap-Reveal Action Row) ---------- */
export interface SwipeCellAction {
  id: string;
  label: string;
  tone?: "neutral" | "accent" | "danger";
  onPress: () => void;
}

export interface SwipeCellProps {
  title: string;
  subtitle?: string;
  actions: SwipeCellAction[];
}

export function SwipeCell({ title, subtitle, actions }: SwipeCellProps) {
  const { primitives, colors, radius, shadow, isNative } = useWashiApp();
  const { View, Text, Pressable } = primitives;
  const [revealed, setRevealed] = useState(false);

  const actionBg = {
    neutral: colors.fill,
    accent: colors.accent,
    danger: colors.danger,
  };
  const actionFg = {
    neutral: colors.fg,
    accent: colors.accentFg,
    danger: colors.accentFg,
  };

  return (
    <View
      style={{
        flexDirection: "row",
        overflow: "hidden",
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: colors.border,
        ...(isNative ? shadow.paper : { boxShadow: "var(--w-shadow-paper)" }),
      }}
    >
      <Pressable
        onPress={() => setRevealed((r) => !r)}
        style={{
          flex: 1,
          minWidth: 0,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingLeft: 14,
          paddingRight: 14,
          paddingTop: 10,
          paddingBottom: 10,
        }}
      >
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text numberOfLines={1} style={{ fontSize: 13.5, fontWeight: "500", color: colors.fg }}>
            {title}
          </Text>
          {subtitle && (
            <Text numberOfLines={1} style={{ fontSize: 11.5, color: colors.fgMuted }}>
              {subtitle}
            </Text>
          )}
        </View>
        <Text style={{ fontSize: 11, color: colors.fgMuted, marginLeft: 8 }}>
          {revealed ? "收起" : "操作 ›"}
        </Text>
      </Pressable>

      {revealed && (
        <View style={{ flexDirection: "row", alignItems: "stretch" }}>
          {actions.map((act) => {
            const tone = act.tone ?? "neutral";
            return (
              <Pressable
                key={act.id}
                onPress={() => {
                  act.onPress();
                  setRevealed(false);
                }}
                style={{
                  paddingLeft: 12,
                  paddingRight: 12,
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: actionBg[tone],
                }}
              >
                <Text style={{ fontSize: 12, fontWeight: "500", color: actionFg[tone] }}>
                  {act.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

/* ---------- PullToRefresh ---------- */
export interface PullToRefreshProps {
  onRefresh: () => void;
  refreshing?: boolean;
  lastUpdatedLabel?: string;
  children: ReactNode;
}

export function PullToRefresh({
  onRefresh,
  refreshing = false,
  lastUpdatedLabel = "刚刚更新",
  children,
}: PullToRefreshProps) {
  const { primitives, colors, radius } = useWashiApp();
  const { View, Text, Pressable } = primitives;

  return (
    <View style={{ gap: 8 }}>
      <Pressable
        onPress={onRefresh}
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          paddingTop: 6,
          paddingBottom: 6,
          borderRadius: radius.sm,
          borderWidth: 1,
          borderStyle: "dashed",
          borderColor: colors.separator,
          backgroundColor: colors.surfaceMuted,
        }}
      >
        <Text style={{ fontSize: 11.5, color: refreshing ? colors.accent : colors.fgMuted }}>
          {refreshing ? "↻ 正在刷新同步…" : `↻ 下拉或点击刷新 · ${lastUpdatedLabel}`}
        </Text>
      </Pressable>
      {children}
    </View>
  );
}

/* ---------- ResultView ---------- */
export interface ResultViewProps {
  tone?: WashiTone;
  title: string;
  description?: string;
  primaryActionLabel?: string;
  onPrimaryAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

export function ResultView({
  tone = "success",
  title,
  description,
  primaryActionLabel,
  onPrimaryAction,
  secondaryActionLabel,
  onSecondaryAction,
}: ResultViewProps) {
  const { primitives, colors, radius, shadow, isNative } = useWashiApp();
  const { View, Text, Pressable } = primitives;

  const badgeMap: Record<WashiTone, { bg: string; fg: string; glyph: string }> = {
    success: { bg: colors.successSoft, fg: colors.successFg, glyph: "✓" },
    warning: { bg: colors.warningSoft, fg: colors.warningFg, glyph: "!" },
    danger: { bg: colors.dangerSoft, fg: colors.dangerFg, glyph: "×" },
    accent: { bg: colors.accentSoft, fg: colors.accentSoftFg, glyph: "✓" },
    neutral: { bg: colors.fill, fg: colors.fgSecondary, glyph: "•" },
  };
  const b = badgeMap[tone];

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: radius.xl,
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: colors.border,
        paddingLeft: 20,
        paddingRight: 20,
        paddingTop: 22,
        paddingBottom: 22,
        alignItems: "center",
        gap: 10,
        ...(isNative ? shadow.paper : { boxShadow: "var(--w-shadow-paper)" }),
      }}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: radius.full,
          backgroundColor: b.bg,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ fontSize: 18, fontWeight: "600", color: b.fg }}>{b.glyph}</Text>
      </View>

      <View style={{ alignItems: "center", gap: 4 }}>
        <Text style={{ fontSize: 15.5, fontWeight: "500", color: colors.fg }}>{title}</Text>
        {description && (
          <Text style={{ fontSize: 12.5, color: colors.fgSecondary, textAlign: "center" }}>
            {description}
          </Text>
        )}
      </View>

      {(primaryActionLabel || secondaryActionLabel) && (
        <View style={{ flexDirection: "row", gap: 8, width: "100%", marginTop: 4 }}>
          {secondaryActionLabel && (
            <Pressable
              onPress={onSecondaryAction}
              style={{
                flex: 1,
                height: 34,
                borderRadius: radius.sm,
                borderWidth: 1,
                borderStyle: "solid",
                borderColor: colors.border,
                backgroundColor: colors.surface,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 12.5, fontWeight: "500", color: colors.fg }}>
                {secondaryActionLabel}
              </Text>
            </Pressable>
          )}
          {primaryActionLabel && (
            <Pressable
              onPress={onPrimaryAction}
              style={{
                flex: 1,
                height: 34,
                borderRadius: radius.sm,
                backgroundColor: colors.accent,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 12.5, fontWeight: "500", color: colors.accentFg }}>
                {primaryActionLabel}
              </Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

/* ---------- Native-Compatible BottomTabBar & ActionSheet ---------- */
export interface BottomTabItem {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: number | string;
}

export interface BottomTabBarProps {
  items: BottomTabItem[];
  activeId: string;
  onChange: (id: string) => void;
}

export function BottomTabBar({ items, activeId, onChange }: BottomTabBarProps) {
  const { primitives, colors, radius, isNative } = useWashiApp();
  const { View, Text, Pressable } = primitives;

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel="底部导航"
      style={{
        flexDirection: "row",
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        padding: 4,
      }}
    >
      {items.map((item) => {
        const active = item.id === activeId;
        const showBadge =
          item.badge !== undefined &&
          (typeof item.badge === "number" ? item.badge > 0 : String(item.badge).trim().length > 0);
        return (
          <Pressable
            key={item.id}
            accessibilityRole="tab"
            accessibilityLabel={item.label}
            accessibilityState={{ selected: active }}
            onPress={() => onChange(item.id)}
            style={{
              flex: 1,
              position: "relative",
              alignItems: "center",
              justifyContent: "center",
              gap: 2,
              paddingTop: 4,
              paddingBottom: 4,
              borderRadius: radius.sm,
            }}
          >
            <View
              style={
                isNative
                  ? { alignItems: "center", justifyContent: "center" }
                  : { color: active ? colors.accent : colors.fgMuted }
              }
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
            {showBadge && (
              <View
                style={{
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
          </Pressable>
        );
      })}
    </View>
  );
}

export interface ActionSheetItem {
  id: string;
  label: string;
  description?: string;
  tone?: "default" | "danger";
  onPress?: () => void;
}

export interface ActionSheetProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  items: ActionSheetItem[];
  cancelLabel?: string;
}

export function ActionSheet({
  open,
  onClose,
  title,
  items,
  cancelLabel,
}: ActionSheetProps) {
  const { primitives, colors, radius, shadow, messages, isNative } = useWashiApp();
  const { View, Text, Pressable } = primitives;
  if (!open) return null;

  return (
    <View
      accessibilityRole={isNative ? undefined : "dialog"}
      accessibilityLabel={title ?? messages.actionMenu}
      style={{
        position: isNative ? "absolute" : "fixed",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 50,
        justifyContent: "flex-end",
        alignItems: "center",
        padding: 12,
        backgroundColor: colors.scrim,
      }}
    >
      <Pressable
        accessibilityLabel="关闭操作菜单"
        onPress={onClose}
        style={{
          position: "absolute",
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
        }}
      />
      <View style={{ width: "100%", maxWidth: 390, gap: 8, zIndex: 1 }}>
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: radius.xl,
            overflow: "hidden",
            ...(isNative ? shadow.overlay : { boxShadow: "var(--w-shadow-overlay)" }),
          }}
        >
          {title && (
            <View
              style={{
                paddingTop: 10,
                paddingBottom: 10,
                alignItems: "center",
                borderBottomWidth: 1,
                borderBottomColor: colors.separator,
                borderStyle: "solid",
              }}
            >
              <Text style={{ fontSize: 12, fontWeight: "500", color: colors.fgMuted }}>{title}</Text>
            </View>
          )}
          {items.map((item, idx) => (
            <Pressable
              key={item.id}
              onPress={() => {
                item.onPress?.();
                onClose();
              }}
              style={{
                alignItems: "center",
                paddingTop: 12,
                paddingBottom: 12,
                borderTopWidth: idx > 0 ? 1 : 0,
                borderTopColor: colors.separator,
                borderStyle: "solid",
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "500",
                  color: item.tone === "danger" ? colors.dangerFg : colors.fg,
                }}
              >
                {item.label}
              </Text>
              {item.description && (
                <Text style={{ fontSize: 11.5, color: colors.fgMuted, marginTop: 2 }}>
                  {item.description}
                </Text>
              )}
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={onClose}
          style={{
            height: 44,
            borderRadius: radius.xl,
            backgroundColor: colors.surface,
            alignItems: "center",
            justifyContent: "center",
            ...(isNative ? shadow.overlay : { boxShadow: "var(--w-shadow-overlay)" }),
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: "500", color: colors.fg }}>
            {cancelLabel ?? messages.cancel}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

/* ---------- MobileButton (RN-Safe 44px Touch Target Native Button) ---------- */
export interface MobileButtonProps {
  label: string;
  onPress?: () => void;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}

export function MobileButton({
  label,
  onPress,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  fullWidth = false,
}: MobileButtonProps) {
  const { primitives, colors, radius, messages } = useWashiApp();
  const { Pressable, Text } = primitives;
  const isDisabled = disabled || loading;

  const height = size === "sm" ? 36 : size === "lg" ? 48 : 44;
  const palette = {
    primary: { bg: colors.accent, fg: colors.accentFg, border: colors.accent },
    secondary: { bg: colors.surface, fg: colors.fg, border: colors.border },
    ghost: { bg: "transparent", fg: colors.fgSecondary, border: "transparent" },
    danger: { bg: colors.danger, fg: colors.accentFg, border: colors.danger },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={isDisabled}
      onPress={onPress}
      style={{
        height,
        width: fullWidth ? "100%" : undefined,
        paddingLeft: 16,
        paddingRight: 16,
        borderRadius: radius.sm,
        borderWidth: variant === "secondary" ? 1 : 0,
        borderStyle: "solid",
        borderColor: palette.border,
        backgroundColor: palette.bg,
        alignItems: "center",
        justifyContent: "center",
        opacity: isDisabled ? 0.55 : 1,
      }}
    >
      <Text style={{ fontSize: size === "sm" ? 13 : 14, fontWeight: "500", color: palette.fg }}>
        {loading ? messages.loading : label}
      </Text>
    </Pressable>
  );
}

/* ---------- MobileInput (RN-Safe Controlled Text Input) ---------- */
export interface MobileInputProps {
  label?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  error?: string;
  secureTextEntry?: boolean;
  disabled?: boolean;
}

export function MobileInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  secureTextEntry = false,
  disabled = false,
}: MobileInputProps) {
  const { primitives, colors, radius } = useWashiApp();
  const { View, Text, TextInput } = primitives;

  return (
    <View style={{ gap: 6, width: "100%" }}>
      {label && (
        <Text style={{ fontSize: 12.5, fontWeight: "500", color: colors.fg }}>{label}</Text>
      )}
      {TextInput ? (
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.fgMuted}
          secureTextEntry={secureTextEntry}
          editable={!disabled}
          accessibilityLabel={label ?? placeholder}
          style={{
            height: 44,
            borderRadius: radius.sm,
            borderWidth: 1,
            borderStyle: "solid",
            borderColor: error ? colors.danger : colors.border,
            backgroundColor: colors.surface,
            paddingLeft: 12,
            paddingRight: 12,
            fontSize: 14,
            color: colors.fg,
            opacity: disabled ? 0.55 : 1,
          }}
        />
      ) : (
        <View
          style={{
            height: 44,
            borderRadius: radius.sm,
            borderWidth: 1,
            borderStyle: "solid",
            borderColor: error ? colors.danger : colors.border,
            backgroundColor: colors.surface,
            paddingLeft: 12,
            paddingRight: 12,
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 14, color: value ? colors.fg : colors.fgMuted }}>
            {value || placeholder || ""}
          </Text>
        </View>
      )}
      {error && (
        <Text style={{ fontSize: 12, fontWeight: "500", color: colors.dangerFg }}>{error}</Text>
      )}
    </View>
  );
}

/* ---------- MobileCard & MobileBadge (RN Surface & Status Primitives) ---------- */
export interface MobileCardProps {
  title?: string;
  subtitle?: string;
  rightSlot?: ReactNode;
  children: ReactNode;
}

export function MobileCard({ title, subtitle, rightSlot, children }: MobileCardProps) {
  const { primitives, colors, radius, shadow, isNative } = useWashiApp();
  const { View, Text } = primitives;

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: radius.xl,
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: colors.border,
        padding: 14,
        gap: 10,
        ...(isNative ? shadow.paper : { boxShadow: "var(--w-shadow-paper)" }),
      }}
    >
      {(title || rightSlot) && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
            {title && (
              <Text numberOfLines={1} style={{ fontSize: 14.5, fontWeight: "600", color: colors.fg }}>
                {title}
              </Text>
            )}
            {subtitle && (
              <Text numberOfLines={1} style={{ fontSize: 12, color: colors.fgMuted }}>
                {subtitle}
              </Text>
            )}
          </View>
          {rightSlot}
        </View>
      )}
      {children}
    </View>
  );
}

export interface MobileBadgeProps {
  label: string | number;
  tone?: WashiTone;
}

export function MobileBadge({ label, tone = "neutral" }: MobileBadgeProps) {
  const { primitives, colors, radius } = useWashiApp();
  const { View, Text } = primitives;

  const toneMap: Record<WashiTone, { bg: string; fg: string }> = {
    neutral: { bg: colors.fill, fg: colors.fgSecondary },
    accent: { bg: colors.accentSoft, fg: colors.accentSoftFg },
    success: { bg: colors.successSoft, fg: colors.successFg },
    warning: { bg: colors.warningSoft, fg: colors.warningFg },
    danger: { bg: colors.dangerSoft, fg: colors.dangerFg },
  };
  const t = toneMap[tone];

  return (
    <View
      style={{
        alignSelf: "flex-start",
        borderRadius: radius.full,
        backgroundColor: t.bg,
        paddingLeft: 8,
        paddingRight: 8,
        paddingTop: 2,
        paddingBottom: 2,
      }}
    >
      <Text style={{ fontSize: 11.5, fontWeight: "500", color: t.fg }}>{label}</Text>
    </View>
  );
}
