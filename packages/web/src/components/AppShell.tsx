"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { Xmark } from "@gravity-ui/icons";
import { cn } from "../utils";
import { Button } from "./Button";
import { isTopOverlay, pushOverlay, removeOverlay } from "./overlayStack";
import { useWashi } from "./WashiProvider";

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
  const { messages } = useWashi();
  const navOverlayId = useId();
  const inspectorOverlayId = useId();
  const [navZ, setNavZ] = useState(50);
  const [inspectorZ, setInspectorZ] = useState(50);

  useEffect(() => {
    if (!mobileNavOpen) return;
    setNavZ(pushOverlay(navOverlayId));
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isTopOverlay(navOverlayId)) {
        e.stopPropagation();
        onMobileNavClose?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      removeOverlay(navOverlayId);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileNavOpen, navOverlayId, onMobileNavClose]);

  useEffect(() => {
    if (!mobileInspectorOpen) return;
    setInspectorZ(pushOverlay(inspectorOverlayId));
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isTopOverlay(inspectorOverlayId)) {
        e.stopPropagation();
        onMobileInspectorClose?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      removeOverlay(inspectorOverlayId);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileInspectorOpen, inspectorOverlayId, onMobileInspectorClose]);

  return (
    <div className={cn("flex h-dvh w-full overflow-hidden bg-canvas text-fg", className)}>
      {sidebarOpen && (
        <aside
          aria-label={messages.mainNav}
          className="hidden h-full w-[var(--w-sidebar)] shrink-0 flex-col border-r border-border bg-surface md:flex"
        >
          {sidebar}
        </aside>
      )}

      {mobileNavOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={messages.mainNav}
          style={{ zIndex: navZ }}
          className="fixed inset-0 flex md:hidden"
        >
          <button
            type="button"
            aria-label={messages.closeDrawer}
            onClick={onMobileNavClose}
            className="fixed inset-0 bg-[var(--w-scrim)] backdrop-blur-[2px]"
          />
          <aside className="relative z-10 flex h-full w-[272px] max-w-[84vw] flex-col bg-canvas shadow-overlay">
            <div className="flex items-center justify-end px-3 pt-3">
              <Button variant="ghost" size="sm" iconOnly aria-label={messages.close} onPress={onMobileNavClose}>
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
          className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-5 md:px-6"
        >
          {header}
        </header>

        <div className="flex min-h-0 flex-1 overflow-hidden">
          <main className="flex min-w-0 flex-1 flex-col overflow-hidden">{children}</main>

          {inspector && inspectorOpen && (
            <aside
              aria-label={messages.inspector}
              className="hidden h-full w-[var(--w-inspector)] shrink-0 border-l border-border bg-surface xl:flex"
            >
              <div className="flex h-full w-full flex-col overflow-hidden">
                {inspector}
              </div>
            </aside>
          )}
        </div>
      </div>

      {inspector && mobileInspectorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={messages.inspector}
          style={{ zIndex: inspectorZ }}
          className="fixed inset-0 flex justify-end xl:hidden"
        >
          <button
            type="button"
            aria-label={messages.closeDrawer}
            onClick={onMobileInspectorClose}
            className="fixed inset-0 bg-[var(--w-scrim)] backdrop-blur-[2px]"
          />
          <aside className="relative z-10 flex h-full w-[356px] max-w-[90vw] flex-col bg-surface shadow-overlay">
            <div className="flex items-center justify-between border-b border-separator px-4 py-3">
              <span className="text-[13.5px] font-medium text-fg">{messages.inspector}</span>
              <Button variant="ghost" size="sm" iconOnly aria-label={messages.close} onPress={onMobileInspectorClose}>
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
