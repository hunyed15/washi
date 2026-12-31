"use client";

import {
  Description,
  FieldError,
  Label,
  Radio,
  RadioGroup as HeroRadioGroup,
} from "@heroui/react";
import { cn } from "../utils";

export interface RadioOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps<T extends string = string> {
  label?: string;
  description?: string;
  error?: string;
  options: Array<RadioOption<T>>;
  value: T;
  onChange: (value: T) => void;
  orientation?: "vertical" | "horizontal";
  layout?: "list" | "card";
  variant?: "primary" | "secondary";
  disabled?: boolean;
  className?: string;
}

export function RadioGroup<T extends string = string>({
  label,
  description,
  error,
  options,
  value,
  onChange,
  orientation = "vertical",
  layout = "list",
  variant = "primary",
  disabled = false,
  className,
}: RadioGroupProps<T>) {
  return (
    <HeroRadioGroup
      value={value}
      onChange={(next) => onChange(next as T)}
      orientation={orientation}
      variant={variant}
      isDisabled={disabled}
      isInvalid={Boolean(error)}
      aria-label={!label ? "单选组" : undefined}
      className={cn("gap-2", className)}
    >
      {label && <Label className="text-[13px] font-medium text-fg">{label}</Label>}

      <div
        className={cn(
          "flex gap-2",
          orientation === "horizontal" ? "flex-row flex-wrap" : "flex-col"
        )}
      >
        {options.map((opt) => (
          <Radio
            key={opt.value}
            value={opt.value}
            isDisabled={opt.disabled}
            className={cn(
              layout === "card" &&
                "rounded-[var(--w-radius-md)] border border-border bg-surface-muted/60 px-3.5 py-3 transition-[border-color,background-color,box-shadow] duration-[var(--w-dur-fast)] data-[selected=true]:border-accent data-[selected=true]:bg-surface data-[selected=true]:shadow-[0_0_0_1px_var(--w-accent)]"
            )}
          >
            <Radio.Content>
              <Radio.Control>
                <Radio.Indicator />
              </Radio.Control>
              <Label className="text-[13.5px] font-medium leading-[19px] text-fg">
                {opt.label}
              </Label>
            </Radio.Content>
            {opt.description && (
              <Description className="text-[12px] leading-[17px] text-fg-secondary">
                {opt.description}
              </Description>
            )}
          </Radio>
        ))}
      </div>

      {error ? (
        <FieldError className="text-[12px]">{error}</FieldError>
      ) : (
        description && <Description className="text-[12px] text-fg-muted">{description}</Description>
      )}
    </HeroRadioGroup>
  );
}
