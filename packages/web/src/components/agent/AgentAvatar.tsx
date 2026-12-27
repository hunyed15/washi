"use client";

import { cn } from "../../utils";

export interface AgentAvatarProps {
  size?: "xs" | "sm" | "md" | "lg";
  active?: boolean;
  label?: string;
  className?: string;
}

const sizeMap = {
  xs: { box: "h-5 w-5", icon: 10 },
  sm: { box: "h-6 w-6", icon: 12 },
  md: { box: "h-8 w-8", icon: 15 },
  lg: { box: "h-10 w-10", icon: 18 },
};

/** Agent identity: a quiet solid mark. `active` adds a soft accent pulse ring. */
export function AgentAvatar({ size = "sm", active = false, label = "助手", className }: AgentAvatarProps) {
  const s = sizeMap[size];
  return (
    <span
      role="img"
      aria-label={label}
      className={cn(
        "w-iris-orb relative inline-flex shrink-0 items-center justify-center rounded-full",
        active && "w-iris-orb--active",
        s.box,
        className
      )}
    >
      <svg width={s.icon} height={s.icon} viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path
          d="M2.5 4.2L5.3 12.2L8 6.4L10.7 12.2L13.5 4.2"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export interface UserAvatarProps {
  initials: string;
  size?: "sm" | "md";
  className?: string;
}

export function UserAvatar({ initials, size = "md", className }: UserAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full bg-accent-soft font-semibold text-accent-soft-fg",
        size === "sm" ? "h-7 w-7 text-[11px]" : "h-8 w-8 text-[12px]",
        className
      )}
    >
      {initials}
    </span>
  );
}
