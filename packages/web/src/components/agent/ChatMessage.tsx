"use client";

import { useState, type ReactNode } from "react";
import { ArrowRotateLeft, Check, Copy, ThumbsUp } from "@gravity-ui/icons";
import { cn } from "../../utils";
import { useWashi } from "../WashiProvider";
import { AgentAvatar } from "./AgentAvatar";

export interface UserMessageProps {
  content: string;
  attachments?: Array<{ name: string }>;
  timestamp?: string;
  className?: string;
}

export function UserMessage({ content, attachments, timestamp, className }: UserMessageProps) {
  return (
    <div className={cn("flex flex-col items-end gap-1.5", className)}>
      {attachments && attachments.length > 0 && (
        <div className="flex flex-wrap justify-end gap-1.5">
          {attachments.map((a) => (
            <span
              key={a.name}
              className="w-paper inline-flex items-center rounded-full px-3 py-1 font-mono text-[12px] text-fg-secondary"
            >
              {a.name}
            </span>
          ))}
        </div>
      )}
      <div className="max-w-[82%] rounded-[var(--w-radius-lg)] bg-bubble px-4 py-2.5 text-[14px] leading-[22px] text-fg">
        {content}
      </div>
      {timestamp && <span className="w-num pr-1 text-[11.5px] text-fg-muted">{timestamp}</span>}
    </div>
  );
}

export interface AssistantMessageProps {
  agentName?: string;
  modelName?: string;
  streaming?: boolean;
  copyText?: string;
  onRegenerate?: () => void;
  children: ReactNode;
  className?: string;
}

export function AssistantMessage({
  agentName = "Washi Agent",
  modelName,
  streaming = false,
  copyText,
  onRegenerate,
  children,
  className,
}: AssistantMessageProps) {
  const { messages } = useWashi();
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);

  const handleCopy = () => {
    if (!copyText) return;
    navigator.clipboard?.writeText(copyText).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <article className={cn("group flex flex-col gap-2.5", className)}>
      <div className="flex items-center gap-2">
        <AgentAvatar size="sm" active={streaming} label={agentName} />
        <span className="text-[13px] font-medium text-fg">{agentName}</span>
        {modelName && (
          <span className="rounded-full bg-fill px-2 py-0.5 text-[11.5px] text-fg-muted">
            {modelName}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-3 pl-0 text-[14px] leading-[23px] text-fg sm:pl-8">
        {children}

        {!streaming && (copyText || onRegenerate) && (
          <div className="flex items-center gap-1 pt-0.5 text-fg-muted">
            {copyText && (
              <button
                type="button"
                onClick={handleCopy}
                aria-label={messages.copy}
                className="w-focus-ring inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-2 text-[12px] transition-colors hover:bg-fill hover:text-fg"
              >
                {copied ? <Check className="size-3.5 text-success-fg" /> : <Copy className="size-3.5" />}
                {copied && <span>{messages.copied}</span>}
              </button>
            )}
            <button
              type="button"
              onClick={() => setLiked((v) => !v)}
              aria-label={messages.helpful}
              aria-pressed={liked}
              className={cn(
                "w-focus-ring inline-flex size-7 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-fill",
                liked ? "text-accent" : "hover:text-fg"
              )}
            >
              <ThumbsUp className="size-3.5" />
            </button>
            {onRegenerate && (
              <button
                type="button"
                onClick={onRegenerate}
                aria-label={messages.regenerate}
                className="w-focus-ring inline-flex size-7 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-fill hover:text-fg"
              >
                <ArrowRotateLeft className="size-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
