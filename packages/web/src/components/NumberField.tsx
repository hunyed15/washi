"use client";

import type { Ref } from "react";
import { Minus, Plus } from "@gravity-ui/icons";
import {
  Description,
  FieldError,
  Label,
  NumberField as HeroNumberField,
} from "@heroui/react";
import { cn } from "../utils";

export interface NumberFieldProps {
  ref?: Ref<HTMLInputElement>;
  label?: string;
  description?: string;
  error?: string;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  minValue?: number;
  maxValue?: number;
  step?: number;
  formatOptions?: Intl.NumberFormatOptions;
  variant?: "primary" | "secondary";
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
}

export function NumberField({
  ref,
  label,
  description,
  error,
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  step = 1,
  formatOptions,
  variant = "primary",
  size = "md",
  disabled = false,
  className,
}: NumberFieldProps) {
  return (
    <HeroNumberField
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      step={step}
      formatOptions={formatOptions}
      variant={variant}
      isDisabled={disabled}
      isInvalid={Boolean(error)}
      fullWidth
      aria-label={!label ? "数值输入" : undefined}
      className={cn("gap-1.5", className)}
    >
      {label && <Label className="text-[13px] font-medium text-fg">{label}</Label>}

      <HeroNumberField.Group
        className={cn(
          "rounded-[var(--w-radius-md)]",
          size === "sm"
            ? "h-[var(--w-h-sm)] min-h-[var(--w-h-sm)] text-[13px]"
            : "h-[var(--w-h-md)] min-h-[var(--w-h-md)] text-[13.5px]"
        )}
      >
        <HeroNumberField.DecrementButton aria-label="减少">
          <Minus className="size-3.5" />
        </HeroNumberField.DecrementButton>
        <HeroNumberField.Input ref={ref} className="w-num text-center" />
        <HeroNumberField.IncrementButton aria-label="增加">
          <Plus className="size-3.5" />
        </HeroNumberField.IncrementButton>
      </HeroNumberField.Group>

      {error ? (
        <FieldError className="text-[12px]">{error}</FieldError>
      ) : (
        description && <Description className="text-[12px] text-fg-muted">{description}</Description>
      )}
    </HeroNumberField>
  );
}
