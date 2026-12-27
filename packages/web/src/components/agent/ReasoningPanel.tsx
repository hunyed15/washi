"use client";

import { useState } from "react";
import { ChevronRight } from "@gravity-ui/icons";
import { cn } from "../../utils";

export interface ReasoningPanelProps {
  durationSec?: number;
  streaming?: boolean;
  summary: string;
  defaultOpen?: boolean;
  className?: string;
}

export function ReasoningPanel({
  durationSec = 12,
  streaming = false,
  summary,
  defaultOpen = false,
  className,
}: ReasoningPanelProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={cn("my-1", className)}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="group inline-flex cursor-pointer items-center gap-1.5 rounded-full py-1 text-[13px] font-medium text-fg-muted transition-colors hover:text-fg"
      >
        {streaming && (
          <span className="w-iris-spinner size-3.5 shrink-0 rounded-full" aria-hidden="true" />
        )}
        <span className={cn(streaming && "w-shimmer-text")}>
          {streaming ? "正在分析…" : `已思考 ${durationSec} 秒`}
        </span>
        <ChevronRight
          className={cn(
            "size-3.5 text-fg-muted transition-transform duration-[var(--w-dur-fast)]",
            open && "rotate-90"
          )}
        />
      </button>

      <div className="w-collapse" data-open={open}>
        <div>
          <div className="mt-1.5 ml-1 border-l border-border pl-3.5 text-[13px] leading-[20px] text-fg-secondary">
            {summary}
          </div>
        </div>
      </div>
    </div>
  );
}
