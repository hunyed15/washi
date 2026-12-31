"use client";

import type { HTMLAttributes, ReactNode, Ref } from "react";
import { Chip as HeroChip, type ChipProps as HeroChipProps } from "@heroui/react";
import { ArrowDownRight, ArrowUpRight, Minus } from "@gravity-ui/icons";
import { cn } from "../utils";

export type ChipTone = "neutral" | "accent" | "success" | "warning" | "danger";

export interface ChipProps extends Omit<HTMLAttributes<HTMLSpanElement>, "color"> {
  ref?: Ref<HTMLSpanElement>;
  tone?: ChipTone;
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

export function Chip({ ref, tone = "neutral", size = "sm", icon, className, children, ...props }: ChipProps) {
  return (
    <HeroChip
      ref={ref}
      {...props}
      variant="soft"
      color={colorMap[tone]}
      size={size === "xs" ? "sm" : "md"}
      className={cn(
        "rounded-[var(--w-radius-md)] font-medium",
        tone === "neutral" && "bg-fill text-fg-secondary",
        size === "xs" ? "h-5 px-2 text-[11px]" : "h-6 px-2.5 text-[12px]",
        className
      )}
    >
      {icon && <span className="inline-flex shrink-0 items-center">{icon}</span>}
      <HeroChip.Label>{children}</HeroChip.Label>
    </HeroChip>
  );
}

export interface TrendChipProps {
  value: string;
  direction?: "up" | "down" | "flat";
  positive?: boolean;
  className?: string;
}

export function TrendChip({ value, direction = "up", positive, className }: TrendChipProps) {
  const isGood = positive ?? direction === "up";
  const tone: ChipTone = direction === "flat" ? "neutral" : isGood ? "success" : "danger";
  const Icon = direction === "up" ? ArrowUpRight : direction === "down" ? ArrowDownRight : Minus;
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
