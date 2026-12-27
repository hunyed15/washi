"use client";

import type { ReactNode } from "react";
import { Skeleton } from "@heroui/react";
import { Layers } from "@gravity-ui/icons";
import { cn } from "../../utils";
import { Button } from "../Button";
import { Chip } from "../Chip";

export interface GenerativeUIContainerProps {
  schemaType: string;
  title?: string;
  status: "loading" | "ready" | "error";
  data?: unknown;
  renderReady: () => ReactNode;
  onRetry?: () => void;
  className?: string;
}

export function GenerativeUIContainer({
  schemaType,
  title,
  status,
  data,
  renderReady,
  onRetry,
  className,
}: GenerativeUIContainerProps) {
  if (status === "ready") {
    return (
      <div className={cn("w-paper flex flex-col gap-2.5 rounded-[14px] p-4", className)}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[12.5px] font-medium text-fg">
            <Layers className="size-3.5 text-accent" />
            <span>{title ?? schemaType}</span>
          </div>
          <Chip tone="neutral" size="xs">
            schema:{schemaType}
          </Chip>
        </div>
        <div>{renderReady()}</div>
      </div>
    );
  }

  if (status === "loading") {
    return (
      <div className={cn("w-paper flex flex-col gap-3 rounded-[14px] p-4", className)}>
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-36 rounded-[6px]" />
          <Chip tone="accent" size="xs">渲染中</Chip>
        </div>
        <Skeleton className="h-20 w-full rounded-[10px]" />
      </div>
    );
  }

  return (
    <div className={cn("w-paper flex flex-col gap-2.5 rounded-[14px] p-4", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-danger-fg">
          动态组件降级：{schemaType}
        </span>
        {onRetry && (
          <Button variant="secondary" size="xs" onPress={onRetry}>
            重新渲染
          </Button>
        )}
      </div>
      <pre className="overflow-x-auto rounded-[8px] bg-surface-muted p-3 font-mono text-[11.5px] text-fg-secondary">
        {JSON.stringify(data ?? { error: "schema mismatch" }, null, 2)}
      </pre>
    </div>
  );
}
