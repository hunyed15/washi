"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "@gravity-ui/icons";
import { cn } from "../utils";
import { FloatingPortal } from "./FloatingPortal";
import { useWashi } from "./WashiProvider";

export interface SplitButtonOption {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  tone?: "default" | "danger";
  disabled?: boolean;
  onSelect: () => void;
}

export interface SplitButtonProps {
  label: string;
  icon?: ReactNode;
  onPrimaryClick: () => void;
  options: SplitButtonOption[];
  variant?: "primary" | "secondary" | "ink";
  size?: "sm" | "md";
  disabled?: boolean;
  loading?: boolean;
  menuLabel?: string;
  className?: string;
}

export function SplitButton({
  label,
  icon,
  onPrimaryClick,
  options,
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  menuLabel,
  className,
}: SplitButtonProps) {
  const { messages } = useWashi();
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const groupRef = useRef<HTMLDivElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const enabledIndices = options
    .map((o, idx) => (o.disabled ? -1 : idx))
    .filter((i) => i !== -1);

  useEffect(() => {
    if (!open) return;
    const first = enabledIndices[0] ?? 0;
    setActiveIdx(first);
    const raf = window.requestAnimationFrame(() => {
      itemRefs.current[first]?.focus();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [open]);

  const surfaceCls =
    variant === "primary"
      ? "w-btn-primary"
      : variant === "ink"
        ? "w-btn-ink"
        : "w-btn-secondary";

  const dividerCls =
    variant === "secondary" ? "border-l border-border-strong" : "border-l border-current/20";

  const hCls = size === "sm" ? "h-[var(--w-h-sm)] text-[13px]" : "h-[var(--w-h-md)] text-[13.5px]";

  const moveFocus = (delta: 1 | -1) => {
    if (enabledIndices.length === 0) return;
    const curPos = enabledIndices.indexOf(activeIdx);
    const nextPos = (curPos + delta + enabledIndices.length) % enabledIndices.length;
    const nextIdx = enabledIndices[nextPos];
    setActiveIdx(nextIdx);
    itemRefs.current[nextIdx]?.focus();
  };

  return (
    <div ref={groupRef} className={cn("inline-flex items-stretch rounded-[var(--w-radius-md)]", className)}>
      <button
        type="button"
        disabled={disabled || loading}
        onClick={onPrimaryClick}
        className={cn(
          "w-focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-l-[8px] px-3.5 font-medium transition-[background-color,box-shadow,transform] duration-[var(--w-dur-fast)] ease-[var(--w-ease-out)] active:translate-y-[0.5px] disabled:cursor-not-allowed disabled:opacity-55",
          surfaceCls,
          hCls
        )}
      >
        {loading ? (
          <span
            aria-hidden="true"
            className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        ) : (
          icon && <span className="[&_svg]:size-3.5">{icon}</span>
        )}
        <span>{label}</span>
      </button>

      <button
        ref={menuTriggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={menuLabel ?? messages.openMenu}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
          } else if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen((v) => !v);
          }
        }}
        className={cn(
          "w-focus-ring inline-flex cursor-pointer items-center justify-center rounded-r-[8px] px-2 transition-[background-color,box-shadow,transform] duration-[var(--w-dur-fast)] ease-[var(--w-ease-out)] active:translate-y-[0.5px] disabled:cursor-not-allowed disabled:opacity-55",
          surfaceCls,
          dividerCls,
          hCls
        )}
      >
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-3.5 transition-transform duration-[var(--w-dur-fast)] ease-[var(--w-ease-out)]",
            open && "rotate-180"
          )}
        />
      </button>

      <FloatingPortal
        open={open}
        anchorRef={groupRef}
        onClose={() => {
          setOpen(false);
          menuTriggerRef.current?.focus();
        }}
        placement="bottom-end"
        minWidth={200}
        className="rounded-[var(--w-radius-lg)] p-1"
      >
        <div
          role="menu"
          aria-label={menuLabel ?? messages.openMenu}
          className="flex flex-col gap-0.5"
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              moveFocus(1);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              moveFocus(-1);
            } else if (e.key === "Home" && enabledIndices[0] !== undefined) {
              e.preventDefault();
              setActiveIdx(enabledIndices[0]);
              itemRefs.current[enabledIndices[0]]?.focus();
            } else if (e.key === "End" && enabledIndices.length > 0) {
              e.preventDefault();
              const last = enabledIndices[enabledIndices.length - 1];
              setActiveIdx(last);
              itemRefs.current[last]?.focus();
            } else if (e.key === "Tab") {
              setOpen(false);
            }
          }}
        >
          {options.map((opt, idx) => (
            <button
              key={opt.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              role="menuitem"
              disabled={opt.disabled}
              tabIndex={idx === activeIdx ? 0 : -1}
              onClick={() => {
                opt.onSelect();
                setOpen(false);
                menuTriggerRef.current?.focus();
              }}
              className={cn(
                "w-focus-ring flex w-full cursor-pointer items-start gap-2 rounded-[var(--w-radius-md)] px-2.5 py-2 text-left text-[12.5px] transition-colors disabled:cursor-not-allowed disabled:opacity-45",
                opt.tone === "danger"
                  ? "text-danger-fg hover:bg-danger-soft"
                  : "text-fg hover:bg-fill"
              )}
            >
              {opt.icon && <span className="mt-0.5 shrink-0 [&_svg]:size-3.5">{opt.icon}</span>}
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{opt.label}</span>
                {opt.description && (
                  <span className="mt-0.5 block text-[11.5px] text-fg-muted">
                    {opt.description}
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>
      </FloatingPortal>
    </div>
  );
}
