"use client";

import type { ReactNode } from "react";
import {
  Avatar as HeroAvatar,
  type AvatarProps as HeroAvatarProps,
} from "@heroui/react";
import { cn } from "../utils";

export interface AvatarProps {
  name: string;
  src?: string;
  size?: "xs" | "sm" | "md" | "lg";
  tone?: "accent" | "success" | "warning" | "neutral";
  status?: "online" | "busy" | "offline";
  className?: string;
}

const heroSizeMap: Record<NonNullable<AvatarProps["size"]>, NonNullable<HeroAvatarProps["size"]>> = {
  xs: "sm",
  sm: "sm",
  md: "md",
  lg: "lg",
};

const heroColorMap: Record<
  NonNullable<AvatarProps["tone"]>,
  NonNullable<HeroAvatarProps["color"]>
> = {
  neutral: "default",
  accent: "accent",
  success: "success",
  warning: "warning",
};

const statusCls = {
  online: "bg-success",
  busy: "bg-warning",
  offline: "bg-fg-muted",
};

function initials(name: string) {
  const trimmed = name.trim();
  if (/[\u4e00-\u9fff]/.test(trimmed)) return trimmed.slice(-1);
  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return trimmed.slice(0, 2).toUpperCase();
}

export function Avatar({ name, src, size = "md", tone = "neutral", status, className }: AvatarProps) {
  return (
    <span className={cn("relative inline-flex shrink-0 rounded-full", className)}>
      <HeroAvatar
        size={heroSizeMap[size]}
        color={heroColorMap[tone]}
        variant="soft"
        className={cn(
          size === "xs" && "size-6 text-[11px]",
          size === "sm" && "size-8 text-[12px]"
        )}
      >
        {src && <HeroAvatar.Image src={src} alt={name} />}
        <HeroAvatar.Fallback className="font-medium">{initials(name)}</HeroAvatar.Fallback>
      </HeroAvatar>

      {status && (
        <span
          className={cn(
            "absolute right-0 bottom-0 size-2.5 rounded-full ring-2 ring-surface",
            statusCls[status]
          )}
        />
      )}
    </span>
  );
}

export function AvatarGroup({ children, maxLabel }: { children: ReactNode; maxLabel?: string }) {
  return (
    <div className="flex items-center -space-x-2">
      <div className="flex items-center -space-x-2 [&>*]:ring-2 [&>*]:ring-surface">{children}</div>
      {maxLabel && (
        <span className="w-num z-10 inline-flex size-8 items-center justify-center rounded-full bg-surface-muted text-[11.5px] font-medium text-fg-secondary ring-2 ring-surface">
          {maxLabel}
        </span>
      )}
    </div>
  );
}

export interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "w-paper flex flex-col items-center justify-center rounded-[var(--w-radius-lg)] px-6 py-9 text-center",
        className
      )}
    >
      <span className="flex size-10 items-center justify-center rounded-[var(--w-radius-lg)] bg-fill text-fg-secondary [&_svg]:size-4">
        {icon}
      </span>
      <h3 className="mt-3 text-[14px] font-medium text-fg">{title}</h3>
      <p className="mt-1 max-w-[320px] text-[12.5px] leading-[18px] text-fg-secondary">
        {description}
      </p>
      {action && <div className="mt-3.5">{action}</div>}
    </div>
  );
}
