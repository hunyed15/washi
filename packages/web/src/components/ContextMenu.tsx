"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "../utils";
import { isTopOverlay, pushOverlay, removeOverlay, shouldSkipExitDelay } from "./overlayStack";

export interface ContextMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  shortcut?: string;
  tone?: "default" | "danger";
  disabled?: boolean;
  onSelect?: () => void;
}

export interface ContextMenuSection {
  id: string;
  title?: string;
  items: ContextMenuItem[];
}

export interface ContextMenuProps {
  sections: ContextMenuSection[];
  onAction?: (id: string) => void;
  children: ReactNode;
  className?: string;
}

const EXIT_MS = 110;

export function ContextMenu({ sections, onAction, children, className }: ContextMenuProps) {
  const overlayId = useId();
  const [anchor, setAnchor] = useState<{ x: number; y: number } | null>(null);
  const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);
  const [exiting, setExiting] = useState(false);
  const [zIndex, setZIndex] = useState(70);
  const [activeIdx, setActiveIdx] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const flatEnabled = useMemo(
    () => sections.flatMap((s) => s.items).filter((it) => !it.disabled),
    [sections]
  );

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const closeMenu = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    removeOverlay(overlayId);
    const restore = previousFocusRef.current;
    previousFocusRef.current = null;
    if (shouldSkipExitDelay()) {
      setAnchor(null);
      setCoords(null);
      setExiting(false);
      restore?.focus?.();
      return;
    }
    setExiting(true);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setAnchor(null);
      setCoords(null);
      setExiting(false);
      restore?.focus?.();
    }, EXIT_MS);
  };

  const handleContextMenu = (e: ReactMouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setExiting(false);
    setZIndex(pushOverlay(overlayId));
    setAnchor({ x: e.clientX, y: e.clientY });
    setCoords({ x: e.clientX, y: e.clientY });
    setActiveIdx(0);
  };

  // Clamp using real rendered menu size instead of hardcoded 224x240 guess
  useLayoutEffect(() => {
    if (!anchor || !menuRef.current || typeof window === "undefined") return;
    const rect = menuRef.current.getBoundingClientRect();
    const w = rect.width > 0 ? rect.width : 224;
    const h = rect.height > 0 ? rect.height : 220;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const x = Math.max(8, Math.min(anchor.x, Math.max(8, vw - w - 8)));
    const y = Math.max(8, Math.min(anchor.y, Math.max(8, vh - h - 8)));
    setCoords({ x, y });
    menuRef.current.focus();
  }, [anchor]);

  useEffect(() => () => removeOverlay(overlayId), [overlayId]);

  useEffect(() => {
    if (!anchor || exiting) return;
    const onOutsidePointer = (e: Event) => {
      if (!isTopOverlay(overlayId)) return;
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        closeMenu();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (!isTopOverlay(overlayId)) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu();
      } else if (e.key === "ArrowDown" && flatEnabled.length > 0) {
        e.preventDefault();
        setActiveIdx((i) => (i + 1) % flatEnabled.length);
      } else if (e.key === "ArrowUp" && flatEnabled.length > 0) {
        e.preventDefault();
        setActiveIdx((i) => (i - 1 + flatEnabled.length) % flatEnabled.length);
      } else if (e.key === "Home" && flatEnabled.length > 0) {
        e.preventDefault();
        setActiveIdx(0);
      } else if (e.key === "End" && flatEnabled.length > 0) {
        e.preventDefault();
        setActiveIdx(flatEnabled.length - 1);
      } else if ((e.key === "Enter" || e.key === " ") && flatEnabled[activeIdx]) {
        e.preventDefault();
        const picked = flatEnabled[activeIdx];
        picked.onSelect?.();
        onAction?.(picked.id);
        closeMenu();
      }
    };
    const onScroll = (e: Event) => {
      if (e.target instanceof Node && menuRef.current?.contains(e.target)) return;
      closeMenu();
    };

    const pointerEvt =
      typeof window !== "undefined" && "PointerEvent" in window ? "pointerdown" : "mousedown";
    document.addEventListener(pointerEvt, onOutsidePointer);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener(pointerEvt, onOutsidePointer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [anchor, exiting, flatEnabled, activeIdx, onAction, overlayId]);

  return (
    <>
      <div onContextMenu={handleContextMenu} className={cn("contents", className)}>
        {children}
      </div>

      {coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            tabIndex={-1}
            aria-label="上下文菜单"
            data-state={exiting ? "closed" : "open"}
            style={{ position: "fixed", top: coords.y, left: coords.x, zIndex }}
            className={cn(
              "w-overlay max-h-[min(360px,calc(100vh-16px))] w-56 overflow-y-auto rounded-[var(--w-radius-lg)] p-1.5 outline-none",
              exiting ? "w-popover-exit" : "w-popover-enter"
            )}
          >
            {sections.map((sec, sIdx) => (
              <div
                key={sec.id}
                className={cn(sIdx > 0 && "mt-1 border-t border-separator pt-1")}
              >
                {sec.title && (
                  <div className="px-2.5 py-1 text-[11px] font-medium text-fg-muted">
                    {sec.title}
                  </div>
                )}
                {sec.items.map((item) => {
                  const enabledIdx = flatEnabled.findIndex((f) => f.id === item.id);
                  const isActive = !item.disabled && enabledIdx === activeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitem"
                      disabled={item.disabled}
                      onMouseEnter={() => {
                        if (enabledIdx !== -1) setActiveIdx(enabledIdx);
                      }}
                      onClick={() => {
                        if (item.disabled) return;
                        item.onSelect?.();
                        onAction?.(item.id);
                        closeMenu();
                      }}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-[var(--w-radius-md)] px-2.5 py-1.5 text-left text-[12.5px] transition-colors",
                        item.disabled
                          ? "cursor-not-allowed opacity-45"
                          : "cursor-pointer",
                        item.tone === "danger"
                          ? isActive
                            ? "bg-danger-soft text-danger-fg"
                            : "text-danger-fg hover:bg-danger-soft"
                          : isActive
                            ? "bg-fill font-medium text-fg"
                            : "text-fg hover:bg-fill"
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        {item.icon && (
                          <span className="shrink-0 opacity-75 [&_svg]:size-3.5">{item.icon}</span>
                        )}
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.shortcut && (
                        <kbd className="shrink-0 rounded-[var(--w-radius-sm)] bg-surface-muted px-1.5 py-0.5 font-mono text-[11px] text-fg-muted">
                          {item.shortcut}
                        </kbd>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>,
          document.body
        )}
    </>
  );
}
