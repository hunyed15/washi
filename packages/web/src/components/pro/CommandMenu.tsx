"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Magnifier } from "@gravity-ui/icons";
import { cn } from "../../utils";
import { useWashi } from "../WashiProvider";

export interface CommandItem {
  id: string;
  group: string;
  label: string;
  icon?: ReactNode;
  shortcut?: string[];
  onSelect?: () => void;
}

export interface CommandMenuProps {
  items: CommandItem[];
  placeholder?: string;
  compact?: boolean;
  shortcutHint?: string;
  onClose?: () => void;
  className?: string;
}

export function CommandMenu({
  items,
  placeholder,
  compact = false,
  shortcutHint = "⌘ K",
  onClose,
  className,
}: CommandMenuProps) {
  const { messages } = useWashi();
  const listboxId = useId();
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");
  const optionRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const { flat, grouped } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? items.filter(
          (i) => i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q)
        )
      : items;
    const map = new Map<string, CommandItem[]>();
    for (const item of list) {
      const arr = map.get(item.group) ?? [];
      arr.push(item);
      map.set(item.group, arr);
    }
    const grouped = Array.from(map.entries());
    return { flat: grouped.flatMap(([, entries]) => entries), grouped };
  }, [items, query]);

  useEffect(() => {
    if (flat.length === 0) {
      setActiveId("");
    } else if (!flat.some((item) => item.id === activeId)) {
      setActiveId(flat[0].id);
    }
  }, [flat, activeId]);

  useEffect(() => {
    if (!activeId) return;
    optionRefs.current[activeId]?.scrollIntoView?.({ block: "nearest" });
  }, [activeId]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      if (query) {
        setQuery("");
      } else {
        onClose?.();
      }
      return;
    }
    if (flat.length === 0) return;

    const currentIdx = Math.max(
      0,
      flat.findIndex((i) => i.id === activeId)
    );

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = flat[(currentIdx + 1) % flat.length];
      if (next) setActiveId(next.id);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = flat[(currentIdx - 1 + flat.length) % flat.length];
      if (prev) setActiveId(prev.id);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const selected = flat[currentIdx];
      selected?.onSelect?.();
    }
  };

  return (
    <div className={cn("w-studio overflow-hidden rounded-[var(--w-radius-lg)] text-left", className)}>
      <div className="flex items-center gap-2.5 border-b border-separator px-3.5 py-2.5">
        <Magnifier className="size-3.5 shrink-0 text-fg-muted" />
        <input
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={listboxId}
          aria-activedescendant={activeId ? `${listboxId}-${activeId}` : undefined}
          aria-autocomplete="list"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder ?? messages.commandPlaceholder}
          aria-label={placeholder ?? messages.commandPlaceholder}
          className="w-full bg-transparent text-[13px] text-fg placeholder:text-fg-muted focus:outline-none"
        />
        <kbd className="rounded-[var(--w-radius-sm)] border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-[11px] text-fg-muted">
          ESC
        </kbd>
      </div>

      <div
        id={listboxId}
        role="listbox"
        aria-label={messages.commandListLabel}
        className={cn(
          "flex flex-col gap-1.5 overflow-y-auto p-1.5",
          compact ? "max-h-[206px]" : "max-h-[276px]"
        )}
      >
        {grouped.map(([group, groupItems]) => (
          <div key={group}>
            <div className="px-2.5 pt-1 pb-1 text-[11px] font-medium text-fg-muted">{group}</div>
            <div className="flex flex-col gap-0.5">
              {groupItems.map((item) => {
                const active = item.id === activeId;
                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      optionRefs.current[item.id] = el;
                    }}
                    id={`${listboxId}-${item.id}`}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onMouseEnter={() => setActiveId(item.id)}
                    onClick={() => {
                      setActiveId(item.id);
                      item.onSelect?.();
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--w-radius-md)] px-2.5 py-1.5 text-[13px] transition-colors",
                      active ? "bg-fill font-medium text-fg" : "text-fg-secondary hover:text-fg"
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      {item.icon && (
                        <span
                          className={cn(
                            "flex size-6 shrink-0 items-center justify-center rounded-[var(--w-radius-sm)] [&_svg]:size-3.5",
                            active
                              ? "border border-border bg-surface text-fg shadow-thumb"
                              : "bg-fill text-fg-muted"
                          )}
                        >
                          {item.icon}
                        </span>
                      )}
                      <span className="truncate">{item.label}</span>
                    </span>

                    {item.shortcut && (
                      <span className="flex shrink-0 items-center gap-1">
                        {item.shortcut.map((k, ki) => (
                          <kbd
                            key={`${k}-${ki}`}
                            className="inline-flex h-5 min-w-5 items-center justify-center rounded-[var(--w-radius-md)] bg-surface px-1 font-mono text-[11px] text-fg-muted shadow-paper"
                          >
                            {k}
                          </kbd>
                        ))}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        {grouped.length === 0 && (
          <div className="flex flex-col items-center gap-1.5 py-6 text-center text-[12.5px] text-fg-muted">
            <span>{query.trim() ? `${messages.noMatchPrefix}「${query.trim()}」` : messages.emptyData}</span>
            {query.trim() && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="cursor-pointer rounded-[var(--w-radius-md)] px-2.5 py-1 text-[12px] font-medium text-accent-soft-fg transition-colors hover:bg-accent-soft"
              >
                {messages.clearSearch}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-separator bg-canvas/55 px-3.5 py-1.5 text-[11px] text-fg-muted">
        <span>{messages.commandHint}</span>
        {shortcutHint && <span className="font-mono">{shortcutHint}</span>}
      </div>
    </div>
  );
}
