"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Pencil, Xmark } from "@gravity-ui/icons";
import { cn } from "../utils";
import { useWashi } from "./WashiProvider";

/* ---------- CopyButton (Tactile Clipboard Action with Live Region) ---------- */
export interface CopyButtonProps {
  value: string;
  label?: string;
  copiedLabel?: string;
  showLabel?: boolean;
  variant?: "subtle" | "outline" | "ghost";
  size?: "xs" | "sm";
  timeoutMs?: number;
  onCopied?: (value: string) => void;
  className?: string;
}

export function CopyButton({
  value,
  label,
  copiedLabel,
  showLabel = false,
  variant = "ghost",
  size = "xs",
  timeoutMs = 1500,
  onCopied,
  className,
}: CopyButtonProps) {
  const { messages } = useWashi();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      let ok = false;
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        ok = true;
      } else {
        const ta = document.createElement("textarea");
        ta.value = value;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = Boolean(document.execCommand?.("copy"));
        document.body.removeChild(ta);
      }
      if (!ok) return;
      setCopied(true);
      onCopied?.(value);
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), timeoutMs);
    } catch {
      // Ignore clipboard permission errors in restricted contexts
    }
  };

  const idleText = label ?? messages.copy;
  const doneText = copiedLabel ?? messages.copied;

  return (
    <span className="inline-flex items-center">
      <button
        type="button"
        onClick={() => {
          void handleCopy();
        }}
        aria-label={copied ? doneText : idleText}
        className={cn(
          "w-focus-ring inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[var(--w-radius-md)] font-medium transition-[background-color,color,box-shadow,transform] duration-[var(--w-dur-fast)] ease-[var(--w-ease-out)] active:translate-y-[0.5px] motion-reduce:active:translate-y-0",
          size === "xs" ? "h-7 px-2 text-[11.5px]" : "h-8 px-2.5 text-[12.5px]",
          !showLabel && (size === "xs" ? "w-7 px-0" : "w-8 px-0"),
          variant === "outline" && "w-btn-secondary",
          variant === "subtle" && "bg-fill text-fg-secondary hover:bg-fill-hover hover:text-fg",
          variant === "ghost" && "text-fg-secondary hover:bg-fill hover:text-fg",
          className
        )}
      >
        {copied ? (
          <Check className="w-check-pop size-3.5 text-success-fg" aria-hidden="true" />
        ) : (
          <Copy className="size-3.5" aria-hidden="true" />
        )}
        {showLabel && <span>{copied ? doneText : idleText}</span>}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? doneText : ""}
      </span>
    </span>
  );
}

/* ---------- InlineEdit (Linear / Notion Click-to-Edit Text Primitive) ---------- */
export interface InlineEditProps {
  value: string;
  onSave: (nextValue: string) => void | Promise<void>;
  placeholder?: string;
  ariaLabel?: string;
  disabled?: boolean;
  emptyAllowed?: boolean;
  className?: string;
  inputClassName?: string;
}

export function InlineEdit({
  value,
  onSave,
  placeholder,
  ariaLabel,
  disabled = false,
  emptyAllowed = false,
  className,
  inputClassName,
}: InlineEditProps) {
  const { messages } = useWashi();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const cancel = () => {
    setDraft(value);
    setError(null);
    setEditing(false);
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  };

  const commit = async () => {
    if (saving) return;
    const trimmed = draft.trim();
    if (!emptyAllowed && !trimmed) {
      cancel();
      return;
    }
    if (trimmed === value) {
      setEditing(false);
      setError(null);
      window.requestAnimationFrame(() => triggerRef.current?.focus());
      return;
    }
    try {
      setSaving(true);
      setError(null);
      await onSave(trimmed);
      setEditing(false);
      window.requestAnimationFrame(() => triggerRef.current?.focus());
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  if (!editing) {
    return (
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel ?? `${messages.edit}: ${value || placeholder || ""}`}
        onClick={() => !disabled && setEditing(true)}
        className={cn(
          "w-focus-ring group inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-[var(--w-radius-md)] px-1.5 py-1 text-left text-[13.5px] font-medium text-fg transition-colors hover:bg-fill disabled:cursor-not-allowed disabled:opacity-55",
          className
        )}
      >
        <span className={cn("truncate", !value && "text-fg-muted")}>
          {value || placeholder || messages.edit}
        </span>
        {!disabled && (
          <Pencil
            aria-hidden="true"
            className="size-3 shrink-0 text-fg-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
          />
        )}
      </button>
    );
  }

  return (
    <div className={cn("inline-flex flex-col gap-1", className)}>
      <div className="inline-flex items-center gap-1.5">
        <input
          ref={inputRef}
          type="text"
          value={draft}
          disabled={saving}
          aria-label={ariaLabel ?? messages.edit}
          aria-invalid={Boolean(error) || undefined}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void commit();
            } else if (e.key === "Escape") {
              e.preventDefault();
              cancel();
            }
          }}
          className={cn(
            "w-field-surface w-focus-ring h-8 min-w-[160px] rounded-[var(--w-radius-md)] px-2.5 text-[13.5px] text-fg",
            inputClassName
          )}
        />
        <button
          type="button"
          disabled={saving}
          aria-label={saving ? messages.saving : messages.save}
          onClick={() => {
            void commit();
          }}
          className="w-btn-primary w-focus-ring inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--w-radius-md)] disabled:opacity-55"
        >
          <Check className="size-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          disabled={saving}
          aria-label={messages.cancel}
          onClick={cancel}
          className="w-btn-secondary w-focus-ring inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--w-radius-md)] disabled:opacity-55"
        >
          <Xmark className="size-3.5" aria-hidden="true" />
        </button>
      </div>
      {error && (
        <span role="alert" className="text-[11.5px] font-medium text-danger-fg">
          {error}
        </span>
      )}
    </div>
  );
}
