"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Magnifier, Minus, Plus, Xmark } from "@gravity-ui/icons";
import { cn } from "@washi/web";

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
          className="inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-separator bg-surface px-1 font-mono text-[11px] font-medium text-fg-secondary"
        >
          {k}
        </kbd>
      ))}
    </span>
  );
}

/* ---------- WindowTitlebar (Tauri / Electron Frameless Drag-Region Bar) ---------- */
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
  rightSlot,
  className,
}: WindowTitlebarProps) {
  return (
    <header
      data-tauri-drag-region=""
      className={cn(
        "flex h-11 w-full items-center justify-between gap-3 border-b border-separator bg-surface px-3.5 select-none",
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        {platform === "macos" && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="关闭窗口"
              onClick={onClose}
              className="size-2.5 cursor-pointer rounded-full bg-danger/85 transition-opacity hover:opacity-100"
            />
            <button
              type="button"
              aria-label="最小化窗口"
              onClick={onMinimize}
              className="size-2.5 cursor-pointer rounded-full bg-warning/85 transition-opacity hover:opacity-100"
            />
            <button
              type="button"
              aria-label="切换全屏"
              onClick={onMaximize}
              className="size-2.5 cursor-pointer rounded-full bg-success/85 transition-opacity hover:opacity-100"
            />
          </div>
        )}
        <div data-tauri-drag-region="" className="flex min-w-0 items-center gap-2">
          <span className="truncate text-[13px] font-medium text-fg">{title}</span>
          {subtitle && (
            <span className="shrink-0 whitespace-nowrap rounded-[5px] bg-fill px-1.5 py-0.5 font-mono text-[11px] text-fg-muted">
              {subtitle}
            </span>
          )}
        </div>
      </div>

      {onSearchClick && (
        <button
          type="button"
          onClick={onSearchClick}
          className="hidden h-7 w-56 shrink-0 cursor-pointer items-center justify-between rounded-[8px] border border-separator bg-surface-muted/60 px-2.5 text-[12px] text-fg-muted transition-colors hover:bg-fill sm:flex"
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <Magnifier className="size-3.5 shrink-0" />
            <span className="truncate">{searchPlaceholder}</span>
          </span>
          <ShortcutBadge keys={shortcutKeys} />
        </button>
      )}

      <div className="flex items-center gap-2">
        {rightSlot}
        {platform === "windows" && (
          <div className="ml-1 flex items-center gap-1 text-fg-muted">
            <button
              type="button"
              aria-label="最小化窗口"
              onClick={onMinimize}
              className="flex size-6 cursor-pointer items-center justify-center rounded-[5px] hover:bg-fill"
            >
              <Minus className="size-3" />
            </button>
            <button
              type="button"
              aria-label="最大化窗口"
              onClick={onMaximize}
              className="flex size-6 cursor-pointer items-center justify-center rounded-[5px] text-[11px] hover:bg-fill"
            >
              □
            </button>
            <button
              type="button"
              aria-label="关闭窗口"
              onClick={onClose}
              className="flex size-6 cursor-pointer items-center justify-center rounded-[5px] hover:bg-danger-soft hover:text-danger-fg"
            >
              <Xmark className="size-3" />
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
  return (
    <aside
      aria-label="桌面主导航"
      className={cn(
        "flex w-14 shrink-0 flex-col items-center justify-between border-r border-separator bg-surface-muted/40 py-2.5",
        className
      )}
    >
      <div className="flex flex-col items-center gap-1.5">
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              title={item.label}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              onClick={() => onChange(item.id)}
              className={cn(
                "relative flex size-9 cursor-pointer items-center justify-center rounded-[9px] transition-colors [&_svg]:size-4",
                active
                  ? "bg-accent text-accent-fg shadow-field"
                  : "text-fg-muted hover:bg-fill hover:text-fg"
              )}
            >
              {item.icon}
              {item.badge !== undefined && Number(item.badge) > 0 && (
                <span className="w-num absolute -top-0.5 -right-0.5 flex min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[11px] leading-[15px] font-medium text-accent-fg">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {footerSlot && <div className="flex flex-col items-center gap-1.5">{footerSlot}</div>}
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
  return (
    <div
      role="tablist"
      aria-label="工作区标签"
      className={cn(
        "flex h-9 w-full items-center gap-1 overflow-x-auto border-b border-separator bg-surface-muted/30 px-2",
        className
      )}
    >
      {tabs.map((tab) => {
        const active = tab.id === activeId;
        return (
          <div
            key={tab.id}
            className={cn(
              "group flex h-7 max-w-[180px] shrink-0 items-center gap-1.5 rounded-[7px] px-2.5 text-[12px] transition-colors",
              active
                ? "bg-surface font-medium text-fg shadow-field"
                : "text-fg-secondary hover:bg-fill hover:text-fg"
            )}
          >
            <button
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelect(tab.id)}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left"
            >
              {tab.icon && (
                <span className="shrink-0 text-fg-muted [&_svg]:size-3.5">{tab.icon}</span>
              )}
              <span className="truncate">{tab.title}</span>
              {tab.dirty && (
                <span aria-label="未保存" className="size-1.5 shrink-0 rounded-full bg-accent" />
              )}
            </button>
            {onClose && (
              <button
                type="button"
                aria-label={`关闭 ${tab.title}`}
                onClick={() => onClose(tab.id)}
                className="cursor-pointer rounded-[4px] p-0.5 text-fg-muted opacity-70 hover:bg-fill hover:text-fg hover:opacity-100"
              >
                <Xmark className="size-3" />
              </button>
            )}
          </div>
        );
      })}

      {onNewTab && (
        <button
          type="button"
          aria-label="新建标签页"
          onClick={onNewTab}
          className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] text-fg-muted hover:bg-fill hover:text-fg"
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
  defaultLeftPercent?: number;
  minLeftPercent?: number;
  maxLeftPercent?: number;
  onResize?: (leftPercent: number) => void;
  className?: string;
}

export function SplitPane({
  left,
  right,
  defaultLeftPercent = 34,
  minLeftPercent = 20,
  maxLeftPercent = 70,
  onResize,
  className,
}: SplitPaneProps) {
  const [ratio, setRatio] = useState(defaultLeftPercent);
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const clamp = (next: number) => Math.max(minLeftPercent, Math.min(maxLeftPercent, next));

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0) return;
      const pct = clamp(Math.round(((e.clientX - rect.left) / rect.width) * 100));
      setRatio(pct);
      onResize?.(pct);
    };
    const onUp = () => setDragging(false);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [dragging, minLeftPercent, maxLeftPercent, onResize]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "flex min-h-0 w-full flex-col overflow-hidden md:flex-row",
        dragging && "select-none",
        className
      )}
    >
      <div
        style={{ flexBasis: `${ratio}%` }}
        className="min-w-0 shrink-0 overflow-auto border-b border-separator p-3 md:border-r-0 md:border-b-0"
      >
        {left}
      </div>

      <div
        role="separator"
        tabIndex={0}
        aria-orientation="vertical"
        aria-label="调整分栏宽度"
        aria-valuemin={minLeftPercent}
        aria-valuemax={maxLeftPercent}
        aria-valuenow={ratio}
        onPointerDown={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDoubleClick={() => {
          setRatio(defaultLeftPercent);
          onResize?.(defaultLeftPercent);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            const next = clamp(ratio + 4);
            setRatio(next);
            onResize?.(next);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            const next = clamp(ratio - 4);
            setRatio(next);
            onResize?.(next);
          }
        }}
        className={cn(
          "hidden w-1.5 shrink-0 cursor-col-resize items-center justify-center border-x border-separator bg-surface-muted/50 transition-colors hover:bg-accent/20 md:flex",
          dragging && "bg-accent/30"
        )}
      >
        <span className="h-6 w-0.5 rounded-full bg-border-strong" />
      </div>

      <div className="min-w-0 flex-1 overflow-auto p-3">{right}</div>
    </div>
  );
}

/* ---------- StatusBar (Desktop Bottom Telemetry Strip) ---------- */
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
        "flex h-7 w-full items-center justify-between gap-3 border-t border-separator bg-surface-muted/50 px-3 font-mono text-[11px] text-fg-muted",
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
