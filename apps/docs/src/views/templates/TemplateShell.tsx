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

export interface ConsoleShellProps {
  brand: ReactNode;
  brandBadge?: string;
  variant?: "default" | "gov-blue";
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
 * High-precision enterprise console shell shared across Middle Platform, Admin, SaaS & CRM templates.
 * Restrained 48px header, clean 1px hairlines, optional gov-blue WCAG AA surface variant.
 */
export function ConsoleShell({
  brand,
  brandBadge,
  variant = "default",
  sidebarItems,
  activeNav,
  onNavChange,
  sidebarFooter,
  sidebarWidth = "w-[208px]",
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
  const groups = sidebarItems ? Array.from(new Set(sidebarItems.map((i) => i.group ?? ""))) : [];

  return (
    <div
      data-palette={isGov ? "gov-blue" : undefined}
      className={cn("flex h-full min-h-0 w-full flex-col bg-canvas text-fg", className)}
    >
      <header
        className={cn(
          "flex h-12 shrink-0 items-center justify-between gap-3 px-4",
          isGov ? "w-gov-blue-header" : "border-b border-border bg-surface"
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex items-center gap-2 font-semibold tracking-[-0.015em]">
            {brand}
            {brandBadge && (
              <span
                className={cn(
                  "rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium",
                  isGov
                    ? "bg-fg/20 text-accent-fg"
                    : "border border-border bg-surface-muted text-fg-muted"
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
                isGov ? "border-l border-accent-fg/25" : "border-l border-border"
              )}
            >
              {headerLeft}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {onSearchChange && (
            <label className="relative hidden items-center md:flex">
              <Magnifier
                className={cn(
                  "pointer-events-none absolute left-2.5 size-3.5",
                  isGov ? "text-accent-fg/80" : "text-fg-muted"
                )}
              />
              <input
                type="search"
                value={searchValue ?? ""}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder ?? "检索…"}
                className={cn(
                  "h-7.5 w-44 rounded-[7px] pr-2.5 pl-8 text-[12.5px] focus:outline-none",
                  isGov
                    ? "border border-accent-fg/25 bg-accent-fg/12 text-accent-fg placeholder:text-accent-fg/75 focus:border-accent-fg/60"
                    : "border border-border-strong bg-surface-muted text-fg placeholder:text-fg-muted focus:border-accent focus:bg-surface"
                )}
              />
            </label>
          )}
          {headerRight}
          {notificationCount !== undefined && (
            <span
              className={cn(
                "relative inline-flex size-7.5 items-center justify-center rounded-[7px]",
                isGov
                  ? "bg-accent-fg/12 text-accent-fg"
                  : "border border-border bg-surface text-fg-secondary"
              )}
            >
              <Bell className="size-3.5" />
              {notificationCount > 0 && (
                <span className="w-num absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[11px] font-semibold leading-none text-accent-fg">
                  {notificationCount}
                </span>
              )}
            </span>
          )}
          {userName && <Avatar name={userName} size="xs" tone={isGov ? "neutral" : "accent"} />}
        </div>
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {sidebarItems && sidebarItems.length > 0 && (
          <aside
            className={cn(
              "hidden shrink-0 flex-col border-r border-border md:flex",
              isGov ? "w-gov-sky-sidebar" : "bg-surface",
              sidebarWidth
            )}
          >
            <nav className="flex flex-1 flex-col gap-3 overflow-y-auto px-2.5 py-3">
              {groups.map((grp) => {
                const items = sidebarItems.filter((i) => (i.group ?? "") === grp);
                return (
                  <div key={grp || "default"}>
                    {grp && (
                      <div className="px-2 pb-1.5 text-[11px] font-medium text-fg-muted">
                        {grp}
                      </div>
                    )}
                    <div className="flex flex-col gap-0.5">
                      {items.map((item) => {
                        const active = item.id === activeNav;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => onNavChange?.(item.id)}
                            className={cn(
                              "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2.5 py-1.5 text-left text-[13px] transition-colors",
                              active
                                ? isGov
                                  ? "bg-accent text-accent-fg font-medium"
                                  : "bg-accent-soft font-medium text-accent-soft-fg"
                                : "text-fg-secondary hover:bg-fill hover:text-fg"
                            )}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              {item.icon && (
                                <span
                                  className={cn(
                                    "shrink-0 [&_svg]:size-3.5",
                                    active
                                      ? isGov
                                        ? "text-accent-fg"
                                        : "text-accent"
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
                                  "w-num rounded-full px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
                                  active && isGov
                                    ? "bg-accent-fg/20 text-accent-fg"
                                    : active
                                      ? "bg-accent text-accent-fg"
                                      : "bg-fill text-fg-muted"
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
              <div className="border-t border-separator px-3 py-2.5 text-[11.5px] text-fg-muted">
                {sidebarFooter}
              </div>
            )}
          </aside>
        )}

        <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-canvas">{children}</main>
      </div>

      {(statusLeft || statusRight) && (
        <footer className="flex h-7 shrink-0 items-center justify-between border-t border-border bg-surface px-4 text-[11px] text-fg-muted">
          <div className="flex items-center gap-3">{statusLeft}</div>
          <div className="flex items-center gap-3">{statusRight}</div>
        </footer>
      )}
    </div>
  );
}

/**
 * Clean stage frame for Route B Mobile App & Mini App templates.
 * Shows an authentic 390px device viewport alongside platform technical specs on wide screens.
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
        <div className="w-paper flex h-[676px] w-full max-w-[390px] shrink-0 flex-col overflow-hidden rounded-[28px] border border-border-strong bg-surface p-2">
          <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-[20px] border border-separator bg-canvas">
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

        {/* Restrained Engineering Companion Context (hidden in narrow mobile viewports) */}
        <div className="hidden min-w-0 max-w-[380px] flex-1 flex-col gap-4 pt-2 lg:flex">
          <div className="flex items-center gap-2">
            <Chip tone="accent" size="xs">
              {platformLabel}
            </Chip>
            <code className="rounded-[5px] bg-fill px-2 py-0.5 font-mono text-[11.5px] text-fg-secondary">
              {packageName}
            </code>
          </div>
          <div className="flex flex-col gap-1.5">
            <h2 className="text-[18px] font-semibold tracking-[-0.02em] text-fg">{title}</h2>
            <p className="text-[13px] leading-[20px] text-fg-secondary">{summary}</p>
          </div>
          <div className="flex flex-col gap-2 border-t border-separator pt-3">
            <div className="text-[12px] font-medium text-fg">交互与工程特性</div>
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
