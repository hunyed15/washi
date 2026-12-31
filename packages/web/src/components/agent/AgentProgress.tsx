"use client";

import { useState } from "react";
import { Check, CircleExclamation, Minus, Plus } from "@gravity-ui/icons";
import { cn } from "../../utils";
import type { AgentStep } from "./types";

export interface AgentProgressProps {
  steps: AgentStep[];
  title?: string;
  defaultOpen?: boolean;
  className?: string;
}

export function AgentProgress({ steps, title, defaultOpen = true, className }: AgentProgressProps) {
  const [open, setOpen] = useState(defaultOpen);
  const doneCount = steps.filter((s) => s.status === "done").length;
  const remaining = steps.length - doneCount;
  const hasActive = steps.some((s) => s.status === "active");
  const hasWaiting = steps.some((s) => s.status === "waiting");

  const heading =
    title ??
    (remaining === 0
      ? `已完成全部 ${steps.length} 步`
      : hasWaiting
        ? `等待确认（${doneCount} / ${steps.length}）`
        : `还剩 ${remaining} 步`);

  return (
    <section
      aria-label="智能体任务进度"
      className={cn("w-paper rounded-[var(--w-radius-2xl)] px-3.5 py-3", className)}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {remaining === 0 ? (
            <span className="flex size-4 items-center justify-center rounded-full bg-success-soft text-success-fg">
              <Check className="size-2.5" />
            </span>
          ) : hasActive ? (
            <span className="w-iris-spinner size-4 shrink-0 rounded-full" aria-hidden="true" />
          ) : (
            <span className="flex size-4 items-center justify-center rounded-full bg-warning-soft text-warning-fg">
              <CircleExclamation className="size-3" />
            </span>
          )}
          <span className="w-num text-[13px] font-medium text-fg">{heading}</span>
        </div>

        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? "折叠任务进度" : "展开任务进度"}
          onClick={() => setOpen((v) => !v)}
          className="flex size-6 cursor-pointer items-center justify-center rounded-[var(--w-radius-md)] bg-fill text-fg-secondary transition-colors hover:bg-fill-hover hover:text-fg"
        >
          {open ? <Minus className="size-3.5" /> : <Plus className="size-3.5" />}
        </button>
      </div>

      <div className="w-collapse" data-open={open}>
        <div>
          <ol className="mt-2.5 flex flex-col gap-1">
            {steps.map((step) => {
              const isActive = step.status === "active";
              const isWaiting = step.status === "waiting";
              const isDone = step.status === "done";
              return (
                <li
                  key={step.id}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-full px-2.5 py-1.5 text-[13px] transition-colors",
                    isActive && "bg-fill font-medium text-fg",
                    isWaiting && "bg-fill font-medium text-fg",
                    isDone && "text-fg-secondary",
                    step.status === "pending" && "text-fg-muted"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    {isDone && (
                      <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-fill text-fg-secondary">
                        <Check className="size-2.5" />
                      </span>
                    )}
                    {isActive && (
                      <span className="w-iris-spinner size-4 shrink-0 rounded-full" aria-hidden="true" />
                    )}
                    {isWaiting && (
                      <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-warning/20 text-warning-fg">
                        <span className="size-1.5 rounded-full bg-warning" />
                      </span>
                    )}
                    {step.status === "pending" && (
                      <span className="size-4 shrink-0 rounded-full border border-dashed border-border-strong" />
                    )}
                    <span className="truncate">{step.label}</span>
                  </span>

                  {step.detail && (
                    <span className="w-num shrink-0 text-[12px] text-fg-muted">{step.detail}</span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
