"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Magnifier, Plus, Xmark } from "@gravity-ui/icons";
import { cn } from "@washi/web/core";

/* ---------- useGlobalShortcut (Cross-OS Desktop Hotkey Hook) ---------- */
export interface GlobalShortcutOptions {
  /** Enable/disable listener dynamically (default true) */
  enabled?: boolean;
  /** Allow firing while focus is inside input/textarea/contentEditable (default false) */
  allowInInput?: boolean;
  /** Call event.preventDefault() when matched (default true) */
  preventDefault?: boolean;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

/**
 * Normalizes desktop hotkeys across macOS (`metaKey`) and Windows/Linux (`ctrlKey`)
 * using `"Mod+K"`, `"Mod+Shift+P"`, `"Alt+1"`, `"Escape"`, etc.
 */
export function useGlobalShortcut(
  combo: string,
  handler: (event: KeyboardEvent) => void,
  options: GlobalShortcutOptions = {}
) {
  const { enabled = true, allowInInput = false, preventDefault = true } = options;
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;
    const normalized = combo.trim().toLowerCase();
    // Preserve trailing "+" in combos like "Mod++"
    const endsWithPlus = normalized.endsWith("++") || normalized === "+";
    const rawParts = endsWithPlus
      ? [...normalized.slice(0, -1).split("+").filter(Boolean), "+"]
      : normalized
          .split("+")
          .map((p) => p.trim())
          .filter(Boolean);
    const keyPart = rawParts[rawParts.length - 1];
    if (!keyPart) return;
    const mods = rawParts.slice(0, -1);
    const needMod = mods.includes("mod");
    const needCtrl = mods.includes("ctrl") || mods.includes("control");
    const needMeta = mods.includes("meta") || mods.includes("cmd");
    const needShift = mods.includes("shift");
    const needAlt = mods.includes("alt") || mods.includes("option");
    const isShiftedPunctuation = keyPart.length === 1 && !/[a-z0-9]/.test(keyPart);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.isComposing || e.defaultPrevented) return;
      if (!allowInInput && isEditableTarget(e.target)) return;
      const modPressed = e.metaKey || e.ctrlKey;
      if (needMod && !modPressed) return;
      if (!needMod && !needCtrl && !needMeta && (e.ctrlKey || e.metaKey)) return;
      if (needCtrl && !e.ctrlKey) return;
      if (needMeta && !e.metaKey) return;
      if (!isShiftedPunctuation && needShift !== e.shiftKey) return;
      if (needAlt !== e.altKey) return;
      if (e.key.toLowerCase() !== keyPart) return;
      if (preventDefault) e.preventDefault();
      handlerRef.current(e);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [combo, enabled, allowInInput, preventDefault]);
}

const dragRegionStyle = { WebkitAppRegion: "drag" } as CSSProperties;
const noDragRegionStyle = { WebkitAppRegion: "no-drag" } as CSSProperties;

/* ---------- ShortcutBadge ---------- */
export interface ShortcutBadgeProps {
  keys: string[];
  className?: string;
}

export function ShortcutBadge({ keys, className }: ShortcutBadgeProps) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)}>
      {keys.map((k, idx) => (
        <kbd
          key={`${k}-${idx}`}
          className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[var(--w-radius-xs)] border border-border bg-surface px-1 font-mono text-[10px] font-medium leading-none text-fg-secondary"
        >
          {k}
        </kbd>
      ))}
    </span>
  );
}

/* ---------- WindowTitlebar (Tauri / Electron Unified Native Chrome) ---------- */
export interface WindowTitlebarProps {
  title: string;
  subtitle?: string;
  platform?: "macos" | "windows";
  onSearchClick?: () => void;
  searchPlaceholder?: string;
  shortcutKeys?: string[];
  onMinimize?: () => void;
  onMaximize?: () => void;
  onClose?: () => void;
  leftSlot?: ReactNode;
  centerSlot?: ReactNode;
  rightSlot?: ReactNode;
  className?: string;
}

export function WindowTitlebar({
  title,
  subtitle,
  platform = "macos",
  onSearchClick,
  searchPlaceholder = "搜索命令、文件或工作区…",
  shortcutKeys = ["⌘", "K"],
  onMinimize,
  onMaximize,
  onClose,
  leftSlot,
  centerSlot,
  rightSlot,
  className,
}: WindowTitlebarProps) {
  return (
    <header
      data-tauri-drag-region=""
      style={dragRegionStyle}
      className={cn(
        "flex h-[38px] w-full shrink-0 items-center justify-between gap-2 border-b border-border bg-surface-muted/75 px-3 select-none",
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {platform === "macos" && (
          <div style={noDragRegionStyle} className="group/tl flex items-center gap-[7px] pr-1">
            <button
              type="button"
              aria-label="关闭窗口"
              onClick={onClose}
              className="w-focus-ring flex size-[11.5px] cursor-pointer items-center justify-center rounded-full bg-danger/90 ring-1 ring-inset ring-fg/15 transition-opacity"
            >
              <span className="text-[8px] font-bold leading-none text-fg/75 opacity-0 group-hover/tl:opacity-100">×</span>
            </button>
            <button
              type="button"
              aria-label="最小化窗口"
              onClick={onMinimize}
              className="w-focus-ring flex size-[11.5px] cursor-pointer items-center justify-center rounded-full bg-warning/90 ring-1 ring-inset ring-fg/15 transition-opacity"
            >
              <span className="text-[8px] font-bold leading-none text-fg/75 opacity-0 group-hover/tl:opacity-100">−</span>
            </button>
            <button
              type="button"
              aria-label="切换全屏"
              onClick={onMaximize}
              className="w-focus-ring flex size-[11.5px] cursor-pointer items-center justify-center rounded-full bg-success/90 ring-1 ring-inset ring-fg/15 transition-opacity"
            >
              <span className="text-[8px] font-bold leading-none text-fg/75 opacity-0 group-hover/tl:opacity-100">+</span>
            </button>
          </div>
        )}
        {leftSlot && (
          <div style={noDragRegionStyle} className="flex items-center gap-1">
            {leftSlot}
          </div>
        )}
        <div data-tauri-drag-region="" className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-[12.5px] font-semibold tracking-[-0.01em] text-fg">{title}</span>
          {subtitle && (
            <span className="hidden shrink-0 whitespace-nowrap font-mono text-[11px] text-fg-muted sm:inline">
              · {subtitle}
            </span>
          )}
        </div>
      </div>

      {centerSlot ? (
        <div style={noDragRegionStyle} className="flex min-w-0 items-center justify-center">
          {centerSlot}
        </div>
      ) : onSearchClick ? (
        <button
          type="button"
          style={noDragRegionStyle}
          onClick={onSearchClick}
          className="w-focus-ring hidden h-[26px] w-72 shrink-0 cursor-pointer items-center justify-between rounded-[var(--w-radius-sm)] border border-border bg-surface/90 px-2.5 text-[11.5px] text-fg-muted transition-colors hover:border-border-strong hover:text-fg sm:flex"
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <Magnifier className="size-3 shrink-0" />
            <span className="truncate">{searchPlaceholder}</span>
          </span>
          <ShortcutBadge keys={shortcutKeys} />
        </button>
      ) : null}

      <div style={noDragRegionStyle} className="flex items-center gap-1">
        {rightSlot}
        {platform === "windows" && (
          <div className="ml-1 flex items-center text-fg-muted">
            <button
              type="button"
              aria-label="最小化窗口"
              onClick={onMinimize}
              className="w-focus-ring flex h-[28px] w-8 cursor-pointer items-center justify-center rounded-[var(--w-radius-xs)] hover:bg-fill hover:text-fg"
            >
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                <path d="M1.5 5h7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
            </button>
            <button
              type="button"
              aria-label="最大化窗口"
              onClick={onMaximize}
              className="w-focus-ring flex h-[28px] w-8 cursor-pointer items-center justify-center rounded-[var(--w-radius-xs)] hover:bg-fill hover:text-fg"
            >
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                <rect
                  x="1.6"
                  y="1.6"
                  width="6.8"
                  height="6.8"
                  rx="0.9"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
              </svg>
            </button>
            <button
              type="button"
              aria-label="关闭窗口"
              onClick={onClose}
              className="w-focus-ring flex h-[28px] w-8 cursor-pointer items-center justify-center rounded-[var(--w-radius-xs)] hover:bg-danger hover:text-accent-fg"
            >
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true">
                <path
                  d="M2 2l6 6M8 2l-6 6"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

/* ---------- ActivityRail (Desktop Primary Icon Rail) ---------- */
export interface ActivityRailItem {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: number | string;
}

export interface ActivityRailProps {
  items: ActivityRailItem[];
  activeId: string;
  onChange: (id: string) => void;
  footerSlot?: ReactNode;
  className?: string;
}

export function ActivityRail({
  items,
  activeId,
  onChange,
  footerSlot,
  className,
}: ActivityRailProps) {
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIdx = Math.max(
    0,
    items.findIndex((item) => item.id === activeId)
  );

  const moveFocus = (idx: number) => {
    const target = items[idx];
    if (!target) return;
    onChange(target.id);
    btnRefs.current[idx]?.focus();
  };

  return (
    <aside
      aria-label="桌面主导航"
      className={cn(
        "flex w-11 shrink-0 flex-col items-center justify-between border-r border-border bg-surface-muted/65 py-2",
        className
      )}
    >
      <div className="flex w-full flex-col items-center gap-1">
        {items.map((item, idx) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              ref={(el) => {
                btnRefs.current[idx] = el;
              }}
              type="button"
              title={item.label}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              tabIndex={idx === activeIdx ? 0 : -1}
              onClick={() => onChange(item.id)}
              onKeyDown={(e) => {
                if (items.length === 0) return;
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  moveFocus((idx + 1) % items.length);
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  moveFocus((idx - 1 + items.length) % items.length);
                } else if (e.key === "Home") {
                  e.preventDefault();
                  moveFocus(0);
                } else if (e.key === "End") {
                  e.preventDefault();
                  moveFocus(items.length - 1);
                }
              }}
              className={cn(
                "w-focus-ring relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--w-radius-sm)] transition-colors [&_svg]:size-[15px]",
                active
                  ? "bg-surface text-fg shadow-field"
                  : "text-fg-muted hover:bg-surface/60 hover:text-fg"
              )}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-1.5 bottom-1.5 -left-[6px] w-[2px] rounded-r-full bg-accent"
                />
              )}
              {item.icon}
              {item.badge !== undefined &&
                (typeof item.badge === "number"
                  ? item.badge > 0
                  : String(item.badge).trim().length > 0) && (
                  <span className="w-num absolute -top-0.5 -right-0.5 flex min-w-3.5 items-center justify-center rounded-full bg-accent px-1 text-[9.5px] leading-[13px] font-semibold text-accent-fg">
                    {item.badge}
                  </span>
                )}
            </button>
          );
        })}
      </div>

      {footerSlot && <div className="flex flex-col items-center gap-1">{footerSlot}</div>}
    </aside>
  );
}

/* ---------- WorkbenchTabs (Multi-document Desktop Tab Strip) ---------- */
export interface WorkbenchTabItem {
  id: string;
  title: string;
  icon?: ReactNode;
  dirty?: boolean;
}

export interface WorkbenchTabsProps {
  tabs: WorkbenchTabItem[];
  activeId: string;
  onSelect: (id: string) => void;
  onClose?: (id: string) => void;
  onNewTab?: () => void;
  className?: string;
}

export function WorkbenchTabs({
  tabs,
  activeId,
  onSelect,
  onClose,
  onNewTab,
  className,
}: WorkbenchTabsProps) {
  const tabRefs = useRef<Array<HTMLDivElement | null>>([]);
  const activeIdx = Math.max(
    0,
    tabs.findIndex((t) => t.id === activeId)
  );

  const focusTab = (idx: number) => {
    const target = tabs[idx];
    if (!target) return;
    onSelect(target.id);
    tabRefs.current[idx]?.focus();
  };

  return (
    <div
      className={cn(
        "flex h-8 w-full shrink-0 items-stretch overflow-x-auto border-b border-border bg-surface-muted/65",
        className
      )}
    >
      <div role="tablist" aria-label="工作区标签" className="flex items-stretch">
        {tabs.map((tab, idx) => {
          const active = tab.id === activeId;
          return (
            <div
              key={tab.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              role="tab"
              aria-selected={active}
              aria-keyshortcuts={onClose ? "Delete" : undefined}
              tabIndex={idx === activeIdx ? 0 : -1}
              onClick={() => onSelect(tab.id)}
              onMouseDown={(e) => {
                if (e.button === 1 && onClose) {
                  e.preventDefault();
                }
              }}
              onAuxClick={(e) => {
                if (e.button === 1 && onClose) {
                  e.preventDefault();
                  onClose(tab.id);
                }
              }}
              onKeyDown={(e) => {
                if (tabs.length === 0) return;
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  focusTab((idx + 1) % tabs.length);
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  focusTab((idx - 1 + tabs.length) % tabs.length);
                } else if (e.key === "Home") {
                  e.preventDefault();
                  focusTab(0);
                } else if (e.key === "End") {
                  e.preventDefault();
                  focusTab(tabs.length - 1);
                } else if ((e.key === "Delete" || e.key === "Backspace") && onClose) {
                  e.preventDefault();
                  const nextIdx = idx < tabs.length - 1 ? idx + 1 : idx - 1;
                  if (nextIdx >= 0) tabRefs.current[nextIdx]?.focus();
                  onClose(tab.id);
                } else if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(tab.id);
                }
              }}
              className={cn(
                "w-focus-ring group relative flex h-full max-w-[192px] shrink-0 cursor-pointer items-center gap-1.5 border-r border-border px-3 text-[12px] select-none transition-colors",
                active
                  ? "bg-surface font-medium text-fg"
                  : "text-fg-secondary hover:bg-surface/50 hover:text-fg"
              )}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 right-0 left-0 h-[2px] bg-accent"
                />
              )}
              {tab.icon && (
                <span aria-hidden="true" className="shrink-0 text-fg-muted [&_svg]:size-3.5">
                  {tab.icon}
                </span>
              )}
              <span className="min-w-0 flex-1 truncate">{tab.title}</span>
              {tab.dirty && (
                <span
                  title="未保存"
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full bg-accent"
                />
              )}
              {onClose && (
                <span
                  title={`关闭 ${tab.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onClose(tab.id);
                  }}
                  className="cursor-pointer rounded-[var(--w-radius-xs)] p-0.5 text-fg-muted opacity-0 transition-opacity group-hover:opacity-80 hover:bg-fill hover:text-fg hover:opacity-100"
                >
                  <Xmark className="size-3" aria-hidden="true" />
                </span>
              )}
            </div>
          );
        })}
      </div>

      {onNewTab && (
        <button
          type="button"
          aria-label="新建标签页"
          onClick={onNewTab}
          className="w-focus-ring flex h-full w-8 shrink-0 cursor-pointer items-center justify-center text-fg-muted hover:bg-surface/50 hover:text-fg"
        >
          <Plus className="size-3.5" />
        </button>
      )}
    </div>
  );
}

/* ---------- SplitPane (True Pointer-Drag + Keyboard Resizable Desktop Pane) ---------- */
export interface SplitPaneProps {
  left: ReactNode;
  right: ReactNode;
  orientation?: "horizontal" | "vertical";
  defaultLeftPercent?: number;
  minLeftPercent?: number;
  maxLeftPercent?: number;
  onResize?: (leftPercent: number) => void;
  className?: string;
}

export function SplitPane({
  left,
  right,
  orientation = "horizontal",
  defaultLeftPercent = 34,
  minLeftPercent = 20,
  maxLeftPercent = 70,
  onResize,
  className,
}: SplitPaneProps) {
  const [ratio, setRatio] = useState(defaultLeftPercent);
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isVerticalStack = orientation === "vertical";

  const clamp = (next: number) => {
    const bounded = Math.max(minLeftPercent, Math.min(maxLeftPercent, next));
    return Math.round(bounded * 10) / 10;
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const raw = isVerticalStack
        ? rect.height > 0
          ? ((e.clientY - rect.top) / rect.height) * 100
          : ratio
        : rect.width > 0
          ? ((e.clientX - rect.left) / rect.width) * 100
          : ratio;
      const pct = clamp(raw);
      setRatio(pct);
      onResize?.(pct);
    };
    const onEnd = () => setDragging(false);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
    };
  }, [dragging, isVerticalStack, minLeftPercent, maxLeftPercent, onResize]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "flex min-h-0 w-full overflow-hidden",
        isVerticalStack ? "flex-col" : "flex-col md:flex-row",
        dragging && "select-none",
        className
      )}
    >
      <div
        style={{ flexBasis: `${ratio}%` }}
        className="min-h-0 min-w-0 shrink-0 overflow-hidden"
      >
        {left}
      </div>

      <div
        role="separator"
        tabIndex={0}
        aria-orientation={isVerticalStack ? "horizontal" : "vertical"}
        aria-label={isVerticalStack ? "调整分栏高度" : "调整分栏宽度"}
        aria-valuemin={minLeftPercent}
        aria-valuemax={maxLeftPercent}
        aria-valuenow={ratio}
        onPointerDown={(e) => {
          e.preventDefault();
          try {
            e.currentTarget.setPointerCapture?.(e.pointerId);
          } catch {
            // Synthetic / jsdom events may not have active pointerId
          }
          setDragging(true);
        }}
        onPointerUp={(e) => {
          try {
            e.currentTarget.releasePointerCapture?.(e.pointerId);
          } catch {
            // Ignore
          }
        }}
        onDoubleClick={() => {
          setRatio(defaultLeftPercent);
          onResize?.(defaultLeftPercent);
        }}
        onKeyDown={(e) => {
          const decKey = isVerticalStack ? "ArrowUp" : "ArrowLeft";
          const incKey = isVerticalStack ? "ArrowDown" : "ArrowRight";
          if (e.key === incKey) {
            e.preventDefault();
            const next = clamp(ratio + 4);
            setRatio(next);
            onResize?.(next);
          } else if (e.key === decKey) {
            e.preventDefault();
            const next = clamp(ratio - 4);
            setRatio(next);
            onResize?.(next);
          } else if (e.key === "Home") {
            e.preventDefault();
            setRatio(minLeftPercent);
            onResize?.(minLeftPercent);
          } else if (e.key === "End") {
            e.preventDefault();
            setRatio(maxLeftPercent);
            onResize?.(maxLeftPercent);
          }
        }}
        className={cn(
          "w-focus-ring group relative shrink-0 bg-border transition-colors hover:bg-accent",
          isVerticalStack
            ? "flex h-[1px] w-full cursor-row-resize"
            : "hidden h-full w-[1px] cursor-col-resize md:flex",
          dragging && "bg-accent"
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute z-10",
            isVerticalStack ? "-top-1 -bottom-1 right-0 left-0" : "top-0 bottom-0 -left-1 -right-1"
          )}
        />
      </div>

      <div className="min-h-0 min-w-0 flex-1 overflow-hidden">{right}</div>
    </div>
  );
}

/* ---------- StatusBar (Native Desktop 22px Telemetry Strip) ---------- */
export interface StatusBarProps {
  leftItems?: ReactNode[];
  rightItems?: ReactNode[];
  statusTone?: "success" | "warning" | "neutral";
  statusLabel?: string;
  className?: string;
}

const statusDotCls = {
  success: "bg-success",
  warning: "bg-warning",
  neutral: "bg-fg-muted",
};

export function StatusBar({
  leftItems = [],
  rightItems = [],
  statusTone = "success",
  statusLabel = "本地运行时就绪",
  className,
}: StatusBarProps) {
  return (
    <footer
      className={cn(
        "flex h-[22px] w-full shrink-0 items-center justify-between gap-3 border-t border-border bg-surface-muted/80 px-2.5 font-mono text-[10.5px] leading-none text-fg-muted select-none",
        className
      )}
    >
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center gap-1.5 text-fg-secondary">
          <span className={cn("size-1.5 rounded-full", statusDotCls[statusTone])} />
          <span>{statusLabel}</span>
        </span>
        {leftItems.map((item, idx) => (
          <span key={idx} className="inline-flex items-center gap-1">
            {item}
          </span>
        ))}
      </div>

      <div className="flex items-center gap-3">
        {rightItems.map((item, idx) => (
          <span key={idx} className="inline-flex items-center gap-1">
            {item}
          </span>
        ))}
      </div>
    </footer>
  );
}
