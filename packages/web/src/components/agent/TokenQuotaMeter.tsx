"use client";

import { useRef, useState } from "react";
import { ChevronDown, Layers } from "@gravity-ui/icons";
import { computeQuotaPercent } from "@washi/core";
import { cn } from "../../utils";
import { Button } from "../Button";
import { ProgressBar } from "../Feedback";
import { FloatingPortal } from "../FloatingPortal";
import { useWashi } from "../WashiProvider";

export interface TokenSegment {
  id: string;
  label: string;
  tokens: number;
  tone?: "accent" | "success" | "warning" | "default";
}

export interface TokenQuotaMeterProps {
  usedTokens: number;
  limitTokens: number;
  segments: TokenSegment[];
  onCompact?: () => void;
  className?: string;
}

function formatK(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

export function TokenQuotaMeter({
  usedTokens,
  limitTokens,
  segments,
  onCompact,
  className,
}: TokenQuotaMeterProps) {
  const { messages } = useWashi();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pct = computeQuotaPercent(usedTokens, limitTokens);

  return (
    <div className={cn("relative inline-block", className)}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-paper inline-flex h-8 cursor-pointer items-center gap-2 rounded-[var(--w-radius-md)] px-3 text-[12px] font-medium text-fg transition-shadow hover:shadow-raised"
      >
        <Layers className="size-3.5 text-accent" />
        <span className="w-num font-mono">
          {formatK(usedTokens)} / {formatK(limitTokens)}
        </span>
        <span className="w-num rounded-[var(--w-radius-sm)] bg-fill px-1.5 py-0.5 text-[11px] text-fg-secondary">
          {pct}%
        </span>
        <ChevronDown
          className={cn("size-3 text-fg-muted transition-transform", open && "rotate-180")}
        />
      </button>

      <FloatingPortal
        open={open}
        anchorRef={triggerRef}
        onClose={() => setOpen(false)}
        placement="bottom-start"
        minWidth={288}
        className="rounded-[var(--w-radius-lg)] p-3.5"
      >
        <div className="flex items-center justify-between text-[12.5px] font-medium text-fg">
          <span>{messages.contextDetail}</span>
          <span className="w-num font-mono text-fg-muted">{pct}%</span>
        </div>

        <div className="mt-3 flex flex-col gap-2.5">
          {segments.map((seg) => (
            <ProgressBar
              key={seg.id}
              label={`${seg.label} (${formatK(seg.tokens)})`}
              value={computeQuotaPercent(seg.tokens, limitTokens)}
              tone={seg.tone ?? "accent"}
              size="sm"
            />
          ))}
        </div>

        {onCompact && (
          <div className="mt-3 border-t border-separator pt-2.5">
            <Button
              variant="secondary"
              size="xs"
              className="w-full"
              onPress={() => {
                onCompact();
                setOpen(false);
              }}
            >
              {messages.compactHistory}
            </Button>
          </div>
        )}
      </FloatingPortal>
    </div>
  );
}
