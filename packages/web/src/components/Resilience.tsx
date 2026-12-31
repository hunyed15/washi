"use client";

import { Component, useState, type ErrorInfo, type ReactNode } from "react";
import { ArrowRotateLeft, ChevronDown, CircleExclamation } from "@gravity-ui/icons";
import { cn } from "../utils";
import { useWashi } from "./WashiProvider";

/* ---------- WashiErrorBoundary (Nielsen H9 Isolated Crash Recovery) ---------- */
export interface WashiErrorBoundaryFallbackProps {
  error: Error;
  reset: () => void;
}

export interface WashiErrorBoundaryProps {
  children: ReactNode;
  title?: string;
  description?: string;
  /** Automatically resets error boundary when any key in this array changes */
  resetKeys?: ReadonlyArray<unknown>;
  onError?: (error: Error, info: ErrorInfo) => void;
  onReset?: () => void;
  fallback?: (props: WashiErrorBoundaryFallbackProps) => ReactNode;
  className?: string;
}

function DefaultErrorFallback({
  error,
  reset,
  title,
  description,
  className,
}: WashiErrorBoundaryFallbackProps & {
  title?: string;
  description?: string;
  className?: string;
}) {
  const { messages } = useWashi();
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div
      role="alert"
      className={cn(
        "w-paper flex flex-col items-start gap-3 rounded-[var(--w-radius-lg)] p-4 text-left",
        className
      )}
    >
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-[var(--w-radius-md)] bg-danger-soft text-danger-fg">
          <CircleExclamation className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="text-[14px] font-semibold text-fg">
            {title ?? messages.errorBoundaryTitle}
          </h3>
          <p className="mt-0.5 text-[12.5px] leading-[19px] text-fg-secondary">
            {description ?? messages.errorBoundaryDesc}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={reset}
          className="w-btn-secondary w-focus-ring inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--w-radius-md)] px-3 text-[12.5px] font-medium"
        >
          <ArrowRotateLeft className="size-3.5" aria-hidden="true" />
          <span>{messages.retry}</span>
        </button>

        <button
          type="button"
          aria-expanded={showDetails}
          onClick={() => setShowDetails((v) => !v)}
          className="w-focus-ring inline-flex h-8 cursor-pointer items-center gap-1 rounded-[var(--w-radius-md)] px-2.5 text-[12px] font-medium text-fg-muted transition-colors hover:bg-fill hover:text-fg"
        >
          <span>{messages.errorDetails}</span>
          <ChevronDown
            aria-hidden="true"
            className={cn("size-3.5 transition-transform", showDetails && "rotate-180")}
          />
        </button>
      </div>

      {showDetails && (
        <pre className="w-full overflow-x-auto rounded-[var(--w-radius-md)] border border-separator bg-surface-muted/60 p-3 font-mono text-[11.5px] leading-[18px] text-fg-secondary">
          {error.message || String(error)}
        </pre>
      )}
    </div>
  );
}

interface BoundaryState {
  error: Error | null;
}

export class WashiErrorBoundary extends Component<WashiErrorBoundaryProps, BoundaryState> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError?.(error, info);
  }

  componentDidUpdate(prevProps: WashiErrorBoundaryProps) {
    if (!this.state.error) return;
    const prevKeys = prevProps.resetKeys;
    const nextKeys = this.props.resetKeys;
    if (
      prevKeys &&
      nextKeys &&
      (prevKeys.length !== nextKeys.length ||
        prevKeys.some((k, i) => !Object.is(k, nextKeys[i])))
    ) {
      // Automatic recovery on key change clears error state without re-triggering explicit onReset retry handlers
      this.setState({ error: null });
    }
  }

  reset = () => {
    this.setState({ error: null });
    this.props.onReset?.();
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (this.props.fallback) {
      return this.props.fallback({ error, reset: this.reset });
    }
    return (
      <DefaultErrorFallback
        error={error}
        reset={this.reset}
        title={this.props.title}
        description={this.props.description}
        className={this.props.className}
      />
    );
  }
}

/* ---------- Proportional Skeleton Presets ---------- */
export interface SkeletonBlockProps {
  className?: string;
}

export function SkeletonBlock({ className }: SkeletonBlockProps) {
  return <span aria-hidden="true" className={cn("w-skeleton block rounded-[var(--w-radius-md)]", className)} />;
}

export interface SkeletonCardProps {
  lines?: number;
  hasHeader?: boolean;
  className?: string;
}

export function SkeletonCard({ lines = 3, hasHeader = true, className }: SkeletonCardProps) {
  const { messages } = useWashi();
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={messages.loading}
      className={cn("w-paper flex flex-col gap-3 rounded-[var(--w-radius-lg)] p-4", className)}
    >
      {hasHeader && (
        <div className="flex items-center justify-between gap-3">
          <SkeletonBlock className="h-4 w-36 rounded-[var(--w-radius-md)]" />
          <SkeletonBlock className="h-5 w-14 rounded-full" />
        </div>
      )}
      <div className="flex flex-col gap-2">
        {Array.from({ length: lines }).map((_, idx) => (
          <SkeletonBlock
            key={idx}
            className={cn(
              "h-3 rounded-[var(--w-radius-sm)]",
              idx === lines - 1 ? "w-2/3" : "w-full"
            )}
          />
        ))}
      </div>
    </div>
  );
}

export interface SkeletonTableProps {
  rows?: number;
  columns?: number;
  className?: string;
}

export function SkeletonTable({ rows = 5, columns = 4, className }: SkeletonTableProps) {
  const { messages } = useWashi();
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={messages.loading}
      className={cn("w-paper overflow-hidden rounded-[var(--w-radius-lg)]", className)}
    >
      <div className="flex gap-4 border-b border-separator bg-surface-muted/45 px-4 py-2.5">
        {Array.from({ length: columns }).map((_, c) => (
          <SkeletonBlock key={c} className="h-3 flex-1 rounded-[var(--w-radius-sm)]" />
        ))}
      </div>
      <div className="divide-y divide-separator bg-surface">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="flex items-center gap-4 px-4 py-3">
            {Array.from({ length: columns }).map((_, c) => (
              <SkeletonBlock
                key={c}
                className={cn("h-3.5 flex-1 rounded-[var(--w-radius-sm)]", c === 0 && "max-w-[140px]")}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
