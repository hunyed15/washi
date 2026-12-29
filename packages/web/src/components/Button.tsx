"use client";

import type { ReactNode, Ref } from "react";
import {
  Button as HeroButton,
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

export function Button({
  ref,
  variant = "secondary",
  size = "sm",
  iconOnly = false,
  isIconOnly = false,
  className,
  children,
  ...props
}: ButtonProps) {
  const onlyIcon = iconOnly || isIconOnly;
  const heroSize: NonNullable<HeroButtonProps["size"]> =
    size === "xs" ? "sm" : size;

  return (
    <HeroButton
      ref={ref}
      {...props}
      variant={heroVariantMap[variant]}
      size={heroSize}
      isIconOnly={onlyIcon}
      className={cn(
        "w-touch-target rounded-[8px] font-medium transition-[background-color,box-shadow,border-color,color,transform] duration-[var(--w-dur-fast)] ease-[var(--w-ease-out)] active:translate-y-[0.5px] motion-reduce:active:translate-y-0",
        variant === "primary" && "w-btn-primary",
        variant === "ink" && "w-btn-ink",
        variant === "secondary" && "w-btn-secondary",
        variant === "danger" && "w-btn-danger",
        size === "xs" &&
          (onlyIcon
            ? "h-[var(--w-h-xs)] w-[var(--w-h-xs)] min-w-0 p-0 text-xs [&_svg]:size-3.5"
            : "h-[var(--w-h-xs)] px-2.5 text-xs gap-1 [&_svg]:size-3.5"),
        size === "sm" && !onlyIcon && "text-[13px]",
        size === "md" && !onlyIcon && "text-[13.5px]",
        className
      )}
    >
      {children}
    </HeroButton>
  );
}
