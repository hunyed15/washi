import type { ReactNode } from "react";
import { Bell, Magnifier } from "@gravity-ui/icons";
import { Avatar, Chip, cn } from "@washi/web";

export interface NavEntry {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
  group?: string;
}

export interface EnterpriseShellProps {
  brand: ReactNode;
  brandSub?: string;
  sidebarItems?: NavEntry[];
  activeNav?: string;
  onNavChange?: (id: string) => void;
  sidebarFooter?: ReactNode;
  sidebarWidth?: string;
  headerLeft?: ReactNode;
  headerCenter?: ReactNode;
  headerRight?: ReactNode;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (v: string) => void;
  statusLeft?: ReactNode;
  statusRight?: ReactNode;
  userName?: string;
  notificationCount?: number;
  children: ReactNode;
  className?: string;
}

/**
 * Unified Big-Tech Enterprise Console Shell for templates.
 * Crisp 1px borders, clean 52px header, structured sidebar & status bar.
 */
export function EnterpriseShell({
  brand,
  brandSub,
  sidebarItems,
  activeNav,
  onNavChange,
  sidebarFooter,
  sidebarWidth = "w-[216px]",
  headerLeft,
  headerCenter,
  headerRight,
  searchPlaceholder,
  searchValue,
  onSearchChange,
  statusLeft,
  statusRight,
  userName = "周予安",
  notificationCount,
  children,
  className,
}: EnterpriseShellProps) {
  const groups = sidebarItems
    ? Array.from(new Set(sidebarItems.map((i) => i.group ?? "")))
    : [];

  return (
    <div className={cn("flex h-full min-h-0 w-full flex-col bg-canvas text-fg", className)}>
      {/* 52px Enterprise Topbar */}
      <header className="flex h-[52px] shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex items-center gap-2 font-semibold tracking-[-0.012em] text-fg">
            {brand}
            {brandSub && (
              <span className="rounded-[4px] border border-border bg-surface-muted px-1.5 py-0.5 text-[10.5px] font-medium text-fg-muted">
                {brandSub}
              </span>
            )}
          </div>
          {headerLeft && <div className="hidden items-center gap-2 border-l border-border pl-3 sm:flex">{headerLeft}</div>}
        </div>

        {headerCenter && <div className="hidden items-center gap-2 lg:flex">{headerCenter}</div>}

        <div className="flex items-center gap-2">
          {onSearchChange && (
            <label className="relative hidden items-center md:flex">
              <Magnifier className="pointer-events-none absolute left-2.5 size-3.5 text-fg-muted" />
              <input
                type="search"
                value={searchValue ?? ""}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder ?? "检索…"}
                className="h-7.5 w-44 rounded-[6px] border border-border-strong bg-surface-muted pr-2.5 pl-8 text-[12.5px] text-fg placeholder:text-fg-muted focus:border-accent focus:bg-surface focus:outline-none"
              />
            </label>
          )}
          {headerRight}
          {notificationCount !== undefined && (
            <span className="relative inline-flex size-7.5 items-center justify-center rounded-[6px] border border-border bg-surface text-fg-secondary">
              <Bell className="size-3.5" />
              {notificationCount > 0 && (
                <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-danger text-[9.5px] font-semibold text-accent-fg">
                  {notificationCount}
                </span>
              )}
            </span>
          )}
          {userName && <Avatar name={userName} size="xs" tone="accent" />}
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {sidebarItems && sidebarItems.length > 0 && (
          <aside className={cn("hidden shrink-0 flex-col border-r border-border bg-surface md:flex", sidebarWidth)}>
            <nav className="flex flex-1 flex-col gap-3 overflow-y-auto px-2.5 py-3">
              {groups.map((grp) => {
                const items = sidebarItems.filter((i) => (i.group ?? "") === grp);
                return (
                  <div key={grp || "default"}>
                    {grp && (
                      <div className="px-2 pb-1 text-[10.5px] font-semibold tracking-[0.04em] text-fg-muted uppercase">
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
                              "flex h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-[6px] px-2.5 text-left text-[12.5px] transition-colors",
                              active
                                ? "bg-accent-soft font-medium text-accent-soft-fg"
                                : "text-fg-secondary hover:bg-surface-muted hover:text-fg"
                            )}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              {item.icon && <span className="shrink-0 opacity-85 [&_svg]:size-3.5">{item.icon}</span>}
                              <span className="truncate">{item.label}</span>
                            </span>
                            {item.badge !== undefined && (
                              <span className="w-num rounded-[4px] border border-border bg-surface px-1.5 py-0.5 text-[10.5px] font-medium text-fg-muted">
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
            {sidebarFooter && <div className="border-t border-border p-3">{sidebarFooter}</div>}
          </aside>
        )}

        <main className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-canvas">
          {children}
        </main>
      </div>

      {/* Optional 28px Enterprise Status Bar */}
      {(statusLeft || statusRight) && (
        <footer className="flex h-7 shrink-0 items-center justify-between border-t border-border bg-surface px-4 text-[11px] text-fg-muted">
          <div className="flex items-center gap-3">{statusLeft}</div>
          <div className="flex items-center gap-3">{statusRight}</div>
        </footer>
      )}
    </div>
  );
}

/** Crisp brand square mark for template shells */
export function BrandTile({
  letter,
  tone = "accent",
}: {
  letter: string;
  tone?: "accent" | "ink" | "success" | "warning";
}) {
  const cls =
    tone === "ink"
      ? "bg-fg text-surface"
      : tone === "success"
        ? "bg-success text-accent-fg"
        : tone === "warning"
          ? "bg-warning text-accent-fg"
          : "bg-accent text-accent-fg";
  return (
    <span className={cn("inline-flex size-6 shrink-0 items-center justify-center rounded-[5px] text-[12px] font-bold", cls)}>
      {letter}
    </span>
  );
}

/** Consistent metric strip row used across brand/app templates */
export function MetricTile({
  label,
  value,
  delta,
  tone = "neutral",
}: {
  label: string;
  value: string;
  delta?: string;
  tone?: "neutral" | "accent" | "success" | "warning" | "danger";
}) {
  return (
    <div className="w-paper rounded-[12px] p-3.5">
      <div className="text-[11.5px] font-medium text-fg-muted">{label}</div>
      <div className="mt-1.5 flex items-baseline justify-between gap-2">
        <span className="w-num text-[20px] font-medium tracking-[-0.02em] text-fg">{value}</span>
        {delta && (
          <Chip tone={tone} size="xs">
            {delta}
          </Chip>
        )}
      </div>
    </div>
  );
}
