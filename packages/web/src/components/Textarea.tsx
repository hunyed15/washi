"use client";

import type { Ref, TextareaHTMLAttributes } from "react";
import {
  Description,
  FieldError,
  Label,
  TextArea as HeroTextArea,
  TextField,
} from "@heroui/react";
import { cn } from "../utils";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  ref?: Ref<HTMLTextAreaElement>;
  label?: string;
  description?: string;
  error?: string;
  variant?: "primary" | "secondary";
  wrapperClassName?: string;
}

export function Textarea({
  ref,
  label,
  description,
  error,
  variant = "primary",
  disabled,
  readOnly,
  required,
  value,
  defaultValue,
  name,
  autoFocus,
  rows = 3,
  className,
  wrapperClassName,
  ...props
}: TextareaProps) {
  return (
    <TextField
      variant={variant}
      fullWidth
      isDisabled={disabled}
      isReadOnly={readOnly}
      isRequired={required}
      isInvalid={Boolean(error)}
      value={value !== undefined ? String(value) : undefined}
      defaultValue={defaultValue !== undefined ? String(defaultValue) : undefined}
      name={name}
      autoFocus={autoFocus}
      aria-label={!label ? props["aria-label"] ?? props.placeholder ?? "多行输入" : undefined}
      className={cn("flex flex-col gap-1.5", wrapperClassName)}
    >
      {label && <Label className="text-[13px] font-medium text-fg">{label}</Label>}

      <HeroTextArea
        ref={ref}
        {...props}
        rows={rows}
        variant={variant}
        fullWidth
        className={cn("rounded-[8px] text-[13.5px] leading-[20px]", className)}
      />

      {error ? (
        <FieldError className="text-[12px]">{error}</FieldError>
      ) : (
        description && <Description className="text-[12px] text-fg-muted">{description}</Description>
      )}
    </TextField>
  );
}
