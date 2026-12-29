"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "@gravity-ui/icons";
import {
  Breadcrumbs as HeroBreadcrumbs,
  Pagination as HeroPagination,
} from "@heroui/react";
import { cn } from "../utils";

export interface BreadcrumbItemData {
  id?: string;
  label: string;
  href?: string;
  onPress?: () => void;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItemData[];
  className?: string;
}

export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  return (
    <HeroBreadcrumbs
      separator={<ChevronRight className="size-3 text-fg-muted" />}
      className={cn("text-[13px]", className)}
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <HeroBreadcrumbs.Item
            key={item.id ?? item.label}
            href={!isLast ? item.href : undefined}
            onPress={!isLast ? item.onPress : undefined}
            className={cn(
              "text-[13px]",
              isLast ? "font-medium text-fg" : "text-fg-muted hover:text-fg"
            )}
          >
            {item.label}
          </HeroBreadcrumbs.Item>
        );
      })}
    </HeroBreadcrumbs>
  );
}

export interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems?: number;
  onChange: (page: number) => void;
  /** Optional current page size (enables page-size selector when paired with onPageSizeChange) */
  pageSize?: number;
  /** Selectable page sizes, defaults to [10, 20, 50, 100] */
  pageSizeOptions?: number[];
  /** Called when the user changes page size */
  onPageSizeChange?: (pageSize: number) => void;
  /** Render quick page jumper ("跳至 [n] 页") for high-volume B-end / Gov tables */
  showQuickJumper?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function buildPages(current: number, total: number): Array<number | "ellipsis"> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  if (current <= 3) return [1, 2, 3, 4, "ellipsis", total];
  if (current >= total - 2) return [1, "ellipsis", total - 3, total - 2, total - 1, total];
  return [1, "ellipsis", current - 1, current, current + 1, "ellipsis", total];
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  onChange,
  pageSize,
  pageSizeOptions = [10, 20, 50, 100],
  onPageSizeChange,
  showQuickJumper = false,
  size = "md",
  className,
}: PaginationProps) {
  const safeTotal = Math.max(1, totalPages);
  const tokens = buildPages(page, safeTotal);
  const [jumpInput, setJumpInput] = useState("");

  const commitJump = () => {
    const parsed = Number.parseInt(jumpInput.trim(), 10);
    if (!Number.isNaN(parsed)) {
      const target = Math.min(safeTotal, Math.max(1, parsed));
      if (target !== page) onChange(target);
    }
    setJumpInput("");
  };

  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-3", className)}>
      <HeroPagination size={size} className="gap-3">
        <HeroPagination.Summary className="w-num text-[12.5px] text-fg-muted">
          第 {page} / {safeTotal} 页
          {totalItems !== undefined && ` · 共 ${totalItems} 条`}
        </HeroPagination.Summary>

        <HeroPagination.Content>
          <HeroPagination.Item>
            <HeroPagination.Previous
              isDisabled={page <= 1}
              onPress={() => onChange(Math.max(1, page - 1))}
              aria-label="上一页"
            >
              <HeroPagination.PreviousIcon>
                <ChevronLeft className="size-3.5" />
              </HeroPagination.PreviousIcon>
              <span className="hidden sm:inline">上一页</span>
            </HeroPagination.Previous>
          </HeroPagination.Item>

          {tokens.map((tok, i) =>
            tok === "ellipsis" ? (
              <HeroPagination.Item key={`el-${i}`}>
                <HeroPagination.Ellipsis />
              </HeroPagination.Item>
            ) : (
              <HeroPagination.Item key={tok}>
                <HeroPagination.Link
                  isActive={tok === page}
                  onPress={() => onChange(tok)}
                  className="w-num"
                >
                  {tok}
                </HeroPagination.Link>
              </HeroPagination.Item>
            )
          )}

          <HeroPagination.Item>
            <HeroPagination.Next
              isDisabled={page >= safeTotal}
              onPress={() => onChange(Math.min(safeTotal, page + 1))}
              aria-label="下一页"
            >
              <span className="hidden sm:inline">下一页</span>
              <HeroPagination.NextIcon>
                <ChevronRight className="size-3.5" />
              </HeroPagination.NextIcon>
            </HeroPagination.Next>
          </HeroPagination.Item>
        </HeroPagination.Content>
      </HeroPagination>

      {(onPageSizeChange || showQuickJumper) && (
        <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-fg-muted">
          {onPageSizeChange && (
            <label className="inline-flex items-center gap-1.5">
              <span className="sr-only">每页显示条数</span>
              <select
                aria-label="每页显示条数"
                value={pageSize ?? pageSizeOptions[0]}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
                className="w-num h-8 cursor-pointer rounded-[8px] border border-border-strong bg-surface px-2 text-[12.5px] text-fg transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-accent"
              >
                {pageSizeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt} 条/页
                  </option>
                ))}
              </select>
            </label>
          )}

          {showQuickJumper && (
            <div className="inline-flex items-center gap-1.5">
              <span>跳至</span>
              <input
                type="text"
                inputMode="numeric"
                aria-label="跳转页码"
                value={jumpInput}
                placeholder={String(page)}
                onChange={(e) => setJumpInput(e.target.value.replace(/[^\d]/g, ""))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    commitJump();
                  }
                }}
                onBlur={commitJump}
                className="w-num h-8 w-12 rounded-[8px] border border-border-strong bg-surface px-2 text-center text-[12.5px] text-fg placeholder:text-fg-muted placeholder:opacity-100 transition-colors focus:border-accent focus:outline-none"
              />
              <span>页</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
