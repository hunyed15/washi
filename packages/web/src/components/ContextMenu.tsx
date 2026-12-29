"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "../utils";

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

export function ContextMenu({ sections, onAction, children, className }: ContextMenuProps) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  const flatEnabled = useMemo(
    () => sections.flatMap((s) => s.items).filter((it) => !it.disabled),
    [sections]
  );

  const handleContextMenu = (e: ReactMouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    const menuW = 224;
    const menuH = 240;
    const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
    const vh = typeof window !== "undefined" ? window.innerHeight : 800;
    const x = Math.max(8, Math.min(e.clientX, vw - menuW - 8));
    const y = Math.max(8, Math.min(e.clientY, vh - menuH - 8));
    setPos({ x, y });
    setActiveIdx(0);
  };

  useEffect(() => {
    if (!pos) return;
    const onPointer = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setPos(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setPos(null);
      } else if (e.key === "ArrowDown" && flatEnabled.length > 0) {
        e.preventDefault();
        setActiveIdx((i) => (i + 1) % flatEnabled.length);
      } else if (e.key === "ArrowUp" && flatEnabled.length > 0) {
        e.preventDefault();
        setActiveIdx((i) => (i - 1 + flatEnabled.length) % flatEnabled.length);
      } else if (e.key === "Enter" && flatEnabled[activeIdx]) {
        e.preventDefault();
        const picked = flatEnabled[activeIdx];
        picked.onSelect?.();
        onAction?.(picked.id);
        setPos(null);
      }
    };
    const onScroll = () => setPos(null);

    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll, true);
    };
  }, [pos, flatEnabled, activeIdx, onAction]);

  return (
    <>
      <div onContextMenu={handleContextMenu} className={cn("contents", className)}>
        {children}
      </div>

      {pos &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label="上下文菜单"
            style={{ position: "fixed", top: pos.y, left: pos.x, zIndex: 70 }}
            className="w-overlay w-popover-enter w-56 rounded-[12px] p-1.5"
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
                        setPos(null);
                      }}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-[7px] px-2.5 py-1.5 text-left text-[12.5px] transition-colors",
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
                        <kbd className="shrink-0 rounded-[4px] bg-surface-muted px-1.5 py-0.5 font-mono text-[11px] text-fg-muted">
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
