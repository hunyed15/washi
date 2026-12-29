"use client";

import { useState, type ReactNode } from "react";
import { ArrowRotateLeft, ChevronDown, ChevronUp, Magnifier } from "@gravity-ui/icons";
import { cn } from "../utils";
import { Button } from "./Button";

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
  searchLabel = "查询",
  resetLabel = "重置",
  advancedCount,
  flat = false,
  className,
}: ListFilterBarProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div
      className={cn(
        "flex flex-col gap-3",
        !flat && "w-paper rounded-[14px] p-4",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">
          {children}

          {(onSearch || onReset || advancedFilters) && (
            <div className="flex items-center gap-2">
              {onSearch && (
                <Button size="sm" variant="primary" isDisabled={loading} onClick={onSearch}>
                  <Magnifier className="size-3.5" />
                  {loading ? "查询中…" : searchLabel}
                </Button>
              )}
              {onReset && (
                <Button size="sm" variant="secondary" onClick={onReset}>
                  <ArrowRotateLeft className="size-3.5" />
                  {resetLabel}
                </Button>
              )}
              {advancedFilters && (
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setExpanded((v) => !v)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[8px] px-2.5 text-[12.5px] font-medium text-accent-soft-fg transition-colors hover:bg-accent-soft"
                >
                  <span>{expanded ? "收起筛选" : "高级筛选"}</span>
                  {advancedCount !== undefined && advancedCount > 0 && (
                    <span className="w-num rounded-full bg-accent px-1.5 py-0.5 text-[10.5px] leading-none text-accent-fg">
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
        <div className="w-collapse" data-open={expanded ? "true" : "false"}>
          <div>
            <div className="flex flex-wrap items-center gap-2.5 border-t border-separator pt-3">
              {advancedFilters}
            </div>
          </div>
        </div>
      )}

      {selectionBar && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-accent-soft px-3 py-2 text-[12.5px] text-accent-soft-fg">
          {selectionBar}
        </div>
      )}
    </div>
  );
}
