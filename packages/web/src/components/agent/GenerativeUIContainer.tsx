"use client";

import type { ReactNode } from "react";
import { Skeleton } from "@heroui/react";
import { Layers } from "@gravity-ui/icons";
import { cn } from "../../utils";
import { Button } from "../Button";
import { Chip } from "../Chip";
import { WashiErrorBoundary } from "../Resilience";
import { useWashi } from "../WashiProvider";

function safeStringify(value: unknown): string {
  try {
    const seen = new WeakSet<object>();
    return JSON.stringify(
      value ?? null,
      (_key, v) => {
        if (typeof v === "bigint") return v.toString();
        if (typeof v === "object" && v !== null) {
          if (seen.has(v)) return "[Circular]";
          seen.add(v);
        }
        return v;
      },
      2
    );
  } catch {
    return String(value);
  }
}

/**
 * Dedicated child boundary slot so synchronous exceptions thrown inside `renderReady()`
 * or `spec.render(data)` execute INSIDE `<WashiErrorBoundary>` and are always caught.
 */
function ReadySlot({ renderReady, data }: { renderReady?: () => ReactNode; data?: unknown }) {
  if (!renderReady) {
    return (
      <pre className="overflow-x-auto rounded-[var(--w-radius-md)] bg-surface-muted p-3 font-mono text-[11.5px] text-fg-secondary">
        {safeStringify(data)}
      </pre>
    );
  }
  return <>{renderReady()}</>;
}

export interface GenerativeUIContainerProps {
  schemaType: string;
  title?: string;
  status: "loading" | "ready" | "error";
  data?: unknown;
  renderReady?: () => ReactNode;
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
  const { messages } = useWashi();

  if (status === "ready") {
    return (
      <WashiErrorBoundary
        resetKeys={[schemaType, data]}
        fallback={({ error, reset }) => (
          <div
            role="alert"
            className={cn("w-paper flex flex-col gap-2.5 rounded-[var(--w-radius-lg)] p-4", className)}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-danger-fg">
                {schemaType}: {error.message}
              </span>
              <Button
                variant="secondary"
                size="xs"
                onPress={() => {
                  reset();
                  onRetry?.();
                }}
              >
                {messages.retry}
              </Button>
            </div>
            <pre className="overflow-x-auto rounded-[var(--w-radius-md)] bg-surface-muted p-3 font-mono text-[11.5px] text-fg-secondary">
              {safeStringify(data)}
            </pre>
          </div>
        )}
      >
        <div className={cn("w-paper flex flex-col gap-2.5 rounded-[var(--w-radius-lg)] p-4", className)}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[12.5px] font-medium text-fg">
              <Layers className="size-3.5 text-accent" />
              <span>{title ?? schemaType}</span>
            </div>
            <Chip tone="neutral" size="xs">
              schema:{schemaType}
            </Chip>
          </div>
          <div>
            <ReadySlot renderReady={renderReady} data={data} />
          </div>
        </div>
      </WashiErrorBoundary>
    );
  }

  if (status === "loading") {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-label={messages.loading}
        className={cn("w-paper flex flex-col gap-3 rounded-[var(--w-radius-lg)] p-4", className)}
      >
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-36 rounded-[var(--w-radius-md)]" />
          <Chip tone="accent" size="xs">
            {messages.loading}
          </Chip>
        </div>
        <Skeleton className="h-20 w-full rounded-[var(--w-radius-lg)]" />
      </div>
    );
  }

  return (
    <div
      role="alert"
      className={cn("w-paper flex flex-col gap-2.5 rounded-[var(--w-radius-lg)] p-4", className)}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-danger-fg">
          {messages.loadFailed} · {schemaType}
        </span>
        {onRetry && (
          <Button variant="secondary" size="xs" onPress={onRetry}>
            {messages.retry}
          </Button>
        )}
      </div>
      <pre className="overflow-x-auto rounded-[var(--w-radius-md)] bg-surface-muted p-3 font-mono text-[11.5px] text-fg-secondary">
        {safeStringify(data ?? { error: "schema mismatch" })}
      </pre>
    </div>
  );
}

/* ---------- Schema-Driven Generative UI Registry (Isolated ErrorBoundary + Validation) ---------- */
export interface GenerativeWidgetSpec<T = unknown> {
  title?: string;
  /** Optional runtime type guard; invalid payloads degrade gracefully instead of crashing */
  validate?: (data: unknown) => data is T;
  render: (data: T) => ReactNode;
}

export type GenerativeUIRegistryMap = Record<string, GenerativeWidgetSpec<any>>;

export function createGenerativeRegistry<TMap extends GenerativeUIRegistryMap>(
  specs: TMap
): TMap {
  return specs;
}

export interface GenerativeUIRendererProps<TMap extends GenerativeUIRegistryMap> {
  registry: TMap;
  schemaType: string;
  data: unknown;
  status?: "loading" | "ready" | "error";
  title?: string;
  onRetry?: () => void;
  className?: string;
}

export function GenerativeUIRenderer<TMap extends GenerativeUIRegistryMap>({
  registry,
  schemaType,
  data,
  status = "ready",
  title,
  onRetry,
  className,
}: GenerativeUIRendererProps<TMap>) {
  const spec = registry[schemaType];
  if (status === "loading") {
    return (
      <GenerativeUIContainer
        schemaType={schemaType}
        title={title ?? spec?.title}
        status="loading"
        renderReady={() => null}
        className={className}
      />
    );
  }

  let valid = false;
  if (spec) {
    try {
      valid = !spec.validate || spec.validate(data);
    } catch {
      valid = false;
    }
  }

  if (status === "error" || !spec || !valid) {
    return (
      <GenerativeUIContainer
        schemaType={schemaType}
        title={title ?? spec?.title}
        status="error"
        data={data}
        renderReady={() => null}
        onRetry={onRetry}
        className={className}
      />
    );
  }

  return (
    <GenerativeUIContainer
      schemaType={schemaType}
      title={title ?? spec.title}
      status="ready"
      data={data}
      onRetry={onRetry}
      renderReady={() => spec.render(data)}
      className={className}
    />
  );
}
