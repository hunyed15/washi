"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRotateLeft, ChevronDown, ChevronUp, Magnifier } from "@gravity-ui/icons";
import { cn } from "../utils";
import { Button } from "./Button";
import { useWashi } from "./WashiProvider";

export interface ListFilterBarProps {
  /** Primary always-visible filter inputs (typically 2-3 controls) */
  children: ReactNode;
  /** Optional collapsible advanced filter controls */
  advancedFilters?: ReactNode;
  /** Initial expanded state for advanced filters */
  defaultExpanded?: boolean;
  /** Right-aligned toolbar actions (e.g., "+ 新建", "批量导出") */
  actions?: ReactNode;
  /** Optional batch selection bar rendered below when rows are selected */
  selectionBar?: ReactNode;
  /** Standard search / reset callbacks */
  onSearch?: () => void;
  onReset?: () => void;
  /** Disable query button while list request is in flight */
  loading?: boolean;
  searchLabel?: string;
  resetLabel?: string;
  /** Active count badge shown on the expand toggle */
  advancedCount?: number;
  /** Embed flush inside an existing card without outer paper shadow */
  flat?: boolean;
  className?: string;
}

export function ListFilterBar({
  children,
  advancedFilters,
  defaultExpanded = false,
  actions,
  selectionBar,
  onSearch,
  onReset,
  loading = false,
  searchLabel,
  resetLabel,
  advancedCount,
  flat = false,
  className,
}: ListFilterBarProps) {
  const { messages } = useWashi();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const collapseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = collapseRef.current;
    if (!el) return;
    if (expanded) el.removeAttribute("inert");
    else el.setAttribute("inert", "");
  }, [expanded]);

  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        !flat && "w-paper rounded-[var(--w-radius-lg)] p-4",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">
          {children}

          {(onSearch || onReset || advancedFilters) && (
            <div className="flex items-center gap-2">
              {onSearch && (
                <Button size="sm" variant="primary" loading={loading} onPress={onSearch}>
                  {!loading && <Magnifier className="size-3.5" />}
                  {loading ? messages.loading : (searchLabel ?? messages.query)}
                </Button>
              )}
              {onReset && (
                <Button size="sm" variant="secondary" onPress={onReset}>
                  <ArrowRotateLeft className="size-3.5" />
                  {resetLabel ?? messages.reset}
                </Button>
              )}
              {advancedFilters && (
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpanded((v) => !v)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[var(--w-radius-md)] px-2.5 text-[12.5px] font-medium text-accent-soft-fg transition-colors hover:bg-accent-soft"
                >
                  <span>{expanded ? messages.collapseFilters : messages.advancedFilters}</span>
                  {advancedCount !== undefined && advancedCount > 0 && (
                    <span className="w-num rounded-full bg-accent px-1.5 py-0.5 text-[11px] leading-none text-accent-fg">
                      {advancedCount}
                    </span>
                  )}
                  {expanded ? (
                    <ChevronUp className="size-3.5" />
                  ) : (
                    <ChevronDown className="size-3.5" />
                  )}
                </button>
              )}
            </div>
          )}
        </div>

        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>

      {advancedFilters && (
        <div
          ref={collapseRef}
          className="w-collapse"
          data-open={expanded ? "true" : "false"}
          aria-hidden={!expanded}
        >
          <div>
            <div className="flex flex-wrap items-center gap-2.5 border-t border-separator pt-3">
              {advancedFilters}
            </div>
          </div>
        </div>
      )}

      {selectionBar && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--w-radius-lg)] bg-accent-soft px-3 py-2 text-[12.5px] text-accent-soft-fg">
          {selectionBar}
        </div>
      )}
    </div>
  );
}
