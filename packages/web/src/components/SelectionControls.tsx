"use client";

import {
  Checkbox as HeroCheckbox,
  Description,
  Label,
  Switch as HeroSwitch,
} from "@heroui/react";
import { cn } from "../utils";

export interface CheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  onChange?: (checked: boolean) => void;
  name?: string;
  value?: string;
  label?: string;
  description?: string;
  disabled?: boolean;
  className?: string;
}

export function Checkbox({
  checked,
  defaultChecked,
  indeterminate = false,
  onChange,
  name,
  value,
  label,
  description,
  disabled = false,
  className,
}: CheckboxProps) {
  return (
    <HeroCheckbox
      isSelected={checked}
      defaultSelected={defaultChecked}
      isIndeterminate={indeterminate}
      onChange={onChange}
      name={name}
      value={value}
      isDisabled={disabled}
      aria-label={!label ? "复选框" : undefined}
      className={cn(className)}
    >
      <HeroCheckbox.Content>
        <HeroCheckbox.Control>
          <HeroCheckbox.Indicator />
        </HeroCheckbox.Control>
        {label && (
          <Label className="text-[13.5px] font-medium leading-[19px] text-fg">
            {label}
          </Label>
        )}
      </HeroCheckbox.Content>
      {description && (
        <Description className="text-[12px] leading-[17px] text-fg-secondary">
          {description}
        </Description>
      )}
    </HeroCheckbox>
  );
}

export interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  name?: string;
  value?: string;
  label?: string;
  description?: string;
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
}

export function Switch({
  checked,
  defaultChecked,
  onChange,
  name,
  value,
  label,
  description,
  size = "md",
  disabled = false,
  className,
}: SwitchProps) {
  return (
    <HeroSwitch
      isSelected={checked}
      defaultSelected={defaultChecked}
      onChange={onChange}
      name={name}
      value={value}
      size={size}
      isDisabled={disabled}
      aria-label={!label ? "开关" : undefined}
      className={cn(className)}
    >
      <HeroSwitch.Content>
        <HeroSwitch.Control>
          <HeroSwitch.Thumb />
        </HeroSwitch.Control>
        {label && (
          <Label className="text-[13.5px] font-medium leading-[19px] text-fg">
            {label}
          </Label>
        )}
      </HeroSwitch.Content>
      {description && (
        <Description className="text-[12px] leading-[17px] text-fg-secondary">
          {description}
        </Description>
      )}
    </HeroSwitch>
  );
}
