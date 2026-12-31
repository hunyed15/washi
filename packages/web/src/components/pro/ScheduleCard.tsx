"use client";

import { cn } from "../../utils";
import { Button } from "../Button";

export interface ScheduleEvent {
  id: string;
  title: string;
  time: string;
  tone: "accent" | "teal" | "ink" | "stone" | "success" | "warning" | "danger";
  highlighted?: boolean;
  joinable?: boolean;
  liveNow?: boolean;
}

export interface ScheduleCardProps {
  weekday: string;
  day: string;
  events: ScheduleEvent[];
  onJoin?: (id: string) => void;
  className?: string;
}

const stripColor: Record<ScheduleEvent["tone"], string> = {
  accent: "bg-accent",
  teal: "bg-[var(--w-chart-5)]",
  ink: "bg-fg",
  stone: "bg-fg-muted/60",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger/75",
};

export function ScheduleCard({ weekday, day, events, onJoin, className }: ScheduleCardProps) {
  return (
    <div className={cn("w-studio flex gap-4 rounded-[var(--w-radius-lg)] p-4 text-left", className)}>
      <div className="flex w-11 shrink-0 flex-col items-center pt-0.5">
        <span className="text-[12px] font-medium text-fg-muted">{weekday}</span>
        <span className="w-num mt-0.5 text-[28px] font-semibold leading-none tracking-[-0.03em] text-fg">
          {day}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {events.map((ev) => (
          <div key={ev.id} className="flex flex-col gap-2">
            <div
              className={cn(
                "flex items-center justify-between gap-2.5 rounded-[var(--w-radius-md)] border px-3 py-2.5",
                ev.highlighted || ev.joinable
                  ? "border-border-strong bg-surface shadow-paper"
                  : "border-transparent bg-surface-muted/80"
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className={cn("h-7 w-[3px] shrink-0 rounded-full", stripColor[ev.tone])} />
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-medium text-fg">{ev.title}</div>
                  <div className="w-num text-[11.5px] text-fg-muted">{ev.time}</div>
                </div>
              </div>

              {ev.joinable && (
                <Button variant="secondary" size="xs" onPress={() => onJoin?.(ev.id)}>
                  加入
                </Button>
              )}
            </div>

            {ev.liveNow && (
              <div className="relative flex items-center" aria-hidden="true">
                <span className="h-1.5 w-1.5 rounded-full bg-fg-muted" />
                <span className="h-[1px] flex-1 border-t border-dashed border-border-strong" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
