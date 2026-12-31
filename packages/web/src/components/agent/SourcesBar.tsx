"use client";

import { useState } from "react";
import { ArrowUpRightFromSquare, ChevronDown } from "@gravity-ui/icons";
import { cn } from "../../utils";
import type { SourceItem } from "./types";

export interface SourcesBarProps {
  sources: SourceItem[];
  className?: string;
}

const badgeTone = {
  accent: "bg-accent-soft text-accent-soft-fg",
  success: "bg-success-soft text-success-fg",
  warning: "bg-warning-soft text-warning-fg",
  neutral: "bg-fill text-fg-secondary",
};

export function SourcesBar({ sources, className }: SourcesBarProps) {
  const [open, setOpen] = useState(false);
  if (sources.length === 0) return null;

  return (
    <div className={cn("mt-2", className)}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-fill py-1 pr-2.5 pl-1.5 text-[12px] font-medium text-fg-secondary transition-colors hover:bg-fill-hover hover:text-fg"
      >
        <span className="flex -space-x-1.5">
          {sources.slice(0, 4).map((s) => (
            <span
              key={s.id}
              className={cn(
                "flex size-5 items-center justify-center rounded-full text-[11px] font-medium ring-2 ring-canvas",
                badgeTone[s.tone ?? "neutral"]
              )}
            >
              {s.badge}
            </span>
          ))}
        </span>
        <span className="w-num">{sources.length} 个来源</span>
        <ChevronDown
          className={cn(
            "size-3.5 transition-transform duration-[var(--w-dur-fast)]",
            open && "rotate-180"
          )}
        />
      </button>

      <div className="w-collapse" data-open={open}>
        <div>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {sources.map((s) => (
              <div
                key={s.id}
                className="w-paper flex items-start gap-2.5 rounded-[var(--w-radius-lg)] p-2.5"
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-medium",
                    badgeTone[s.tone ?? "neutral"]
                  )}
                >
                  {s.badge}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-[13px] font-medium text-fg">{s.title}</span>
                    <ArrowUpRightFromSquare className="size-3 shrink-0 text-fg-muted" />
                  </div>
                  <div className="truncate font-mono text-[11px] text-fg-muted">{s.domain}</div>
                  {s.snippet && (
                    <p className="mt-1 line-clamp-2 text-[12px] leading-[17px] text-fg-secondary">
                      {s.snippet}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
