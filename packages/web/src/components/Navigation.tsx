"use client";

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
  size = "md",
  className,
}: PaginationProps) {
  const tokens = buildPages(page, Math.max(1, totalPages));

  return (
    <HeroPagination size={size} className={cn("gap-3", className)}>
      <HeroPagination.Summary className="w-num text-[12.5px] text-fg-muted">
        第 {page} / {totalPages} 页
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
            isDisabled={page >= totalPages}
            onPress={() => onChange(Math.min(totalPages, page + 1))}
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
  );
}
