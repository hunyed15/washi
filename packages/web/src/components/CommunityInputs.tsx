"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type Ref } from "react";
import { Check, ChevronDown, Eye, EyeSlash, Magnifier, Xmark } from "@gravity-ui/icons";
import {
  evaluatePasswordStrength,
  getDatePresetRange,
  type DatePresetKey,
  type WashiTone,
} from "@washi/core";
import { cn } from "../utils";
import { Chip } from "./Chip";
import { FloatingPortal } from "./FloatingPortal";
import { DateRangePicker, type DateRangeValue } from "./FormAdvanced";
import { useWashi } from "./WashiProvider";

/* ---------- MultiSelect (Full Keyboard + Click-Outside + ARIA 1.2) ---------- */
export interface MultiSelectOption {
  value: string;
  label: string;
  group?: string;
  hint?: string;
}

export interface MultiSelectProps {
  ref?: Ref<HTMLInputElement>;
  name?: string;
  label?: string;
  description?: string;
  error?: string;
  placeholder?: string;
  options: MultiSelectOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (values: string[]) => void;
  onBlur?: () => void;
  maxVisibleTags?: number;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
}

export function MultiSelect({
  ref,
  name,
  label,
  description,
  error,
  placeholder,
  options,
  value,
  defaultValue = [],
  onChange,
  onBlur,
  maxVisibleTags = 4,
  disabled = false,
  readOnly = false,
  className,
}: MultiSelectProps) {
  const { messages } = useWashi();
  const inputId = useId();
  const listboxId = useId();
  const msgId = useId();
  const [internal, setInternal] = useState<string[]>(defaultValue);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = value ?? internal;
  const update = (next: string[]) => {
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };

  const optionMap = useMemo(() => new Map(options.map((o) => [o.value, o])), [options]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        o.value.toLowerCase().includes(q) ||
        (o.hint?.toLowerCase().includes(q) ?? false)
    );
  }, [options, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, open]);

  const toggle = (val: string) => {
    if (disabled) return;
    if (selected.includes(val)) {
      update(selected.filter((item) => item !== val));
    } else {
      update([...selected, val]);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) {
        setOpen(true);
      } else if (filtered.length > 0) {
        setActiveIndex((idx) => (idx + 1) % filtered.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (filtered.length > 0) {
        setActiveIndex((idx) => (idx - 1 + filtered.length) % filtered.length);
      }
    } else if (e.key === "Enter" && open && filtered[activeIndex]) {
      e.preventDefault();
      toggle(filtered[activeIndex].value);
    } else if (e.key === "Backspace" && !query && selected.length > 0) {
      update(selected.slice(0, -1));
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const visible = selected.slice(0, maxVisibleTags);
  const overflowCount = Math.max(0, selected.length - maxVisibleTags);
  const activeOptId = open && filtered[activeIndex] ? `${listboxId}-opt-${activeIndex}` : undefined;

  return (
    <div ref={containerRef} className={cn("relative flex w-full flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={inputId} className="text-[13px] font-medium text-fg">
          {label}
        </label>
      )}

      <div
        ref={triggerRef}
        onClick={() => {
          if (!disabled && !readOnly) {
            setOpen(true);
            inputRef.current?.focus();
          }
        }}
        className={cn(
          "w-field-surface flex min-h-[var(--w-h-md)] w-full flex-wrap items-center gap-1.5 rounded-[var(--w-radius-md)] px-2 py-1 transition-shadow",
          open && "w-active-ring",
          error && "shadow-[0_0_0_1.5px_var(--w-danger)]",
          disabled && "pointer-events-none opacity-50"
        )}
      >
        {visible.map((val) => {
          const item = optionMap.get(val);
          return (
            <span
              key={val}
              className="inline-flex h-6 items-center gap-1 rounded-[var(--w-radius-md)] bg-fill px-2 text-[12px] font-medium text-fg"
            >
              <span>{item?.label ?? val}</span>
              <button
                type="button"
                aria-label={`移除 ${item?.label ?? val}`}
                onClick={(e) => {
                  e.stopPropagation();
                  toggle(val);
                }}
                className="cursor-pointer rounded-[var(--w-radius-sm)] p-0.5 text-fg-muted hover:bg-surface hover:text-fg"
              >
                <Xmark className="size-3" />
              </button>
            </span>
          );
        })}

        {overflowCount > 0 && (
          <Chip size="xs" tone="neutral">
            +{overflowCount}
          </Chip>
        )}

        <input
          ref={(el) => {
            inputRef.current = el;
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }}
          id={inputId}
          name={name}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-activedescendant={activeOptId}
          aria-autocomplete="list"
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={
            [description && `${inputId}-desc`, error && msgId].filter(Boolean).join(" ") ||
            undefined
          }
          aria-label={!label ? (placeholder ?? messages.searchPlaceholder) : undefined}
          value={query}
          disabled={disabled}
          readOnly={readOnly}
          onFocus={() => {
            if (!readOnly) setOpen(true);
          }}
          onBlur={onBlur}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!open && !readOnly) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={selected.length === 0 ? (placeholder ?? messages.selectPlaceholder) : ""}
          className="min-w-[80px] flex-1 bg-transparent px-1 text-[13px] text-fg outline-none placeholder:text-fg-muted"
        />

        <div className="ml-auto flex items-center gap-1 pr-0.5">
          {selected.length > 0 && (
            <button
              type="button"
              aria-label={messages.clearSelection}
              onClick={(e) => {
                e.stopPropagation();
                update([]);
              }}
              className="cursor-pointer rounded-[var(--w-radius-sm)] p-1 text-fg-muted hover:bg-fill hover:text-fg"
            >
              <Xmark className="size-3.5" />
            </button>
          )}
          <button
            type="button"
            aria-label={open ? "收起选项" : "展开选项"}
            onClick={(e) => {
              e.stopPropagation();
              setOpen((o) => !o);
            }}
            className="cursor-pointer rounded-[var(--w-radius-sm)] p-1 text-fg-muted hover:bg-fill hover:text-fg"
          >
            <ChevronDown className={cn("size-3.5 transition-transform", open && "rotate-180")} />
          </button>
        </div>
      </div>

      <FloatingPortal
        open={open}
        anchorRef={triggerRef}
        onClose={() => setOpen(false)}
        matchWidth
        id={listboxId}
        role="listbox"
        aria-multiselectable
        className="overflow-hidden p-1.5"
      >
        <div className="mb-1 flex items-center justify-between border-b border-separator px-2 pb-1.5 text-[11.5px] text-fg-muted">
          <span className="inline-flex items-center gap-1">
            <Magnifier className="size-3" />
            共 {filtered.length} 项 · 已选 {selected.length}
          </span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="cursor-pointer rounded-[var(--w-radius-sm)] px-1.5 py-0.5 text-fg-secondary hover:bg-fill hover:text-fg"
          >
            {messages.done}
          </button>
        </div>

        <div className="max-h-48 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="px-3 py-4 text-center text-[12px] text-fg-muted">
              {messages.emptyData}
            </div>
          ) : (
            filtered.map((opt, idx) => {
              const isSelected = selected.includes(opt.value);
              const isHighlighted = idx === activeIndex;
              return (
                <button
                  key={opt.value}
                  id={`${listboxId}-opt-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => toggle(opt.value)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-[var(--w-radius-md)] px-2.5 py-1.5 text-left text-[13px] transition-colors",
                    isSelected
                      ? "bg-accent-soft text-accent-soft-fg"
                      : isHighlighted
                        ? "bg-fill text-fg"
                        : "text-fg hover:bg-fill"
                  )}
                >
                  <div className="min-w-0">
                    <div className="truncate font-medium">{opt.label}</div>
                    {opt.hint && (
                      <div className="truncate text-[11px] text-fg-muted">{opt.hint}</div>
                    )}
                  </div>
                  <span
                    className={cn(
                      "flex size-4 shrink-0 items-center justify-center rounded-[var(--w-radius-sm)] border",
                      isSelected
                        ? "border-accent bg-accent text-accent-fg"
                        : "border-separator bg-surface"
                    )}
                  >
                    {isSelected && <Check className="size-3" />}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </FloatingPortal>

      {error ? (
        <span id={msgId} role="alert" className="text-[12px] text-danger-fg">
          {error}
        </span>
      ) : (
        description && (
          <span id={`${inputId}-desc`} className="text-[12px] text-fg-muted">
            {description}
          </span>
        )
      )}
    </div>
  );
}

/* ---------- PasswordInput (Strength Meter + Visibility Toggle) ---------- */
export interface PasswordInputProps {
  ref?: Ref<HTMLInputElement>;
  name?: string;
  label?: string;
  description?: string;
  error?: string;
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (val: string) => void;
  onBlur?: () => void;
  showStrengthMeter?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
}

const meterFillCls: Record<WashiTone, string> = {
  neutral: "bg-fill",
  accent: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
};

const meterTextCls: Record<WashiTone, string> = {
  neutral: "text-fg-muted",
  accent: "text-accent",
  success: "text-success-fg",
  warning: "text-warning-fg",
  danger: "text-danger-fg",
};

export function PasswordInput({
  ref,
  name,
  label,
  description,
  error,
  placeholder,
  value,
  defaultValue = "",
  onChange,
  onBlur,
  showStrengthMeter = true,
  disabled = false,
  readOnly = false,
  className,
}: PasswordInputProps) {
  const { locale, messages } = useWashi();
  const inputId = useId();
  const msgId = useId();
  const [internal, setInternal] = useState(defaultValue);
  const [visible, setVisible] = useState(false);

  const val = value ?? internal;
  const strength = useMemo(() => evaluatePasswordStrength(val, locale), [val, locale]);

  const handleChange = (next: string) => {
    if (value === undefined) setInternal(next);
    onChange?.(next);
  };

  const ruleItems = [
    {
      key: "length",
      label: locale === "en-US" ? "8+ chars" : locale === "zh-TW" ? "至少 8 位" : "至少 8 位",
      pass: strength.checks.length,
    },
    {
      key: "upper",
      label: locale === "en-US" ? "Uppercase" : locale === "zh-TW" ? "含大寫字母" : "含大写字母",
      pass: strength.checks.upper,
    },
    {
      key: "number",
      label: locale === "en-US" ? "Number" : locale === "zh-TW" ? "含數字" : "含数字",
      pass: strength.checks.number,
    },
    {
      key: "symbol",
      label: locale === "en-US" ? "Symbol" : locale === "zh-TW" ? "含特殊字元" : "含特殊字符",
      pass: strength.checks.symbol,
    },
  ];

  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={inputId} className="text-[13px] font-medium text-fg">
          {label}
        </label>
      )}

      <div
        className={cn(
          "w-field-surface flex h-[var(--w-h-md)] items-center gap-2 rounded-[var(--w-radius-md)] px-3 transition-shadow focus-within:shadow-[0_0_0_2px_var(--w-focus)]",
          error && "shadow-[0_0_0_1.5px_var(--w-danger)]",
          disabled && "opacity-50"
        )}
      >
        <input
          ref={ref}
          id={inputId}
          name={name}
          type={visible ? "text" : "password"}
          value={val}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={
            [description && `${inputId}-desc`, error && msgId].filter(Boolean).join(" ") ||
            undefined
          }
          aria-label={!label ? (placeholder ?? messages.passwordPlaceholder) : undefined}
          onBlur={onBlur}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={placeholder ?? messages.passwordPlaceholder}
          className="min-w-0 flex-1 bg-transparent font-mono text-[13px] text-fg outline-none placeholder:font-sans placeholder:text-fg-muted"
        />
        <button
          type="button"
          aria-label={visible ? messages.hidePassword : messages.showPassword}
          onClick={() => setVisible((v) => !v)}
          className="cursor-pointer rounded-[var(--w-radius-md)] p-1 text-fg-muted transition-colors hover:bg-fill hover:text-fg"
        >
          {visible ? <EyeSlash className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>

      {error && (
        <span id={msgId} role="alert" className="text-[12px] text-danger-fg">
          {error}
        </span>
      )}

      {showStrengthMeter && (
        <div className="mt-0.5 flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4].map((slot) => (
              <span
                key={slot}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-colors",
                  strength.score >= slot ? meterFillCls[strength.tone] : "bg-fill"
                )}
              />
            ))}
            <span className={cn("w-num ml-1 text-[11px] font-medium", meterTextCls[strength.tone])}>
              {strength.label}
            </span>
          </div>

          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
            {ruleItems.map((rule) => (
              <span
                key={rule.key}
                className={cn(
                  "inline-flex items-center gap-1",
                  rule.pass ? "text-success-fg" : "text-fg-muted"
                )}
              >
                <Check className={cn("size-3", !rule.pass && "opacity-35")} />
                {rule.label}
              </span>
            ))}
          </div>
        </div>
      )}

      {description && (
        <span id={`${inputId}-desc`} className="text-[12px] text-fg-muted">
          {description}
        </span>
      )}
    </div>
  );
}

/* ---------- PresetDateRangePicker (HeroUI + Real-Clock Shortcut Presets) ---------- */
export interface PresetDateRangePickerProps {
  label?: string;
  description?: string;
  value?: DateRangeValue;
  defaultValue?: DateRangeValue;
  onChange?: (range: DateRangeValue) => void;
  presets?: Array<{ key: DatePresetKey; label: string }>;
  className?: string;
}

export function PresetDateRangePicker({
  label,
  description,
  value,
  defaultValue,
  onChange,
  presets,
  className,
}: PresetDateRangePickerProps) {
  const { messages } = useWashi();
  const resolvedPresets = useMemo<Array<{ key: DatePresetKey; label: string }>>(
    () =>
      presets ?? [
        { key: "today", label: messages.today },
        { key: "7d", label: messages.last7Days },
        { key: "month", label: messages.thisMonth },
        { key: "quarter", label: messages.thisQuarter },
      ],
    [presets, messages]
  );

  const [internal, setInternal] = useState<DateRangeValue | undefined>(
    () => defaultValue ?? getDatePresetRange("7d")
  );
  const [activePreset, setActivePreset] = useState<DatePresetKey | null>("7d");

  const current = value ?? internal;

  const applyPreset = (key: DatePresetKey) => {
    const range = getDatePresetRange(key);
    setActivePreset(key);
    if (value === undefined) setInternal(range);
    onChange?.(range);
  };

  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      <DateRangePicker
        label={label}
        description={description}
        value={current}
        onChange={(next) => {
          setActivePreset(null);
          if (value === undefined) setInternal(next);
          onChange?.(next);
        }}
      />

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] text-fg-muted">快捷范围</span>
        {resolvedPresets.map((p) => {
          const active = activePreset === p.key;
          return (
            <button
              key={p.key}
              type="button"
              onClick={() => applyPreset(p.key)}
              className={cn(
                "cursor-pointer rounded-[var(--w-radius-md)] px-2 py-0.5 text-[11.5px] font-medium transition-colors",
                active ? "bg-accent text-accent-fg" : "bg-fill text-fg-secondary hover:text-fg"
              )}
            >
              {p.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
