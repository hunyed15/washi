"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowRotateRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Terminal,
  ThumbsDown,
  ThumbsUp,
} from "@gravity-ui/icons";
import { cn } from "../../utils";
import { useWashi } from "../WashiProvider";

/* ---------- WelcomePrompts (Ant Design X / assistant-ui style) ---------- */
export interface WelcomePromptItem {
  id: string;
  title: string;
  description?: string;
  prompt: string;
  tag?: string;
  icon?: ReactNode;
}

export interface WelcomePromptsProps {
  title?: string;
  subtitle?: string;
  prompts: WelcomePromptItem[];
  onSelect: (item: WelcomePromptItem) => void;
  className?: string;
}

export function WelcomePrompts({
  title = "有什么可以帮你的？",
  subtitle = "选择一个高频工作流开始，或直接在下方输入问题",
  prompts,
  onSelect,
  className,
}: WelcomePromptsProps) {
  return (
    <div className={cn("w-paper flex flex-col gap-4 rounded-[var(--w-radius-lg)] p-5", className)}>
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-[var(--w-radius-lg)] bg-accent text-accent-fg">
          <Terminal className="size-4" />
        </span>
        <div>
          <h3 className="text-[16px] font-semibold text-fg">{title}</h3>
          <p className="mt-0.5 text-[12.5px] text-fg-muted">{subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {prompts.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item)}
            className="flex cursor-pointer flex-col items-start gap-1.5 rounded-[var(--w-radius-lg)] border border-separator bg-surface-muted/40 p-3 text-left transition-[background-color,border-color,box-shadow] duration-[var(--w-dur-fast)] hover:border-accent/40 hover:bg-surface hover:shadow-raised"
          >
            <div className="flex w-full items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[13px] font-medium text-fg">
                {item.icon && <span className="text-accent">{item.icon}</span>}
                <span>{item.title}</span>
              </div>
              {item.tag && (
                <span className="rounded-[var(--w-radius-sm)] bg-fill px-1.5 py-0.5 text-[11px] text-fg-muted">
                  {item.tag}
                </span>
              )}
            </div>
            {item.description && (
              <p className="text-[12px] leading-[18px] text-fg-secondary">{item.description}</p>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- MessageActions (Vercel AI Elements / assistant-ui style) ---------- */
export interface MessageActionsProps {
  contentToCopy: string;
  branchIndex?: number;
  branchCount?: number;
  onBranchChange?: (nextIndex: number) => void;
  onRegenerate?: () => void;
  onFeedback?: (vote: "up" | "down" | null) => void;
  extra?: ReactNode;
  className?: string;
}

export function MessageActions({
  contentToCopy,
  branchIndex = 1,
  branchCount = 1,
  onBranchChange,
  onRegenerate,
  onFeedback,
  extra,
  className,
}: MessageActionsProps) {
  const { messages } = useWashi();
  const [copied, setCopied] = useState(false);
  const [vote, setVote] = useState<"up" | "down" | null>(null);

  const handleCopy = () => {
    navigator.clipboard?.writeText(contentToCopy).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const toggleVote = (next: "up" | "down") => {
    const resolved = vote === next ? null : next;
    setVote(resolved);
    onFeedback?.(resolved);
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-1 text-[11.5px] text-fg-muted", className)}>
      {branchCount > 1 && (
        <div className="mr-1 inline-flex items-center gap-0.5 rounded-[var(--w-radius-md)] border border-separator bg-surface px-1 py-0.5">
          <button
            type="button"
            disabled={branchIndex <= 1}
            aria-label="上一版本回复"
            onClick={() => onBranchChange?.(branchIndex - 1)}
            className="cursor-pointer rounded-[var(--w-radius-sm)] p-0.5 hover:bg-fill hover:text-fg disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft className="size-3" />
          </button>
          <span className="w-num px-1 font-mono text-[11px] font-medium text-fg-secondary">
            {branchIndex}/{branchCount}
          </span>
          <button
            type="button"
            disabled={branchIndex >= branchCount}
            aria-label="下一版本回复"
            onClick={() => onBranchChange?.(branchIndex + 1)}
            className="cursor-pointer rounded-[var(--w-radius-sm)] p-0.5 hover:bg-fill hover:text-fg disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronRight className="size-3" />
          </button>
        </div>
      )}

      <button
        type="button"
        onClick={handleCopy}
        className="w-focus-ring inline-flex cursor-pointer items-center gap-1 rounded-[var(--w-radius-md)] px-2 py-1 transition-colors hover:bg-fill hover:text-fg"
      >
        {copied ? <Check className="size-3.5 text-success-fg" /> : <Copy className="size-3.5" />}
        <span>{copied ? messages.copied : messages.copy}</span>
      </button>

      {onRegenerate && (
        <button
          type="button"
          onClick={onRegenerate}
          className="w-focus-ring inline-flex cursor-pointer items-center gap-1 rounded-[var(--w-radius-md)] px-2 py-1 transition-colors hover:bg-fill hover:text-fg"
        >
          <ArrowRotateRight className="size-3.5" />
          <span>{messages.regenerate}</span>
        </button>
      )}

      <button
        type="button"
        aria-label={messages.helpful}
        aria-pressed={vote === "up"}
        onClick={() => toggleVote("up")}
        className={cn(
          "w-focus-ring cursor-pointer rounded-[var(--w-radius-md)] p-1.5 transition-colors",
          vote === "up"
            ? "bg-success-soft text-success-fg"
            : "hover:bg-fill hover:text-fg"
        )}
      >
        <ThumbsUp className="size-3.5" />
      </button>

      <button
        type="button"
        aria-label={messages.needsWork}
        aria-pressed={vote === "down"}
        onClick={() => toggleVote("down")}
        className={cn(
          "w-focus-ring cursor-pointer rounded-[var(--w-radius-md)] p-1.5 transition-colors",
          vote === "down"
            ? "bg-danger-soft text-danger-fg"
            : "hover:bg-fill hover:text-fg"
        )}
      >
        <ThumbsDown className="size-3.5" />
      </button>

      {extra}
    </div>
  );
}

/* ---------- AutoScrollContainer (StickToBottom smart viewport) ---------- */
export interface AutoScrollContainerProps {
  children: ReactNode;
  maxHeightClass?: string;
  watchKey?: string | number;
  className?: string;
}

export function AutoScrollContainer({
  children,
  maxHeightClass = "max-h-72",
  watchKey,
  className,
}: AutoScrollContainerProps) {
  const { messages } = useWashi();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(true);

  useEffect(() => {
    const el = scrollRef.current;
    if (el && pinned) {
      el.scrollTop = el.scrollHeight;
    }
  }, [watchKey, pinned]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    setPinned(distance < 24);
  };

  const scrollToBottom = () => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    setPinned(true);
  };

  return (
    <div className={cn("relative", className)}>
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className={cn("overflow-y-auto pr-1", maxHeightClass)}
      >
        {children}
      </div>

      {!pinned && (
        <button
          type="button"
          onClick={scrollToBottom}
          className="w-overlay w-focus-ring absolute right-3 bottom-2 inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium text-fg shadow-raised transition-transform hover:-translate-y-0.5"
        >
          <ArrowDown className="size-3" />
          {messages.scrollToBottom}
        </button>
      )}
    </div>
  );
}
