"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { cn } from "../utils";
import { isTopOverlay, pushOverlay, removeOverlay, shouldSkipExitDelay } from "./overlayStack";

export interface FloatingPortalProps {
  open: boolean;
  anchorRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  placement?: "bottom-start" | "bottom-end" | "top-start" | "top-end";
  matchWidth?: boolean;
  minWidth?: number;
  offset?: number;
  role?: string;
  "aria-label"?: string;
  "aria-multiselectable"?: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
}

const EXIT_MS = 110;

export function FloatingPortal({
  open,
  anchorRef,
  onClose,
  placement = "bottom-start",
  matchWidth = false,
  minWidth,
  offset = 6,
  role,
  "aria-label": ariaLabel,
  "aria-multiselectable": ariaMulti,
  id,
  className,
  children,
}: FloatingPortalProps) {
  const overlayId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(open);
  const [exiting, setExiting] = useState(false);
  const [zIndex, setZIndex] = useState(60);
  const [coords, setCoords] = useState<{
    top?: number;
    bottom?: number;
    left: number;
    width?: number;
    side: "top" | "bottom";
  } | null>(null);

  // Presence lifecycle (smooth directional exit in browsers, instant under reduced-motion/jsdom)
  useEffect(() => {
    if (open) {
      setMounted(true);
      setExiting(false);
      setZIndex(pushOverlay(overlayId));
      return;
    }
    removeOverlay(overlayId);
    if (!mounted) return;
    if (shouldSkipExitDelay()) {
      setMounted(false);
      setExiting(false);
      return;
    }
    setExiting(true);
    const timer = window.setTimeout(() => {
      setMounted(false);
      setExiting(false);
    }, EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open, mounted, overlayId]);

  useEffect(() => () => removeOverlay(overlayId), [overlayId]);

  const compute = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor || typeof window === "undefined") return;
    const rect = anchor.getBoundingClientRect();
    const panelRect = panelRef.current?.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isRtl =
      (document.documentElement.dir || document.body?.dir || "").toLowerCase() === "rtl";

    const measuredW = panelRect && panelRect.width > 0 ? panelRect.width : 240;
    const measuredH = panelRect && panelRect.height > 0 ? panelRect.height : 180;
    const panelW = matchWidth ? rect.width : Math.max(minWidth ?? 200, measuredW);

    const isTop = placement.startsWith("top");
    const isLogicalEnd = placement.endsWith("end");
    const alignRight = isRtl ? !isLogicalEnd : isLogicalEnd;

    let left = alignRight ? rect.right - panelW : rect.left;
    left = Math.max(8, Math.min(left, Math.max(8, vw - panelW - 8)));

    const spaceBelow = vh - rect.bottom - offset - 8;
    const spaceAbove = rect.top - offset - 8;
    const openAbove = isTop
      ? spaceAbove >= measuredH || spaceAbove >= spaceBelow
      : spaceBelow < measuredH && spaceAbove > spaceBelow;

    if (openAbove) {
      setCoords({
        bottom: Math.max(8, vh - rect.top + offset),
        left,
        width: matchWidth ? rect.width : undefined,
        side: "top",
      });
    } else {
      setCoords({
        top: Math.max(8, rect.bottom + offset),
        left,
        width: matchWidth ? rect.width : undefined,
        side: "bottom",
      });
    }
  }, [anchorRef, placement, matchWidth, minWidth, offset]);

  useLayoutEffect(() => {
    if (!mounted) {
      setCoords(null);
      return;
    }
    compute();
  }, [mounted, compute]);

  useEffect(() => {
    if (!mounted || !open) return;
    const onScrollOrResize = (e?: Event) => {
      if (e?.target instanceof Node && panelRef.current?.contains(e.target)) return;
      compute();
    };
    const onOutsidePointer = (e: Event) => {
      if (!isTopOverlay(overlayId)) return;
      const target = e.target as Node;
      if (anchorRef.current?.contains(target) || panelRef.current?.contains(target)) {
        return;
      }
      onClose();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isTopOverlay(overlayId)) {
        e.stopPropagation();
        onClose();
      }
    };

    const ro =
      typeof ResizeObserver !== "undefined" && panelRef.current
        ? new ResizeObserver(() => compute())
        : null;
    if (ro && panelRef.current) ro.observe(panelRef.current);

    const pointerEvt =
      typeof window !== "undefined" && "PointerEvent" in window ? "pointerdown" : "mousedown";
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    document.addEventListener(pointerEvt, onOutsidePointer);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      ro?.disconnect();
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
      document.removeEventListener(pointerEvt, onOutsidePointer);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [mounted, open, onClose, anchorRef, overlayId, compute]);

  if (!mounted || typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={panelRef}
      id={id}
      role={role}
      aria-label={ariaLabel}
      aria-multiselectable={ariaMulti}
      data-side={coords?.side ?? "bottom"}
      data-state={exiting ? "closed" : "open"}
      style={{
        position: "fixed",
        zIndex,
        top: coords?.top,
        bottom: coords?.bottom,
        left: coords?.left ?? 0,
        width: coords?.width,
        minWidth: !matchWidth ? minWidth : undefined,
      }}
      className={cn(
        "w-overlay rounded-[var(--w-radius-lg)]",
        exiting ? "w-popover-exit" : "w-popover-enter",
        className
      )}
    >
      {children}
    </div>,
    document.body
  );
}
