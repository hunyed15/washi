"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "../../utils";
import {
  isTopOverlay,
  lockBodyScroll,
  pushOverlay,
  removeOverlay,
  unlockBodyScroll,
} from "../overlayStack";
import { useWashi } from "../WashiProvider";
import { CommandMenu, type CommandItem } from "./CommandMenu";

export interface CommandDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CommandItem[];
  placeholder?: string;
  /** Listen globally for Cmd/Ctrl + shortcutKey (default "k") */
  enableShortcut?: boolean;
  shortcutKey?: string;
  /** Close automatically when a command item is selected (default true) */
  closeOnSelect?: boolean;
  title?: string;
  className?: string;
}

function getFocusableElements(root: HTMLElement): HTMLElement[] {
  return Array.from(
    root.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => !el.hasAttribute("inert") && el.offsetParent !== null);
}

export function CommandDialog({
  open,
  onOpenChange,
  items,
  placeholder,
  enableShortcut = true,
  shortcutKey = "k",
  closeOnSelect = true,
  title,
  className,
}: CommandDialogProps) {
  const { messages } = useWashi();
  const overlayId = useId();
  const [zIndex, setZIndex] = useState(60);
  const dialogRef = useRef<HTMLDivElement>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!enableShortcut) return;
    const onGlobalKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing) return;
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === shortcutKey.toLowerCase()) {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, [enableShortcut, shortcutKey, open, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    setZIndex(pushOverlay(overlayId));
    lockBodyScroll();

    const raf = window.requestAnimationFrame(() => {
      const input = dialogRef.current?.querySelector<HTMLInputElement>("input[role='combobox']");
      input?.focus();
    });

    const onKey = (e: KeyboardEvent) => {
      if (!isTopOverlay(overlayId)) return;
      if (e.key === "Escape") {
        // Respect CommandMenu clearing a non-empty query first
        if (e.defaultPrevented) return;
        e.preventDefault();
        e.stopPropagation();
        onOpenChange(false);
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = getFocusableElements(dialogRef.current);
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.cancelAnimationFrame(raf);
      removeOverlay(overlayId);
      unlockBodyScroll();
      window.removeEventListener("keydown", onKey);
      prevFocusRef.current?.focus?.();
    };
  }, [open, overlayId, onOpenChange]);

  const wrappedItems = useMemo(
    () =>
      closeOnSelect
        ? items.map((item) => ({
            ...item,
            onSelect: () => {
              item.onSelect?.();
              onOpenChange(false);
            },
          }))
        : items,
    [items, closeOnSelect, onOpenChange]
  );

  if (!open || typeof document === "undefined") return null;

  const shortcutHint = enableShortcut ? `⌘ / Ctrl + ${shortcutKey.toUpperCase()}` : "";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title ?? messages.commandListLabel}
      style={{ zIndex }}
      className="fixed inset-0 flex items-start justify-center px-4 pt-[12vh]"
    >
      <div
        aria-hidden="true"
        onClick={() => onOpenChange(false)}
        className="fixed inset-0 bg-[var(--w-scrim)] backdrop-blur-[2px]"
      />
      <div
        ref={dialogRef}
        className={cn("w-popover-enter relative z-10 w-full max-w-[540px]", className)}
      >
        <CommandMenu
          items={wrappedItems}
          placeholder={placeholder}
          shortcutHint={shortcutHint}
          onClose={() => onOpenChange(false)}
          className="shadow-overlay"
        />
      </div>
    </div>,
    document.body
  );
}
