"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ShieldCheck } from "@gravity-ui/icons";
import { cn } from "../../utils";
import { Button } from "../Button";
import { Chip } from "../Chip";
import { useWashi } from "../WashiProvider";
import type { ApprovalRequest } from "./types";

export interface ApprovalCardProps {
  request: ApprovalRequest;
  onDecide: (optionId: string, note?: string) => void;
  onSkip?: () => void;
  enableHotkeys?: boolean;
  className?: string;
}

export function ApprovalCard({
  request,
  onDecide,
  onSkip,
  enableHotkeys = true,
  className,
}: ApprovalCardProps) {
  const { messages } = useWashi();
  const defaultId =
    request.options.find((o) => o.recommended)?.id ?? request.options[0]?.id ?? "";
  const [selected, setSelected] = useState(defaultId);
  const [note, setNote] = useState("");
  const sectionRef = useRef<HTMLElement>(null);

  // Reset selected option whenever a new approval request arrives
  useEffect(() => {
    setSelected(defaultId);
    setNote("");
  }, [request.id, defaultId]);

  useEffect(() => {
    if (!enableHotkeys || request.resolved) return;
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }
      // Avoid hijacking keys when a modal dialog is open or when another card isn't focused/latest
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      const cards = document.querySelectorAll('[data-washi-approval="active"]');
      if (cards.length > 1 && cards[cards.length - 1] !== sectionRef.current) return;

      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < request.options.length) {
        e.preventDefault();
        setSelected(request.options[idx].id);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [enableHotkeys, request.options, request.resolved]);

  if (request.resolved) {
    return (
      <div
        className={cn(
          "w-paper flex items-center justify-between gap-3 rounded-[var(--w-radius-lg)] px-4 py-3",
          className
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={cn(
              "flex size-6 shrink-0 items-center justify-center rounded-full",
              request.resolved.skipped
                ? "bg-fill text-fg-secondary"
                : "bg-success-soft text-success-fg"
            )}
          >
            <ShieldCheck className="size-3.5" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-medium text-fg">
              {request.resolved.skipped ? "已跳过写入" : request.resolved.optionLabel}
            </div>
            {request.resolved.note && (
              <div className="truncate text-[12px] text-fg-secondary">
                补充说明：{request.resolved.note}
              </div>
            )}
          </div>
        </div>
        <span className="w-num shrink-0 text-[12px] text-fg-muted">
          {request.resolved.decidedAt}
        </span>
      </div>
    );
  }

  return (
    <section
      ref={sectionRef}
      data-washi-approval="active"
      aria-label="需要你的确认"
      className={cn("w-paper overflow-hidden rounded-[var(--w-radius-lg)]", className)}
    >
      <div className="flex items-center justify-between gap-2 border-b border-separator px-4 py-2.5">
        <div className="flex items-center gap-2 text-[13.5px] font-medium text-fg">
          <span className="size-2 shrink-0 rounded-full bg-warning" />
          <span>{request.title}</span>
        </div>
        {request.scope && (
          <Chip tone="neutral" size="xs">
            {request.scope}
          </Chip>
        )}
      </div>

      <div className="p-4">
        <p className="text-[13px] leading-[19px] text-fg-secondary">{request.description}</p>

        <div role="radiogroup" aria-label={request.title} className="mt-3 flex flex-col gap-1.5">
          {request.options.map((opt, idx) => {
            const active = selected === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                tabIndex={active ? 0 : -1}
                aria-checked={active}
                onClick={() => setSelected(opt.id)}
                onKeyDown={(e) => {
                  const len = request.options.length;
                  if (len === 0) return;
                  let nextIdx = -1;
                  if (e.key === "ArrowDown" || e.key === "ArrowRight") nextIdx = (idx + 1) % len;
                  else if (e.key === "ArrowUp" || e.key === "ArrowLeft") nextIdx = (idx - 1 + len) % len;
                  else if (e.key === "Home") nextIdx = 0;
                  else if (e.key === "End") nextIdx = len - 1;
                  if (nextIdx !== -1) {
                    e.preventDefault();
                    setSelected(request.options[nextIdx].id);
                    const radios = e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="radio"]');
                    radios?.[nextIdx]?.focus();
                  }
                }}
                className={cn(
                  "w-focus-ring flex w-full cursor-pointer items-center justify-between gap-3 rounded-[var(--w-radius-lg)] px-3 py-2.5 text-left transition-[background-color,box-shadow] duration-[var(--w-dur-fast)]",
                  active
                    ? "bg-surface w-active-ring"
                    : "bg-fill hover:bg-fill-hover"
                )}
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <span
                    className={cn(
                      "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                      active ? "border-fg bg-fg text-surface" : "border-border-strong bg-surface"
                    )}
                  >
                    {active && <Check className="size-2.5" />}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[13px] font-medium text-fg">
                      <span>{opt.label}</span>
                      {opt.recommended && (
                        <Chip tone="neutral" size="xs">
                          {messages.recommended}
                        </Chip>
                      )}
                    </div>
                    {opt.description && (
                      <div className="mt-0.5 text-[12px] text-fg-secondary">{opt.description}</div>
                    )}
                  </div>
                </div>
                <kbd className="w-num hidden h-5 min-w-5 shrink-0 items-center justify-center rounded-[var(--w-radius-md)] bg-surface px-1.5 font-mono text-[11px] text-fg-muted shadow-paper sm:inline-flex">
                  {idx + 1}
                </kbd>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="补充约束条件（可选）…"
            aria-label="补充约束条件"
            className="h-8 flex-1 rounded-[var(--w-radius-md)] bg-fill px-3 text-[13px] text-fg placeholder:text-fg-muted focus:bg-surface focus:shadow-[0_0_0_2px_var(--w-accent)] focus:outline-none"
          />
          <div className="flex items-center justify-end gap-2">
            {onSkip && (
              <Button variant="ghost" size="sm" onPress={onSkip}>
                {messages.skip}
              </Button>
            )}
            <Button
              variant="ink"
              size="sm"
              onPress={() => onDecide(selected, note.trim() || undefined)}
            >
              {messages.confirm}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
