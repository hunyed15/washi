"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, Magnifier, Plus } from "@gravity-ui/icons";
import { cn } from "../utils";
import { FloatingPortal } from "./FloatingPortal";
import { useWashi } from "./WashiProvider";

export interface FacetedFilterOption {
  value: string;
  label: string;
  count?: number;
  icon?: ReactNode;
}

export interface FacetedFilterProps {
  title: string;
  options: FacetedFilterOption[];
  selected: string[];
  onChange: (next: string[]) => void;
  searchable?: boolean;
  maxVisibleTags?: number;
  className?: string;
}

export function FacetedFilter({
  title,
  options,
  selected,
  onChange,
  searchable,
  maxVisibleTags = 2,
  className,
}: FacetedFilterProps) {
  const { messages } = useWashi();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const showSearch = searchable ?? options.length > 5;
  const selectedSet = useMemo(() => new Set(selected), [selected]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q)
    );
  }, [options, query]);

  useEffect(() => {
    if (!open) return;
    setActiveIdx(0);
    const raf = window.requestAnimationFrame(() => {
      if (showSearch && searchRef.current) searchRef.current.focus();
      else optionRefs.current[0]?.focus();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [open, showSearch]);

  const toggle = (val: string) => {
    if (selectedSet.has(val)) {
      onChange(selected.filter((v) => v !== val));
    } else {
      onChange([...selected, val]);
    }
  };

  const selectedOptions = options.filter((o) => selectedSet.has(o.value));

  const focusOption = (nextIdx: number) => {
    if (filtered.length === 0) return;
    const bounded = (nextIdx + filtered.length) % filtered.length;
    setActiveIdx(bounded);
    optionRefs.current[bounded]?.focus();
  };

  return (
    <div className={cn("inline-flex", className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "w-focus-ring inline-flex h-[var(--w-h-sm)] cursor-pointer items-center gap-1.5 rounded-[var(--w-radius-md)] border border-dashed px-2.5 text-[12.5px] font-medium transition-colors",
          selected.length > 0
            ? "border-border-strong bg-surface text-fg hover:bg-surface-muted/60"
            : "border-border-strong bg-surface text-fg-secondary hover:bg-fill hover:text-fg"
        )}
      >
        <Plus className="size-3.5 text-fg-muted" aria-hidden="true" />
        <span>{title}</span>

        {selected.length > 0 && (
          <>
            <span aria-hidden="true" className="mx-0.5 h-3.5 w-px bg-separator" />
            {selected.length > maxVisibleTags || selectedOptions.length !== selected.length ? (
              <span className="w-num rounded-[var(--w-radius-sm)] bg-accent-soft px-1.5 py-0.5 text-[11px] font-medium text-accent-soft-fg">
                {selected.length}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1">
                {selectedOptions.map((o) => (
                  <span
                    key={o.value}
                    className="rounded-[var(--w-radius-sm)] bg-fill px-1.5 py-0.5 text-[11px] font-medium text-fg"
                  >
                    {o.label}
                  </span>
                ))}
              </span>
            )}
          </>
        )}
      </button>

      <FloatingPortal
        open={open}
        anchorRef={triggerRef}
        onClose={() => {
          setOpen(false);
          setQuery("");
          triggerRef.current?.focus();
        }}
        placement="bottom-start"
        minWidth={224}
        className="rounded-[var(--w-radius-lg)] p-1.5"
      >
        {showSearch && (
          <div className="relative mb-1.5">
            <Magnifier
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-fg-muted"
            />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIdx(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" && filtered.length > 0) {
                  e.preventDefault();
                  focusOption(0);
                }
              }}
              placeholder={messages.searchPlaceholder}
              aria-label={title}
              className="w-field-surface w-focus-ring h-8 w-full rounded-[var(--w-radius-md)] pr-2.5 pl-8 text-[12.5px] text-fg placeholder:text-fg-muted"
            />
          </div>
        )}

        <div
          role="listbox"
          aria-multiselectable="true"
          aria-label={title}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              focusOption(activeIdx + 1);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              focusOption(activeIdx - 1);
            } else if (e.key === "Home") {
              e.preventDefault();
              focusOption(0);
            } else if (e.key === "End") {
              e.preventDefault();
              focusOption(filtered.length - 1);
            }
          }}
          className="flex max-h-56 flex-col gap-0.5 overflow-y-auto"
        >
          {filtered.length === 0 ? (
            <div className="px-2.5 py-4 text-center text-[12px] text-fg-muted">
              {messages.noMatches}
            </div>
          ) : (
            filtered.map((opt, idx) => {
              const checked = selectedSet.has(opt.value);
              return (
                <button
                  key={opt.value}
                  ref={(el) => {
                    optionRefs.current[idx] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={checked}
                  tabIndex={idx === activeIdx ? 0 : -1}
                  onFocus={() => setActiveIdx(idx)}
                  onClick={() => toggle(opt.value)}
                  className="w-focus-ring flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--w-radius-md)] px-2 py-1.5 text-left text-[12.5px] text-fg transition-colors hover:bg-fill"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex size-4 shrink-0 items-center justify-center rounded-[var(--w-radius-sm)] border transition-colors",
                        checked
                          ? "border-accent bg-accent text-accent-fg"
                          : "border-border-strong bg-surface"
                      )}
                    >
                      {checked && <Check className="w-check-pop size-3" />}
                    </span>
                    {opt.icon && (
                      <span className="shrink-0 text-fg-muted [&_svg]:size-3.5">{opt.icon}</span>
                    )}
                    <span className="truncate">{opt.label}</span>
                  </span>

                  {opt.count !== undefined && (
                    <span className="w-num shrink-0 font-mono text-[11.5px] text-fg-muted">
                      {opt.count}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        {selected.length > 0 && (
          <div className="mt-1.5 border-t border-separator pt-1.5">
            <button
              type="button"
              onClick={() => onChange([])}
              className="w-focus-ring w-full cursor-pointer rounded-[var(--w-radius-md)] px-2 py-1.5 text-center text-[12px] font-medium text-fg-secondary transition-colors hover:bg-fill hover:text-fg"
            >
              {messages.clearFilters}
            </button>
          </div>
        )}
      </FloatingPortal>
    </div>
  );
}
