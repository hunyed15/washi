"use client";

import type { Ref } from "react";
import { Magnifier } from "@gravity-ui/icons";
import {
  Description,
  Kbd,
  Label,
  SearchField as HeroSearchField,
} from "@heroui/react";
import { cn } from "../utils";

export interface SearchFieldProps {
  ref?: Ref<HTMLInputElement>;
  label?: string;
  description?: string;
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  size?: "sm" | "md" | "lg";
  shape?: "rounded" | "pill";
  variant?: "primary" | "secondary";
  shortcut?: string;
  disabled?: boolean;
  className?: string;
}

const heightBySize = {
  sm: "h-[var(--w-h-sm)] min-h-[var(--w-h-sm)] text-[13px]",
  md: "h-[var(--w-h-md)] min-h-[var(--w-h-md)] text-[13.5px]",
  lg: "h-[var(--w-h-lg)] min-h-[var(--w-h-lg)] text-[14px]",
};

export function SearchField({
  ref,
  label,
  description,
  placeholder = "搜索…",
  value,
  defaultValue,
  onChange,
  onSubmit,
  size = "md",
  shape = "rounded",
  variant = "primary",
  shortcut,
  disabled = false,
  className,
}: SearchFieldProps) {
  const pillCls = shape === "pill" ? "rounded-full" : "rounded-[var(--w-radius-md)]";

  return (
    <HeroSearchField
      value={value}
      defaultValue={defaultValue}
      onChange={onChange}
      onSubmit={onSubmit}
      variant={variant}
      isDisabled={disabled}
      fullWidth
      aria-label={!label ? placeholder : undefined}
      className={cn("gap-1.5", className)}
    >
      {label && <Label className="text-[13px] font-medium text-fg">{label}</Label>}

      <HeroSearchField.Group className={cn(heightBySize[size], pillCls, "px-3")}>
        <HeroSearchField.SearchIcon className="shrink-0 text-fg-muted">
          <Magnifier className="size-3.5" />
        </HeroSearchField.SearchIcon>
        <HeroSearchField.Input
          ref={ref}
          placeholder={placeholder}
          className="py-1 text-[13.5px] placeholder:text-fg-muted placeholder:opacity-100"
        />
        {shortcut && !value && (
          <Kbd className="mr-1 hidden rounded-[var(--w-radius-sm)] bg-fill px-1.5 py-0.5 text-[11px] text-fg-muted sm:inline-flex">
            {shortcut}
          </Kbd>
        )}
        <HeroSearchField.ClearButton />
      </HeroSearchField.Group>

      {description && <Description className="text-[12px] text-fg-muted">{description}</Description>}
    </HeroSearchField>
  );
}
