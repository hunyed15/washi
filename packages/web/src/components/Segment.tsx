"use client";

import type { ReactNode } from "react";
import { Tabs } from "@heroui/react";
import { cn } from "../utils";

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
}

export interface SegmentProps<T extends string> {
  options: Array<SegmentOption<T>>;
  value: T;
  onChange: (value: T) => void;
  size?: "xs" | "sm" | "md";
  /** Kept for backward compatibility; HeroUI Tabs uses native React Aria SelectionIndicator */
  layoutId?: string;
  ariaLabel?: string;
  className?: string;
}

export function Segment<T extends string>({
  options,
  value,
  onChange,
  size = "sm",
  ariaLabel = "选项切换",
  className,
}: SegmentProps<T>) {
  const tabSizeCls =
    size === "xs"
      ? "h-6 px-2.5 text-[12px]"
      : size === "md"
        ? "h-8 px-3.5 text-[13.5px]"
        : "h-7 px-3 text-[13px]";

  return (
    <Tabs
      selectedKey={value}
      onSelectionChange={(k) => onChange(String(k) as T)}
      className={cn("w-segment w-fit", className)}
    >
      <Tabs.ListContainer className="rounded-[var(--w-radius-md)] bg-surface-muted">
        <Tabs.List aria-label={ariaLabel} className={size === "xs" ? "p-0.5" : "p-1"}>
          {options.map((opt) => (
            <Tabs.Tab
              key={opt.value}
              id={opt.value}
              className={cn("w-auto gap-1.5 rounded-[var(--w-radius-sm)] whitespace-nowrap", tabSizeCls)}
            >
              {opt.icon && <span className="inline-flex shrink-0 items-center [&_svg]:size-3.5">{opt.icon}</span>}
              <span>{opt.label}</span>
              {opt.badge !== undefined && (
                <span className="w-num rounded-[var(--w-radius-sm)] bg-surface px-1.5 py-0.5 text-[11px] leading-none font-medium text-fg-secondary">
                  {opt.badge}
                </span>
              )}
              <Tabs.Indicator className="rounded-[var(--w-radius-sm)] shadow-thumb" />
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs.ListContainer>
    </Tabs>
  );
}
