"use client";

import type { HTMLAttributes, ReactNode, Ref } from "react";
import { Chip as HeroChip, type ChipProps as HeroChipProps } from "@heroui/react";
import { ArrowDownRight, ArrowUpRight, Minus } from "@gravity-ui/icons";
import { cn } from "../utils";

export type ChipTone = "neutral" | "accent" | "success" | "warning" | "danger";
export type ChipAppearance = "soft" | "subtle" | "outline";

export interface ChipProps extends Omit<HTMLAttributes<HTMLSpanElement>, "color"> {
  ref?: Ref<HTMLSpanElement>;
  tone?: ChipTone;
  appearance?: ChipAppearance;
  size?: "xs" | "sm";
  icon?: ReactNode;
}

const colorMap: Record<ChipTone, NonNullable<HeroChipProps["color"]>> = {
  neutral: "default",
  accent: "accent",
  success: "success",
  warning: "warning",
  danger: "danger",
};

export function Chip({
  ref,
  tone = "neutral",
  appearance = "soft",
  size = "sm",
  icon,
  className,
  children,
  ...props
}: ChipProps) {
  return (
    <HeroChip
      ref={ref}
      {...props}
      variant={appearance === "outline" ? "secondary" : "soft"}
      color={colorMap[tone]}
      size={size === "xs" ? "sm" : "md"}
      className={cn(
        "rounded-[var(--w-radius-sm)] font-medium",
        tone === "neutral" && "bg-surface-muted text-fg-secondary",
        appearance === "subtle" && "bg-surface-muted text-fg-secondary",
        appearance === "outline" && "border border-border bg-surface text-fg-secondary",
        size === "xs" ? "h-5 px-1.5 text-[11px]" : "h-6 px-2 text-[12px]",
        className
      )}
    >
      {icon && <span className="inline-flex shrink-0 items-center">{icon}</span>}
      <HeroChip.Label>{children}</HeroChip.Label>
    </HeroChip>
  );
}

export interface StatusDotProps extends HTMLAttributes<HTMLSpanElement> {
  /** Semantic dot tone — keeps table/list chrome 90%+ monochrome while communicating status crisply */
  tone?: ChipTone;
  label: ReactNode;
  /** Subtle live indicator ONLY for actively streaming/running states */
  live?: boolean;
  muted?: boolean;
}

const dotBgMap: Record<ChipTone, string> = {
  neutral: "bg-fg-muted",
  accent: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

export function StatusDot({
  tone = "neutral",
  label,
  live = false,
  muted = false,
  className,
  ...props
}: StatusDotProps) {
  return (
    <span
      {...props}
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap text-[12.5px] font-medium",
        muted ? "text-fg-secondary" : "text-fg",
        className
      )}
    >
      <span className="relative flex size-2 shrink-0 items-center justify-center" aria-hidden="true">
        {live && (
          <span
            className={cn(
              "absolute inline-flex size-2 rounded-full opacity-45 motion-safe:animate-ping",
              dotBgMap[tone]
            )}
          />
        )}
        <span className={cn("relative inline-flex size-1.5 rounded-full", dotBgMap[tone])} />
      </span>
      <span>{label}</span>
    </span>
  );
}

export interface TrendChipProps {
  value: string;
  direction?: "up" | "down" | "flat";
  positive?: boolean;
  /** "plain" renders big-tech restrained inline text; "pill" renders soft pill */
  appearance?: "plain" | "pill";
  className?: string;
}

export function TrendChip({
  value,
  direction = "up",
  positive,
  appearance = "plain",
  className,
}: TrendChipProps) {
  const isGood = positive ?? direction === "up";
  const tone: ChipTone = direction === "flat" ? "neutral" : isGood ? "success" : "danger";
  const Icon = direction === "up" ? ArrowUpRight : direction === "down" ? ArrowDownRight : Minus;

  if (appearance === "plain") {
    return (
      <span
        className={cn(
          "w-num inline-flex items-center gap-0.5 text-[12px] font-medium whitespace-nowrap",
          tone === "success" && "text-success-fg",
          tone === "danger" && "text-danger-fg",
          tone === "neutral" && "text-fg-muted",
          className
        )}
      >
        <Icon className="size-3.5 shrink-0" />
        <span>{value}</span>
      </span>
    );
  }

  return (
    <Chip
      tone={tone}
      size="sm"
      className={cn("w-num", className)}
      icon={<Icon className="size-3 shrink-0" />}
    >
      {value}
    </Chip>
  );
}
