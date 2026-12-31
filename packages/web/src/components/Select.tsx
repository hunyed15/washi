"use client";

import {
  Description,
  FieldError,
  Label,
  ListBox,
  Select as HeroSelect,
} from "@heroui/react";
import { cn } from "../utils";
import { useFormField } from "./FormField";

export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface SelectProps<T extends string = string> {
  label?: string;
  description?: string;
  error?: string;
  placeholder?: string;
  name?: string;
  options: Array<SelectOption<T>>;
  value?: T;
  defaultValue?: T;
  onChange?: (value: T) => void;
  onBlur?: () => void;
  size?: "sm" | "md";
  variant?: "primary" | "secondary";
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

export function Select<T extends string = string>({
  label,
  description,
  error,
  placeholder = "请选择…",
  name,
  options,
  value,
  defaultValue,
  onChange,
  onBlur,
  size = "md",
  variant = "primary",
  disabled = false,
  required = false,
  className,
}: SelectProps<T>) {
  const fieldCtx = useFormField();

  return (
    <HeroSelect
      selectedKey={value}
      defaultSelectedKey={defaultValue}
      onSelectionChange={(key) => {
        if (key !== null) onChange?.(String(key) as T);
      }}
      onBlur={onBlur}
      placeholder={placeholder}
      name={name}
      variant={variant}
      isDisabled={disabled}
      isRequired={required || Boolean(fieldCtx?.required)}
      isInvalid={Boolean(error) || Boolean(fieldCtx?.invalid)}
      fullWidth
      aria-label={!label && !fieldCtx ? placeholder : undefined}
      aria-labelledby={!label && fieldCtx ? fieldCtx.labelId : undefined}
      aria-describedby={!label ? fieldCtx?.describedBy : undefined}
      className={cn("gap-1.5", className)}
    >
      {label && <Label className="text-[13px] font-medium text-fg">{label}</Label>}

      <HeroSelect.Trigger
        className={cn(
          "rounded-[var(--w-radius-md)]",
          size === "sm"
            ? "h-[var(--w-h-sm)] min-h-[var(--w-h-sm)] py-1 text-[13px]"
            : "h-[var(--w-h-md)] min-h-[var(--w-h-md)] py-1.5 text-[13.5px]"
        )}
      >
        <HeroSelect.Value />
        <HeroSelect.Indicator />
      </HeroSelect.Trigger>

      {error ? (
        <FieldError className="text-[12px]">{error}</FieldError>
      ) : (
        description && <Description className="text-[12px] text-fg-muted">{description}</Description>
      )}

      <HeroSelect.Popover>
        <ListBox>
          {options.map((opt) => (
            <ListBox.Item
              key={opt.value}
              id={opt.value}
              textValue={opt.label}
              isDisabled={opt.disabled}
            >
              <div className="flex flex-col">
                <Label className="text-[13px] font-medium text-fg">{opt.label}</Label>
                {opt.description && (
                  <Description className="text-[12px] text-fg-secondary">
                    {opt.description}
                  </Description>
                )}
              </div>
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </HeroSelect.Popover>
    </HeroSelect>
  );
}
