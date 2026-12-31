"use client";

import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import {
  Description,
  FieldError,
  Input as HeroInput,
  InputGroup,
  Label,
  TextField,
} from "@heroui/react";
import { cn } from "../utils";
import { useFormField } from "./FormField";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  ref?: Ref<HTMLInputElement>;
  label?: string;
  description?: string;
  error?: string;
  size?: "sm" | "md" | "lg";
  shape?: "rounded" | "pill";
  variant?: "primary" | "secondary" | "surface" | "filled";
  startContent?: ReactNode;
  endContent?: ReactNode;
  wrapperClassName?: string;
  onValueChange?: (value: string) => void;
}

const heightBySize = {
  sm: "h-[var(--w-h-sm)] min-h-[var(--w-h-sm)] py-1 text-[13px]",
  md: "h-[var(--w-h-md)] min-h-[var(--w-h-md)] py-1.5 text-[13.5px]",
  lg: "h-[var(--w-h-lg)] min-h-[var(--w-h-lg)] py-2 text-[14px]",
};

export function Input({
  ref,
  label,
  description,
  error,
  size = "md",
  shape = "rounded",
  variant = "primary",
  startContent,
  endContent,
  disabled,
  readOnly,
  required,
  value,
  defaultValue,
  name,
  autoFocus,
  onChange,
  onValueChange,
  className,
  wrapperClassName,
  ...props
}: InputProps) {
  const fieldCtx = useFormField();
  const heroVariant: "primary" | "secondary" =
    variant === "secondary" || variant === "filled" ? "secondary" : "primary";

  const hasGroup = Boolean(startContent || endContent);
  const pillCls = shape === "pill" && "rounded-full";
  const frameCls = shape === "rounded" && "rounded-[var(--w-radius-md)]";
  const resolvedInvalid = Boolean(error) || Boolean(fieldCtx?.invalid);
  const resolvedRequired = required ?? fieldCtx?.required;
  const inputId = props.id ?? (!label ? fieldCtx?.id : undefined);
  const inputDescribedBy = props["aria-describedby"] ?? (!label ? fieldCtx?.describedBy : undefined);

  return (
    <TextField
      variant={heroVariant}
      fullWidth
      isDisabled={disabled}
      isReadOnly={readOnly}
      isRequired={resolvedRequired}
      isInvalid={resolvedInvalid}
      value={value !== undefined ? String(value) : undefined}
      defaultValue={defaultValue !== undefined ? String(defaultValue) : undefined}
      onChange={onValueChange}
      name={name}
      autoFocus={autoFocus}
      aria-label={!label && !fieldCtx ? props["aria-label"] ?? props.placeholder ?? "输入" : undefined}
      aria-labelledby={!label && fieldCtx ? fieldCtx.labelId : undefined}
      className={cn("flex flex-col gap-1.5", wrapperClassName)}
    >
      {label && <Label className="text-[13px] font-medium text-fg">{label}</Label>}

      {hasGroup ? (
        <InputGroup
          variant={heroVariant}
          fullWidth
          className={cn(heightBySize[size], frameCls, pillCls)}
        >
          {startContent && (
            <InputGroup.Prefix className={cn("px-2.5 [&_svg]:size-3.5", pillCls && "rounded-s-full")}>
              {startContent}
            </InputGroup.Prefix>
          )}
          <InputGroup.Input
            ref={ref}
            {...props}
            id={inputId}
            aria-describedby={inputDescribedBy}
            onChange={onChange}
            className={cn(
              "py-1",
              size === "sm" ? "text-[13px]" : size === "lg" ? "text-[14px]" : "text-[13.5px]",
              pillCls,
              className
            )}
          />
          {endContent && (
            <InputGroup.Suffix className={cn("px-2.5 [&_svg]:size-3.5", pillCls && "rounded-e-full")}>
              {endContent}
            </InputGroup.Suffix>
          )}
        </InputGroup>
      ) : (
        <HeroInput
          ref={ref}
          {...props}
          id={inputId}
          aria-describedby={inputDescribedBy}
          onChange={onChange}
          variant={heroVariant}
          fullWidth
          className={cn(heightBySize[size], frameCls, pillCls, className)}
        />
      )}

      {error ? (
        <FieldError className="text-[12px]">{error}</FieldError>
      ) : (
        description && <Description className="text-[12px] text-fg-muted">{description}</Description>
      )}
    </TextField>
  );
}
