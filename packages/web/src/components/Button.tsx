"use client";

import { useEffect, useState, type ReactNode, type Ref } from "react";
import {
  Button as HeroButton,
  Spinner,
  type ButtonProps as HeroButtonProps,
} from "@heroui/react";
import { cn } from "../utils";

export type ButtonVariant =
  | "primary"
  | "ink"
  | "secondary"
  | "soft"
  | "ghost"
  | "outline"
  | "danger-soft"
  | "danger";

export type ButtonSize = "xs" | "sm" | "md" | "lg";

export interface ButtonProps
  extends Omit<HeroButtonProps, "variant" | "size" | "isIconOnly" | "className" | "children"> {
  ref?: Ref<HTMLButtonElement>;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Convenience loading flag (grace period before spinner, zero layout shift, keeps focus) */
  loading?: boolean;
  /** Grace period in ms before showing spinner on fast requests (interior.dev discipline) */
  loadingDelayMs?: number;
  iconOnly?: boolean;
  isIconOnly?: boolean;
  className?: string;
  children?: ReactNode;
}

const heroVariantMap: Record<
  ButtonVariant,
  NonNullable<HeroButtonProps["variant"]>
> = {
  primary: "primary",
  ink: "primary",
  secondary: "outline",
  soft: "secondary",
  ghost: "ghost",
  outline: "outline",
  "danger-soft": "danger-soft",
  danger: "danger",
};

/**
 * Delay showing spinner briefly (default 120ms) so fast requests never flash a spinner.
 */
function useDelayedPending(pending: boolean, delayMs: number): boolean {
  const [showSpinner, setShowSpinner] = useState(false);

  useEffect(() => {
    if (!pending) {
      setShowSpinner(false);
      return;
    }
    if (delayMs <= 0) {
      setShowSpinner(true);
      return;
    }
    const timer = window.setTimeout(() => setShowSpinner(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [pending, delayMs]);

  return pending && showSpinner;
}

export function Button({
  ref,
  variant = "secondary",
  size = "sm",
  loading = false,
  loadingDelayMs = 120,
  isPending,
  isDisabled,
  iconOnly = false,
  isIconOnly = false,
  onPress,
  className,
  children,
  ...props
}: ButtonProps) {
  const onlyIcon = iconOnly || isIconOnly;
  const pending = Boolean(loading || isPending);
  const showSpinner = useDelayedPending(pending, loadingDelayMs);
  const heroSize: NonNullable<HeroButtonProps["size"]> =
    size === "xs" ? "sm" : size;

  return (
    <HeroButton
      ref={ref}
      {...props}
      variant={heroVariantMap[variant]}
      size={heroSize}
      isPending={pending}
      isDisabled={isDisabled}
      aria-busy={pending || undefined}
      onPress={(e) => {
        // Prevent duplicate submissions while keeping keyboard focus intact
        if (pending) return;
        onPress?.(e);
      }}
      isIconOnly={onlyIcon}
      className={cn(
        "relative w-touch-target rounded-[var(--w-radius-md)] font-medium leading-none transition-[background-color,box-shadow,border-color,color] duration-[var(--w-dur-fast)] ease-[var(--w-ease-out)]",
        pending && "cursor-progress",
        variant === "primary" && "w-btn-primary",
        variant === "ink" && "w-btn-ink",
        (variant === "secondary" || variant === "outline") && "w-btn-secondary",
        variant === "danger" && "w-btn-danger",
        size === "xs" &&
          (onlyIcon
            ? "h-[var(--w-h-xs)] w-[var(--w-h-xs)] min-w-0 p-0 text-xs [&_svg]:size-3.5"
            : "h-[var(--w-h-xs)] px-2.5 text-xs gap-1 [&_svg]:size-3.5"),
        size === "sm" &&
          (onlyIcon
            ? "h-[var(--w-h-sm)] w-[var(--w-h-sm)] min-w-0 p-0"
            : "h-[var(--w-h-sm)] text-[13px]"),
        size === "md" &&
          (onlyIcon
            ? "h-[var(--w-h-md)] w-[var(--w-h-md)] min-w-0 p-0"
            : "h-[var(--w-h-md)] text-[13.5px]"),
        size === "lg" &&
          (onlyIcon
            ? "h-[var(--w-h-lg)] w-[var(--w-h-lg)] min-w-0 p-0"
            : "h-[var(--w-h-lg)] text-[14px]"),
        className
      )}
    >
      {/* Keep original label/icon in flow to reserve exact width (zero layout shift) */}
      <span
        className={cn(
          "inline-flex items-center justify-center [gap:inherit]",
          showSpinner && "invisible"
        )}
      >
        {children}
      </span>
      {showSpinner && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <Spinner size="sm" color="current" className="shrink-0" />
        </span>
      )}
    </HeroButton>
  );
}
