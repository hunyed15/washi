"use client";

import type { ReactNode } from "react";
import { cn } from "../utils";
import { TrendChip } from "./Chip";

export interface MetricStripItem {
  id?: string;
  label: string;
  value: ReactNode;
  delta?: string | { value: string; direction?: "up" | "down" | "flat"; positive?: boolean };
  deltaDirection?: "up" | "down" | "flat";
  meta?: ReactNode;
  tone?: "default" | "accent" | "warning" | "danger";
}

export interface MetricStripProps {
  items: MetricStripItem[];
  /** "surface" renders a single clean bordered strip (zero box-in-box); "plain" renders borderless hairline strip */
  variant?: "surface" | "plain";
  compact?: boolean;
  className?: string;
}

/**
 * Big-tech restrained single-layer KPI rail.
 * Eliminates 4-card icon-box clutter: one crisp surface, hairline dividers, bold tabular numerals, 60% less noise.
 */
export function MetricStrip({
  items,
  variant = "surface",
  compact = false,
  className,
}: MetricStripProps) {
  const colsCls =
    items.length <= 2
      ? "sm:grid-cols-2"
      : items.length === 3
        ? "sm:grid-cols-3"
        : "sm:grid-cols-2 lg:grid-cols-4";

  return (
    <dl
      className={cn(
        "grid grid-cols-1 divide-y divide-border sm:divide-x sm:divide-y-0",
        colsCls,
        variant === "surface"
          ? "rounded-[var(--w-radius-lg)] border border-border bg-surface"
          : "border-y border-border bg-transparent",
        className
      )}
    >
      {items.map((item, idx) => (
        <div
          key={item.id ?? `${item.label}-${idx}`}
          className={cn(
            "flex min-w-0 flex-col justify-between gap-1.5",
            compact ? "px-4 py-3" : "px-5 py-4"
          )}
        >
          <dt className="truncate text-[12px] font-medium text-fg-muted">{item.label}</dt>
          <div className="flex flex-wrap items-baseline gap-2">
            <dd
              className={cn(
                "w-num font-semibold tracking-[-0.024em]",
                compact ? "text-[22px] leading-[28px]" : "text-[26px] leading-[32px]",
                item.tone === "accent"
                  ? "text-accent"
                  : item.tone === "warning"
                    ? "text-warning-fg"
                    : item.tone === "danger"
                      ? "text-danger-fg"
                      : "text-fg"
              )}
            >
              {item.value}
            </dd>
            {item.delta && (
              <TrendChip
                value={typeof item.delta === "string" ? item.delta : item.delta.value}
                direction={
                  typeof item.delta === "string"
                    ? (item.deltaDirection ?? "up")
                    : item.delta.direction
                }
                positive={typeof item.delta === "string" ? undefined : item.delta.positive}
              />
            )}
            {item.meta && <span className="text-[12px] text-fg-muted">{item.meta}</span>}
          </div>
        </div>
      ))}
    </dl>
  );
}
