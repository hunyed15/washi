"use client";

import type { ReactNode, Ref } from "react";
import { Alert as HeroAlert, type AlertProps as HeroAlertProps } from "@heroui/react";
import { cn } from "../utils";

export type AlertTone = "info" | "success" | "warning" | "danger" | "default";

export interface AlertProps {
  ref?: Ref<HTMLDivElement>;
  tone?: AlertTone;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

const statusMap: Record<AlertTone, NonNullable<HeroAlertProps["status"]>> = {
  default: "default",
  info: "accent",
  success: "success",
  warning: "warning",
  danger: "danger",
};

export function Alert({ ref, tone = "info", title, description, action, className }: AlertProps) {
  return (
    <HeroAlert
      ref={ref}
      status={statusMap[tone]}
      className={cn("items-center gap-3 rounded-[var(--w-radius-lg)] px-3.5 py-2.5", className)}
    >
      <HeroAlert.Indicator className="self-start pt-0.5" />
      <HeroAlert.Content>
        <HeroAlert.Title className="text-[13.5px] leading-[20px] font-semibold">
          {title}
        </HeroAlert.Title>
        {description && (
          <HeroAlert.Description className="text-[12.5px] leading-[18px]">
            {description}
          </HeroAlert.Description>
        )}
      </HeroAlert.Content>
      {action && <div className="shrink-0 self-center">{action}</div>}
    </HeroAlert>
  );
}
