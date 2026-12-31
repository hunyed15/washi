import type { ReactNode } from "react";
import { Bell, Magnifier } from "@gravity-ui/icons";
import { Avatar, Chip, cn } from "@washi/web/core";

export interface ShellNavItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
  group?: string;
}

export interface ShellTopTab {
  id: string;
  label: string;
  icon?: ReactNode;
}

export interface ConsoleShellProps {
  brand: ReactNode;
  brandBadge?: string;
  /**
   * All variants are luminous light-mode first (never black sidebars in light mode):
   * - "board": BoardUI Pro floating soft-gray inset sidebar + sculpted cobalt active pill on pure white canvas
   * - "hero": HeroUI Pro floating airy inset sidebar + elevated pure-white active pill
   * - "gov-blue": Chinese Gov bright-blue top bar + floating sky-blue inset sidebar
   * - "default": Alias of "board"
   */
  variant?: "default" | "board" | "hero" | "gov-blue";
  topTabs?: ShellTopTab[];
  activeTopTab?: string;
  onTopTabChange?: (id: string) => void;
  sidebarItems?: ShellNavItem[];
  activeNav?: string;
  onNavChange?: (id: string) => void;
  sidebarFooter?: ReactNode;
  sidebarWidth?: string;
  headerLeft?: ReactNode;
  headerRight?: ReactNode;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (v: string) => void;
  userName?: string;
  notificationCount?: number;
  statusLeft?: ReactNode;
  statusRight?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Luminous Daylight Floating-Inset Shell (BoardUI Pro × HeroUI Pro architecture).
 * Pure white outer stage + detached rounded-20px soft-gray inset sidebar + generous breathing room.
 * Automatically adapts cleanly when global dark mode is enabled, never forces dark slabs in light mode.
 */
export function ConsoleShell({
  brand,
  brandBadge,
  variant = "board",
  topTabs,
  activeTopTab,
  onTopTabChange,
  sidebarItems,
  activeNav,
  onNavChange,
  sidebarFooter,
  sidebarWidth = "w-[220px]",
  headerLeft,
  headerRight,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  userName = "周予安",
  notificationCount,
  statusLeft,
  statusRight,
  children,
  className,
}: ConsoleShellProps) {
  const isGov = variant === "gov-blue";
  const isHero = variant === "hero";
  const hasSidebar = Boolean(sidebarItems && sidebarItems.length > 0);
  const groups = sidebarItems ? Array.from(new Set(sidebarItems.map((i) => i.group ?? ""))) : [];

  return (
    <div
      data-palette={isGov ? "gov-blue" : undefined}
      className={cn("flex h-full min-h-0 w-full flex-col bg-surface text-fg", className)}
    >
      {/* Gov-Blue keeps a bright top authority ribbon; Board/Hero modes put brand inside the inset sidebar */}
      {(isGov || !hasSidebar) && (
        <header
          className={cn(
            "flex h-13 shrink-0 items-center justify-between gap-3 px-4",
            isGov ? "w-gov-blue-header" : "border-b border-separator bg-surface"
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex shrink-0 items-center gap-2 font-semibold tracking-[-0.015em]">
              {brand}
              {brandBadge && (
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-medium",
                    isGov
                      ? "bg-accent-fg/18 text-accent-fg"
                      : "bg-canvas text-fg-secondary"
                  )}
                >
                  {brandBadge}
                </span>
              )}
            </div>
            {headerLeft && (
              <div
                className={cn(
                  "hidden items-center gap-2 pl-3 sm:flex",
                  isGov ? "border-l border-accent-fg/25" : "border-l border-separator"
                )}
              >
                {headerLeft}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {headerRight}
            {notificationCount !== undefined && (
              <span
                className={cn(
                  "relative inline-flex size-8 items-center justify-center rounded-[10px]",
                  isGov
                    ? "bg-accent-fg/14 text-accent-fg"
                    : "w-inner-tile text-fg-secondary"
                )}
              >
                <Bell className="size-3.5" />
                {notificationCount > 0 && (
                  <span className="w-num absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10.5px] font-semibold leading-none text-accent-fg">
                    {notificationCount}
                  </span>
                )}
              </span>
            )}
            {userName && <Avatar name={userName} size="xs" tone={isGov ? "neutral" : "accent"} />}
          </div>
        </header>
      )}

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Floating Light Inset Sidebar (BoardUI Pro × HeroUI Pro signature) */}
        {hasSidebar && sidebarItems && (
          <aside
            className={cn(
              "hidden shrink-0 flex-col p-2.5 md:flex",
              isGov ? "w-inset-sidebar-gov" : "w-inset-sidebar",
              sidebarWidth
            )}
          >
            {!isGov && (
              <div className="mb-2 flex items-center justify-between gap-2 px-1.5 pt-1 pb-1.5">
                <div className="flex min-w-0 items-center gap-2 font-semibold tracking-[-0.015em] text-fg">
                  {brand}
                </div>
                {brandBadge && (
                  <span className="w-inner-tile shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-medium text-fg-secondary">
                    {brandBadge}
                  </span>
                )}
              </div>
            )}

            <nav className="flex flex-1 flex-col gap-3 overflow-y-auto px-0.5 py-1">
              {groups.map((grp) => {
                const items = sidebarItems.filter((i) => (i.group ?? "") === grp);
                return (
                  <div key={grp || "default"}>
                    {grp && (
                      <div className="px-2.5 pb-1.5 text-[11px] font-medium text-fg-muted">
                        {grp}
                      </div>
                    )}
                    <div className="flex flex-col gap-1">
                      {items.map((item) => {
                        const active = item.id === activeNav;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => onNavChange?.(item.id)}
                            className={cn(
                              "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--w-radius-md)] px-3 py-2 text-left text-[13px] transition-[background-color,color] duration-[var(--w-dur-fast)]",
                              active
                                ? isHero
                                  ? "w-nav-pill-soft font-semibold text-fg"
                                  : "w-nav-pill-active font-medium"
                                : "text-fg-secondary hover:bg-surface-muted hover:text-fg"
                            )}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              {item.icon && (
                                <span
                                  className={cn(
                                    "shrink-0 [&_svg]:size-4",
                                    active
                                      ? isHero
                                        ? "text-accent"
                                        : "text-accent-soft-fg"
                                      : "text-fg-muted"
                                  )}
                                >
                                  {item.icon}
                                </span>
                              )}
                              <span className="truncate">{item.label}</span>
                            </span>
                            {item.badge !== undefined && (
                              <span
                                className={cn(
                                  "w-num rounded-full px-1.5 py-0.5 text-[11px] font-medium leading-none",
                                  active && !isHero
                                    ? "bg-accent/15 text-accent-soft-fg"
                                    : "bg-surface-muted text-fg-secondary"
                                )}
                              >
                                {item.badge}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </nav>

            {sidebarFooter && (
              <div className="w-inner-tile mt-2 px-3 py-2 text-[11.5px] text-fg-secondary">
                {sidebarFooter}
              </div>
            )}
          </aside>
        )}

        {/* Open Pure-White Main Content Stage */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-surface">
          {!isGov && hasSidebar && (
            <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-5">
              <div className="flex min-w-0 items-center gap-2.5">
                {topTabs && topTabs.length > 0 && (
                  <nav className="hidden items-center gap-1 rounded-[var(--w-radius-md)] bg-surface-muted p-1 lg:flex">
                    {topTabs.map((tab) => {
                      const isActive = tab.id === activeTopTab;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => onTopTabChange?.(tab.id)}
                          className={cn(
                            "flex cursor-pointer items-center gap-1.5 rounded-[var(--w-radius-sm)] px-3 py-1 text-[12.5px] font-medium transition-[background-color,color] duration-[var(--w-dur-fast)]",
                            isActive
                              ? "w-nav-pill-soft text-fg"
                              : "text-fg-secondary hover:text-fg"
                          )}
                        >
                          {tab.icon && <span className="[&_svg]:size-3.5">{tab.icon}</span>}
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </nav>
                )}
                {headerLeft && <div className="hidden items-center gap-2 sm:flex">{headerLeft}</div>}
              </div>

              <div className="flex items-center gap-2">
                {onSearchChange && (
                  <label className="relative hidden items-center md:flex">
                    <Magnifier className="pointer-events-none absolute left-3 size-3.5 text-fg-muted" />
                    <input
                      type="search"
                      value={searchValue ?? ""}
                      onChange={(e) => onSearchChange(e.target.value)}
                      placeholder={searchPlaceholder ?? "快速搜索…"}
                      className="h-8 w-48 rounded-[var(--w-radius-md)] border border-border-strong bg-surface pr-3 pl-8 text-[12.5px] text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
                    />
                  </label>
                )}
                {headerRight}
                {notificationCount !== undefined && (
                  <span className="w-inner-tile relative inline-flex size-8 items-center justify-center rounded-[10px] text-fg-secondary">
                    <Bell className="size-3.5" />
                    {notificationCount > 0 && (
                      <span className="w-num absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10.5px] font-semibold leading-none text-accent-fg">
                        {notificationCount}
                      </span>
                    )}
                  </span>
                )}
                {userName && <Avatar name={userName} size="xs" tone="accent" />}
              </div>
            </header>
          )}

          <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-canvas">{children}</main>
        </div>
      </div>

      {(statusLeft || statusRight) && (
        <footer className="flex h-7 shrink-0 items-center justify-between border-t border-separator bg-surface px-4 text-[11px] text-fg-muted">
          <div className="flex items-center gap-3">{statusLeft}</div>
          <div className="flex items-center gap-3">{statusRight}</div>
        </footer>
      )}
    </div>
  );
}

/**
 * Clean luminous stage frame for Route B Mobile App & Mini App templates.
 */
export function MobileDeviceStage({
  platformLabel,
  packageName,
  title,
  summary,
  capabilities,
  controls,
  isThumb = false,
  children,
}: {
  platformLabel: string;
  packageName: string;
  title: string;
  summary: string;
  capabilities: string[];
  controls?: ReactNode;
  isThumb?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full min-h-0 w-full items-center justify-center overflow-y-auto bg-canvas p-4 md:p-6">
      <div
        className={cn(
          "flex w-full max-w-[1040px] flex-col items-center justify-center gap-6 lg:flex-row lg:items-start",
          isThumb && "lg:items-center"
        )}
      >
        {/* 390px Authentic Mobile Viewport */}
        <div className="w-raised flex h-[676px] w-full max-w-[390px] shrink-0 flex-col overflow-hidden rounded-[32px] border border-border bg-surface p-2">
          <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-[24px] border border-separator bg-canvas">
            <div className="flex h-7 shrink-0 items-center justify-between bg-surface px-4 text-[11px] font-medium text-fg">
              <span className="w-num">09:41</span>
              <span className="h-3.5 w-16 rounded-full bg-fg/10" aria-hidden="true" />
              <span className="w-num text-fg-muted">5G · 92%</span>
            </div>
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">{children}</div>
            <div className="flex h-4 shrink-0 items-center justify-center bg-surface">
              <span className="h-1 w-24 rounded-full bg-fg/20" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Engineering Companion Context */}
        <div className="hidden min-w-0 max-w-[380px] flex-1 flex-col gap-4 pt-2 lg:flex">
          <div className="flex items-center gap-2">
            <Chip tone="accent" size="xs">
              {platformLabel}
            </Chip>
            <code className="w-inner-tile rounded-[6px] px-2 py-0.5 font-mono text-[11.5px] text-fg-secondary">
              {packageName}
            </code>
          </div>
          <div className="flex flex-col gap-1.5">
            <h2 className="text-[19px] font-semibold tracking-[-0.02em] text-fg">{title}</h2>
            <p className="text-[13.5px] leading-[21px] text-fg-secondary">{summary}</p>
          </div>
          <div className="flex flex-col gap-2 border-t border-separator pt-3">
            <div className="text-[12px] font-semibold text-fg">交互与工程特性</div>
            <ul className="flex flex-col gap-1.5 text-[12.5px] text-fg-secondary">
              {capabilities.map((cap) => (
                <li key={cap} className="flex items-start gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </div>
          {controls && (
            <div className="flex flex-col gap-2 border-t border-separator pt-3">{controls}</div>
          )}
        </div>
      </div>
    </div>
  );
}
