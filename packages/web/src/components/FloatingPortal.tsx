"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { cn } from "../utils";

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
  const panelRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{
    top?: number;
    bottom?: number;
    left: number;
    width?: number;
    side: "top" | "bottom";
  } | null>(null);

  const compute = () => {
    const anchor = anchorRef.current;
    if (!anchor || typeof window === "undefined") return;
    const rect = anchor.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const panelW = matchWidth ? rect.width : Math.max(minWidth ?? 220, panelRef.current?.offsetWidth ?? 240);

    const isTop = placement.startsWith("top");
    const isEnd = placement.endsWith("end");

    let left = isEnd ? rect.right - panelW : rect.left;
    left = Math.max(8, Math.min(left, Math.max(8, vw - panelW - 8)));

    // Auto-flip vertically if space below/above is tight
    const spaceBelow = vh - rect.bottom;
    const spaceAbove = rect.top;
    const openAbove = isTop ? spaceAbove > 140 || spaceAbove >= spaceBelow : spaceBelow < 180 && spaceAbove > spaceBelow;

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
  };

  useLayoutEffect(() => {
    if (!open) {
      setCoords(null);
      return;
    }
    compute();
  }, [open, placement, matchWidth, minWidth, offset]);

  useEffect(() => {
    if (!open) return;
    const onScrollOrResize = () => compute();
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (anchorRef.current?.contains(target) || panelRef.current?.contains(target)) {
        return;
      }
      onClose();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={panelRef}
      id={id}
      role={role}
      aria-label={ariaLabel}
      aria-multiselectable={ariaMulti}
      data-side={coords?.side ?? "bottom"}
      style={{
        position: "fixed",
        zIndex: 60,
        top: coords?.top,
        bottom: coords?.bottom,
        left: coords?.left ?? 0,
        width: coords?.width,
        minWidth: !matchWidth ? minWidth : undefined,
      }}
      className={cn("w-overlay w-popover-enter rounded-[12px]", className)}
    >
      {children}
    </div>,
    document.body
  );
}
