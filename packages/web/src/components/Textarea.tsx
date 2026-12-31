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
import { useFormField } from "./FormField";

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
  const fieldCtx = useFormField();
  const inputId = props.id ?? (!label ? fieldCtx?.id : undefined);
  const inputDescribedBy = props["aria-describedby"] ?? (!label ? fieldCtx?.describedBy : undefined);

  return (
    <TextField
      variant={variant}
      fullWidth
      isDisabled={disabled}
      isReadOnly={readOnly}
      isRequired={required ?? fieldCtx?.required}
      isInvalid={Boolean(error) || Boolean(fieldCtx?.invalid)}
      value={value !== undefined ? String(value) : undefined}
      defaultValue={defaultValue !== undefined ? String(defaultValue) : undefined}
      name={name}
      autoFocus={autoFocus}
      aria-label={!label && !fieldCtx ? props["aria-label"] ?? props.placeholder ?? "多行输入" : undefined}
      aria-labelledby={!label && fieldCtx ? fieldCtx.labelId : undefined}
      className={cn("flex flex-col gap-1.5", wrapperClassName)}
    >
      {label && <Label className="text-[13px] font-medium text-fg">{label}</Label>}

      <HeroTextArea
        ref={ref}
        {...props}
        id={inputId}
        aria-describedby={inputDescribedBy}
        rows={rows}
        variant={variant}
        fullWidth
        className={cn("rounded-[var(--w-radius-md)] text-[13.5px] leading-[20px]", className)}
      />

      {error ? (
        <FieldError className="text-[12px]">{error}</FieldError>
      ) : (
        description && <Description className="text-[12px] text-fg-muted">{description}</Description>
      )}
    </TextField>
  );
}
