"use client";

import { useRef, useState } from "react";
import { Check, ChevronDown, ChevronLeft, ChevronRight } from "@gravity-ui/icons";
import {
  Breadcrumbs as HeroBreadcrumbs,
  Pagination as HeroPagination,
} from "@heroui/react";
import { cn } from "../utils";
import { FloatingPortal } from "./FloatingPortal";
import { useWashi } from "./WashiProvider";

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
  const { locale, messages } = useWashi();
  const safeTotal = Math.max(1, totalPages);
  const tokens = buildPages(page, safeTotal);
  const [jumpInput, setJumpInput] = useState("");
  const [sizeMenuOpen, setSizeMenuOpen] = useState(false);
  const sizeBtnRef = useRef<HTMLButtonElement>(null);
  const currentPageSize = pageSize ?? pageSizeOptions[0];

  const commitJump = () => {
    const parsed = Number.parseInt(jumpInput.trim(), 10);
    if (!Number.isNaN(parsed)) {
      const target = Math.min(safeTotal, Math.max(1, parsed));
      if (target !== page) onChange(target);
    }
    setJumpInput("");
  };

  const summaryText =
    locale === "en-US"
      ? `Page ${page} / ${safeTotal}${totalItems !== undefined ? ` · ${totalItems} total` : ""}`
      : locale === "zh-TW"
        ? `第 ${page} / ${safeTotal} 頁${totalItems !== undefined ? ` · 共 ${totalItems} 筆` : ""}`
        : `第 ${page} / ${safeTotal} 页${totalItems !== undefined ? ` · 共 ${totalItems} 条` : ""}`;

  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-3", className)}>
      <HeroPagination size={size} className="gap-3">
        <HeroPagination.Summary className="w-num text-[12.5px] text-fg-muted">
          {summaryText}
        </HeroPagination.Summary>

        <HeroPagination.Content>
          <HeroPagination.Item>
            <HeroPagination.Previous
              isDisabled={page <= 1}
              onPress={() => onChange(Math.max(1, page - 1))}
              aria-label={messages.prevPage}
            >
              <HeroPagination.PreviousIcon>
                <ChevronLeft className="size-3.5" />
              </HeroPagination.PreviousIcon>
              <span className="hidden sm:inline">{messages.prevPage}</span>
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
              aria-label={messages.nextPage}
            >
              <span className="hidden sm:inline">{messages.nextPage}</span>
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
            <>
              <button
                ref={sizeBtnRef}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={sizeMenuOpen}
                aria-label={messages.pageSizeAria}
                onClick={() => setSizeMenuOpen((o) => !o)}
                className={cn(
                  "w-num w-field-surface w-focus-ring inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--w-radius-md)] px-2.5 text-[12.5px] text-fg transition-colors hover:bg-surface-muted",
                  sizeMenuOpen && "w-active-ring"
                )}
              >
                <span>
                  {currentPageSize} {messages.perPageSuffix}
                </span>
                <ChevronDown
                  className={cn(
                    "size-3 text-fg-muted transition-transform duration-[var(--w-dur-fast)]",
                    sizeMenuOpen && "rotate-180"
                  )}
                />
              </button>

              <FloatingPortal
                open={sizeMenuOpen}
                anchorRef={sizeBtnRef}
                onClose={() => setSizeMenuOpen(false)}
                placement="top-end"
                minWidth={112}
                role="listbox"
                aria-label={messages.pageSizeAria}
                className="p-1"
              >
                {pageSizeOptions.map((opt) => {
                  const selected = opt === currentPageSize;
                  return (
                    <button
                      key={opt}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        onPageSizeChange(opt);
                        setSizeMenuOpen(false);
                      }}
                      className={cn(
                        "w-num flex w-full cursor-pointer items-center justify-between gap-2 rounded-[var(--w-radius-md)] px-2.5 py-1.5 text-left text-[12.5px] transition-colors",
                        selected
                          ? "bg-accent-soft font-medium text-accent-soft-fg"
                          : "text-fg hover:bg-fill"
                      )}
                    >
                      <span>
                        {opt} {messages.perPageSuffix}
                      </span>
                      {selected && <Check className="size-3 shrink-0" />}
                    </button>
                  );
                })}
              </FloatingPortal>
            </>
          )}

          {showQuickJumper && (
            <div className="inline-flex items-center gap-1.5">
              <span>{messages.jumpToPrefix}</span>
              <input
                type="text"
                inputMode="numeric"
                aria-label={messages.jumpPageAria}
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
                className="w-num w-field-surface h-8 w-12 rounded-[var(--w-radius-md)] px-2 text-center text-[12.5px] text-fg placeholder:text-fg-muted placeholder:opacity-100 transition-shadow focus:shadow-[0_0_0_2px_var(--w-focus)] focus:outline-none"
              />
              {messages.pageUnit && <span>{messages.pageUnit}</span>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
