"use client";

import { useEffect, type ReactNode } from "react";
import { Xmark } from "@gravity-ui/icons";
import { cn } from "../utils";
import { Button } from "./Button";

export interface AppShellProps {
  sidebar: ReactNode;
  header: ReactNode;
  children: ReactNode;
  inspector?: ReactNode;
  sidebarOpen?: boolean;
  inspectorOpen?: boolean;
  mobileNavOpen?: boolean;
  onMobileNavClose?: () => void;
  mobileInspectorOpen?: boolean;
  onMobileInspectorClose?: () => void;
  className?: string;
}

export function AppShell({
  sidebar,
  header,
  children,
  inspector,
  sidebarOpen = true,
  inspectorOpen = true,
  mobileNavOpen = false,
  onMobileNavClose,
  mobileInspectorOpen = false,
  onMobileInspectorClose,
  className,
}: AppShellProps) {
  useEffect(() => {
    if (!mobileNavOpen && !mobileInspectorOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (mobileNavOpen) onMobileNavClose?.();
        if (mobileInspectorOpen) onMobileInspectorClose?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileNavOpen, mobileInspectorOpen, onMobileNavClose, onMobileInspectorClose]);

  return (
    <div className={cn("flex h-dvh w-full overflow-hidden bg-canvas text-fg", className)}>
      {sidebarOpen && (
        <aside
          aria-label="主导航"
          className="hidden h-full w-[var(--w-sidebar)] shrink-0 flex-col border-r border-separator bg-canvas md:flex"
        >
          {sidebar}
        </aside>
      )}

      {mobileNavOpen && (
        <div role="dialog" aria-modal="true" aria-label="主导航菜单" className="fixed inset-0 z-50 flex md:hidden">
          <button
            type="button"
            aria-label="关闭侧栏"
            onClick={onMobileNavClose}
            className="fixed inset-0 bg-[var(--w-scrim)] backdrop-blur-[2px]"
          />
          <aside className="relative z-10 flex h-full w-[272px] max-w-[84vw] flex-col bg-canvas shadow-overlay">
            <div className="flex items-center justify-end px-3 pt-3">
              <Button variant="ghost" size="sm" iconOnly aria-label="关闭菜单" onPress={onMobileNavClose}>
                <Xmark className="size-4" />
              </Button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">{sidebar}</div>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          data-tauri-drag-region=""
          className="flex h-13 shrink-0 items-center justify-between gap-3 px-4 md:px-6"
        >
          {header}
        </header>

        <div className="flex min-h-0 flex-1 overflow-hidden">
          <main className="flex min-w-0 flex-1 flex-col overflow-hidden">{children}</main>

          {inspector && inspectorOpen && (
            <aside
              aria-label="检查器"
              className="hidden h-full w-[var(--w-inspector)] shrink-0 pb-4 pr-4 xl:flex"
            >
              <div className="w-paper flex h-full w-full flex-col overflow-hidden rounded-[14px]">
                {inspector}
              </div>
            </aside>
          )}
        </div>
      </div>

      {inspector && mobileInspectorOpen && (
        <div role="dialog" aria-modal="true" aria-label="运行检查器" className="fixed inset-0 z-50 flex justify-end xl:hidden">
          <button
            type="button"
            aria-label="关闭检查器"
            onClick={onMobileInspectorClose}
            className="fixed inset-0 bg-[var(--w-scrim)] backdrop-blur-[2px]"
          />
          <aside className="relative z-10 flex h-full w-[356px] max-w-[90vw] flex-col bg-surface shadow-overlay">
            <div className="flex items-center justify-between border-b border-separator px-4 py-3">
              <span className="text-[13.5px] font-medium text-fg">运行检查器</span>
              <Button variant="ghost" size="sm" iconOnly aria-label="关闭检查器" onPress={onMobileInspectorClose}>
                <Xmark className="size-4" />
              </Button>
            </div>
            <div className="min-h-0 flex-1 overflow-hidden">{inspector}</div>
          </aside>
        </div>
      )}
    </div>
  );
}
