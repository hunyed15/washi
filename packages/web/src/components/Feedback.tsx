"use client";

import type { ReactNode } from "react";
import {
  Badge,
  Label,
  ProgressBar as HeroProgressBar,
  Tag,
  TagGroup,
  type ProgressBarProps as HeroProgressBarProps,
} from "@heroui/react";
import { cn } from "../utils";

export interface ProgressBarProps {
  label?: string;
  value?: number;
  maxValue?: number;
  tone?: "accent" | "success" | "warning" | "danger" | "default";
  size?: "sm" | "md" | "lg";
  indeterminate?: boolean;
  showValue?: boolean;
  className?: string;
}

export function ProgressBar({
  label,
  value = 0,
  maxValue = 100,
  tone = "accent",
  size = "md",
  indeterminate = false,
  showValue = true,
  className,
}: ProgressBarProps) {
  return (
    <HeroProgressBar
      value={indeterminate ? undefined : value}
      maxValue={maxValue}
      isIndeterminate={indeterminate}
      color={tone as HeroProgressBarProps["color"]}
      size={size}
      aria-label={!label ? "进度条" : undefined}
      className={cn(className)}
    >
      {label && <Label className="text-[13px] font-medium text-fg">{label}</Label>}
      {showValue && !indeterminate && (
        <HeroProgressBar.Output className="w-num text-[12.5px] text-fg-secondary" />
      )}
      <HeroProgressBar.Track>
        <HeroProgressBar.Fill />
      </HeroProgressBar.Track>
    </HeroProgressBar>
  );
}

export interface BadgeAnchorProps {
  count?: number | string;
  dot?: boolean;
  tone?: "accent" | "success" | "warning" | "danger" | "default";
  children: ReactNode;
  className?: string;
}

export function BadgeAnchor({
  count,
  dot = false,
  tone = "accent",
  children,
  className,
}: BadgeAnchorProps) {
  return (
    <Badge.Anchor className={className}>
      {children}
      <Badge
        color={tone}
        size={dot ? "sm" : "md"}
        className={cn("w-num", dot && "size-2.5 min-w-0 p-0")}
      >
        {!dot && count}
      </Badge>
    </Badge.Anchor>
  );
}

export interface TagItemData {
  id: string;
  label: string;
}

export interface TagListProps {
  label?: string;
  items: TagItemData[];
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  onRemove?: (id: string) => void;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "surface";
  className?: string;
}

export function TagList({
  label,
  items,
  selectedIds,
  onSelectionChange,
  onRemove,
  size = "md",
  variant = "default",
  className,
}: TagListProps) {
  return (
    <TagGroup
      selectionMode={onSelectionChange ? "multiple" : "none"}
      selectedKeys={selectedIds}
      onSelectionChange={
        onSelectionChange
          ? (keys) => {
              if (keys === "all") {
                onSelectionChange(items.map((i) => i.id));
              } else {
                onSelectionChange(Array.from(keys, String));
              }
            }
          : undefined
      }
      onRemove={
        onRemove
          ? (keys) => {
              for (const k of keys) onRemove(String(k));
            }
          : undefined
      }
      size={size}
      variant={variant}
      aria-label={!label ? "标签组" : undefined}
      className={cn("gap-2", className)}
    >
      {label && <Label className="text-[13px] font-medium text-fg">{label}</Label>}
      <TagGroup.List className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <Tag key={item.id} id={item.id} textValue={item.label}>
            {item.label}
          </Tag>
        ))}
      </TagGroup.List>
    </TagGroup>
  );
}
