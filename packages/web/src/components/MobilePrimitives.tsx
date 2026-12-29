"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "../utils";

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
  className?: string;
}

export function BottomTabBar({
  items,
  activeId,
  onChange,
  className,
}: BottomTabBarProps) {
  return (
    <nav
      aria-label="底部导航"
      className={cn("w-paper grid w-full rounded-[12px] px-2 py-1.5", className)}
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={active ? "page" : undefined}
            onClick={() => onChange(item.id)}
            className={cn(
              "w-touch-target relative flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[8px] py-1 text-[11px] transition-colors",
              active ? "font-medium text-accent-soft-fg" : "text-fg-muted hover:text-fg"
            )}
          >
            <span className="[&_svg]:size-4">{item.icon}</span>
            <span>{item.label}</span>
            {item.badge !== undefined && Number(item.badge) > 0 && (
              <span className="w-num absolute top-0.5 right-1/4 flex min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[11px] leading-[15px] font-medium text-accent-fg">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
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
  cancelLabel = "取消",
}: ActionSheetProps) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title ?? "操作菜单"}
      className="fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center"
    >
      <button
        type="button"
        aria-label="关闭操作面板"
        onClick={onClose}
        className="fixed inset-0 bg-[var(--w-scrim)] backdrop-blur-[2px]"
      />
      <div className="relative z-10 flex w-full max-w-[390px] flex-col gap-2">
        <div className="w-overlay overflow-hidden rounded-[14px]">
          {title && (
            <div className="border-b border-separator px-4 py-2.5 text-center text-[12px] font-medium text-fg-muted">
              {title}
            </div>
          )}
          <div className="divide-y divide-separator">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  item.onPress?.();
                  onClose();
                }}
                className="flex w-full cursor-pointer flex-col items-center px-4 py-3 text-center transition-colors hover:bg-surface-muted/60"
              >
                <span
                  className={cn(
                    "text-[14px] font-medium",
                    item.tone === "danger" ? "text-danger-fg" : "text-fg"
                  )}
                >
                  {item.label}
                </span>
                {item.description && (
                  <span className="mt-0.5 text-[11.5px] text-fg-muted">{item.description}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-overlay h-11 w-full cursor-pointer rounded-[14px] text-[14px] font-medium text-fg transition-colors hover:bg-surface-muted"
        >
          {cancelLabel}
        </button>
      </div>
    </div>,
    document.body
  );
}
