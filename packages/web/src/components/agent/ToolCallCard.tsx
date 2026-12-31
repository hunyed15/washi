"use client";

import { useState } from "react";
import { Check, ChevronDown, CircleExclamation, Terminal } from "@gravity-ui/icons";
import { cn } from "../../utils";
import { useWashi } from "../WashiProvider";
import type { ToolCallItem } from "./types";

export interface ToolCallCardProps {
  tool: ToolCallItem;
  defaultOpen?: boolean;
  className?: string;
}

export function ToolCallCard({ tool, defaultOpen = false, className }: ToolCallCardProps) {
  const { messages } = useWashi();
  const [open, setOpen] = useState(defaultOpen);
  const expandable = Boolean(tool.input || tool.output);

  return (
    <div className={cn("w-paper rounded-[var(--w-radius-lg)] transition-shadow", className)}>
      <button
        type="button"
        disabled={!expandable}
        aria-expanded={expandable ? open : undefined}
        onClick={() => expandable && setOpen((v) => !v)}
        className={cn(
          "flex w-full items-center justify-between gap-3 px-3 py-2 text-left",
          expandable && "cursor-pointer"
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-[var(--w-radius-md)] bg-fill text-fg-secondary">
            <Terminal className="size-3.5" />
          </span>
          <span className="shrink-0 font-mono text-[12.5px] font-medium text-fg">{tool.name}</span>
          <span className="truncate text-[13px] text-fg-secondary">{tool.summary}</span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {tool.durationMs !== undefined && (
            <span className="w-num text-[12px] text-fg-muted">{tool.durationMs}ms</span>
          )}
          {tool.status === "running" && (
            <span className="w-iris-spinner size-3.5 rounded-full" aria-label={messages.running} />
          )}
          {tool.status === "success" && (
            <span className="flex size-4 items-center justify-center rounded-full bg-success-soft text-success-fg">
              <Check className="size-2.5" />
            </span>
          )}
          {tool.status === "error" && (
            <span className="flex size-4 items-center justify-center rounded-full bg-danger-soft text-danger-fg">
              <CircleExclamation className="size-3" />
            </span>
          )}
          {expandable && (
            <ChevronDown
              className={cn(
                "size-3.5 text-fg-muted transition-transform duration-[var(--w-dur-fast)]",
                open && "rotate-180"
              )}
            />
          )}
        </div>
      </button>

      {expandable && (
        <div className="w-collapse" data-open={open}>
          <div>
            <div className="space-y-2 border-t border-separator px-3 py-2.5">
              {tool.input && (
                <div>
                  <div className="mb-1 text-[11px] font-medium text-fg-muted">{messages.inputLabel}</div>
                  <pre className="overflow-x-auto rounded-[var(--w-radius-lg)] bg-canvas px-2.5 py-2 font-mono text-[12px] leading-[18px] text-fg-secondary">
                    {tool.input}
                  </pre>
                </div>
              )}
              {tool.output && (
                <div>
                  <div className="mb-1 text-[11px] font-medium text-fg-muted">{messages.outputLabel}</div>
                  <pre className="overflow-x-auto rounded-[var(--w-radius-lg)] bg-canvas px-2.5 py-2 font-mono text-[12px] leading-[18px] text-fg">
                    {tool.output}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
