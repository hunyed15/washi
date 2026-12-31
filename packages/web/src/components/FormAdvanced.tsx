"use client";

import { useId, useMemo } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "@gravity-ui/icons";
import { parseDate, type DateValue } from "@internationalized/date";
import {
  Calendar,
  ComboBox as HeroComboBox,
  DateField,
  DatePicker as HeroDatePicker,
  DateRangePicker as HeroDateRangePicker,
  Description,
  FieldError,
  Input as HeroInput,
  InputOTP,
  Label,
  ListBox,
  RangeCalendar,
  REGEXP_ONLY_DIGITS,
} from "@heroui/react";
import { cn } from "../utils";

function safeParseDate(iso?: string): DateValue | null {
  if (!iso) return null;
  try {
    return parseDate(iso);
  } catch {
    return null;
  }
}

/* ---------- DatePicker ---------- */
export interface DatePickerProps {
  label?: string;
  description?: string;
  error?: string;
  /** ISO YYYY-MM-DD */
  value?: string;
  defaultValue?: string;
  onChange?: (iso: string) => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  className?: string;
}

export function DatePicker({
  label,
  description,
  error,
  value,
  defaultValue,
  onChange,
  variant = "primary",
  disabled = false,
  className,
}: DatePickerProps) {
  const parsedVal = useMemo(() => (value !== undefined ? safeParseDate(value) : undefined), [value]);
  const parsedDefault = useMemo(() => safeParseDate(defaultValue) ?? undefined, [defaultValue]);

  return (
    <HeroDatePicker
      value={parsedVal}
      defaultValue={parsedDefault}
      onChange={(next) => {
        if (next && onChange) onChange(next.toString());
      }}
      isDisabled={disabled}
      isInvalid={Boolean(error)}
      aria-label={!label ? "选择日期" : undefined}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      {label && <Label className="text-[13px] font-medium text-fg">{label}</Label>}

      <DateField.Group
        variant={variant}
        fullWidth
        className="h-[var(--w-h-md)] min-h-[var(--w-h-md)] rounded-[var(--w-radius-md)] px-2.5 text-[13.5px]"
      >
        <DateField.Input>
          {(segment) => <DateField.Segment segment={segment} />}
        </DateField.Input>
        <DateField.Suffix className="pr-0.5">
          <HeroDatePicker.Trigger className="flex size-7 cursor-pointer items-center justify-center rounded-[var(--w-radius-md)] text-fg-muted transition-colors hover:bg-fill hover:text-fg">
            <HeroDatePicker.TriggerIndicator>
              <CalendarIcon className="size-3.5" />
            </HeroDatePicker.TriggerIndicator>
          </HeroDatePicker.Trigger>
        </DateField.Suffix>
      </DateField.Group>

      {error ? (
        <FieldError className="text-[12px]">{error}</FieldError>
      ) : (
        description && <Description className="text-[12px] text-fg-muted">{description}</Description>
      )}

      <HeroDatePicker.Popover className="p-3">
        <Calendar aria-label={label ?? "日历"}>
          <Calendar.Header>
            <Calendar.NavButton slot="previous" aria-label="上一月">
              <ChevronLeft className="size-4" />
            </Calendar.NavButton>
            <Calendar.Heading className="text-[13.5px] font-medium" />
            <Calendar.NavButton slot="next" aria-label="下一月">
              <ChevronRight className="size-4" />
            </Calendar.NavButton>
          </Calendar.Header>
          <Calendar.Grid>
            <Calendar.GridHeader>
              {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
            </Calendar.GridHeader>
            <Calendar.GridBody>
              {(date) => <Calendar.Cell date={date} />}
            </Calendar.GridBody>
          </Calendar.Grid>
        </Calendar>
      </HeroDatePicker.Popover>
    </HeroDatePicker>
  );
}

/* ---------- DateRangePicker ---------- */
export interface DateRangeValue {
  start: string;
  end: string;
}

export interface DateRangePickerProps {
  label?: string;
  description?: string;
  error?: string;
  value?: DateRangeValue;
  defaultValue?: DateRangeValue;
  onChange?: (range: DateRangeValue) => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  className?: string;
}

export function DateRangePicker({
  label,
  description,
  error,
  value,
  defaultValue,
  onChange,
  variant = "primary",
  disabled = false,
  className,
}: DateRangePickerProps) {
  const parsedVal = useMemo(() => {
    if (!value) return undefined;
    const s = safeParseDate(value.start);
    const e = safeParseDate(value.end);
    return s && e ? { start: s, end: e } : null;
  }, [value]);

  const parsedDefault = useMemo(() => {
    if (!defaultValue) return undefined;
    const s = safeParseDate(defaultValue.start);
    const e = safeParseDate(defaultValue.end);
    return s && e ? { start: s, end: e } : undefined;
  }, [defaultValue]);

  return (
    <HeroDateRangePicker
      value={parsedVal}
      defaultValue={parsedDefault}
      onChange={(next) => {
        if (next?.start && next?.end && onChange) {
          onChange({ start: next.start.toString(), end: next.end.toString() });
        }
      }}
      isDisabled={disabled}
      isInvalid={Boolean(error)}
      aria-label={!label ? "选择日期区间" : undefined}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      {label && <Label className="text-[13px] font-medium text-fg">{label}</Label>}

      <DateField.Group
        variant={variant}
        fullWidth
        className="h-[var(--w-h-md)] min-h-[var(--w-h-md)] rounded-[var(--w-radius-md)] px-2.5 text-[13.5px]"
      >
        <DateField.Input slot="start">
          {(segment) => <DateField.Segment segment={segment} />}
        </DateField.Input>
        <HeroDateRangePicker.RangeSeparator className="px-1 text-fg-muted">
          –
        </HeroDateRangePicker.RangeSeparator>
        <DateField.Input slot="end">
          {(segment) => <DateField.Segment segment={segment} />}
        </DateField.Input>
        <DateField.Suffix className="pr-0.5">
          <HeroDateRangePicker.Trigger className="flex size-7 cursor-pointer items-center justify-center rounded-[var(--w-radius-md)] text-fg-muted transition-colors hover:bg-fill hover:text-fg">
            <HeroDateRangePicker.TriggerIndicator>
              <CalendarIcon className="size-3.5" />
            </HeroDateRangePicker.TriggerIndicator>
          </HeroDateRangePicker.Trigger>
        </DateField.Suffix>
      </DateField.Group>

      {error ? (
        <FieldError className="text-[12px]">{error}</FieldError>
      ) : (
        description && <Description className="text-[12px] text-fg-muted">{description}</Description>
      )}

      <HeroDateRangePicker.Popover className="p-3">
        <RangeCalendar aria-label={label ?? "区间日历"}>
          <RangeCalendar.Header>
            <RangeCalendar.NavButton slot="previous" aria-label="上一月">
              <ChevronLeft className="size-4" />
            </RangeCalendar.NavButton>
            <RangeCalendar.Heading className="text-[13.5px] font-medium" />
            <RangeCalendar.NavButton slot="next" aria-label="下一月">
              <ChevronRight className="size-4" />
            </RangeCalendar.NavButton>
          </RangeCalendar.Header>
          <RangeCalendar.Grid>
            <RangeCalendar.GridHeader>
              {(day) => <RangeCalendar.HeaderCell>{day}</RangeCalendar.HeaderCell>}
            </RangeCalendar.GridHeader>
            <RangeCalendar.GridBody>
              {(date) => <RangeCalendar.Cell date={date} />}
            </RangeCalendar.GridBody>
          </RangeCalendar.Grid>
        </RangeCalendar>
      </HeroDateRangePicker.Popover>
    </HeroDateRangePicker>
  );
}

/* ---------- ComboBox (Searchable Select / Autocomplete) ---------- */
export interface ComboBoxOption {
  value: string;
  label: string;
  description?: string;
}

export interface ComboBoxProps {
  name?: string;
  label?: string;
  description?: string;
  error?: string;
  placeholder?: string;
  options: ComboBoxOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
}

export function ComboBox({
  name,
  label,
  description,
  error,
  placeholder = "输入关键字检索…",
  options,
  value,
  defaultValue,
  onChange,
  variant = "primary",
  disabled = false,
  readOnly = false,
  className,
}: ComboBoxProps) {
  return (
    <HeroComboBox
      name={name}
      selectedKey={value}
      defaultSelectedKey={defaultValue}
      onSelectionChange={(key) => {
        if (key !== null && onChange) onChange(String(key));
      }}
      variant={variant}
      isDisabled={disabled}
      isReadOnly={readOnly}
      isInvalid={Boolean(error)}
      fullWidth
      aria-label={!label ? placeholder : undefined}
      className={cn("flex flex-col gap-1.5", className)}
    >
      {label && <Label className="text-[13px] font-medium text-fg">{label}</Label>}

      <HeroComboBox.InputGroup className="h-[var(--w-h-md)] min-h-[var(--w-h-md)] rounded-[var(--w-radius-md)]">
        <HeroInput
          placeholder={placeholder}
          variant={variant}
          className="h-[var(--w-h-md)] min-h-[var(--w-h-md)] rounded-[var(--w-radius-md)] text-[13.5px]"
        />
        <HeroComboBox.Trigger aria-label="展开列表" />
      </HeroComboBox.InputGroup>

      {error ? (
        <FieldError className="text-[12px]">{error}</FieldError>
      ) : (
        description && <Description className="text-[12px] text-fg-muted">{description}</Description>
      )}

      <HeroComboBox.Popover>
        <ListBox items={options}>
          {(item) => (
            <ListBox.Item key={item.value} id={item.value} textValue={item.label}>
              <div className="flex flex-col">
                <Label className="text-[13px] font-medium text-fg">{item.label}</Label>
                {item.description && (
                  <Description className="text-[11.5px] text-fg-secondary">
                    {item.description}
                  </Description>
                )}
              </div>
              <ListBox.ItemIndicator />
            </ListBox.Item>
          )}
        </ListBox>
      </HeroComboBox.Popover>
    </HeroComboBox>
  );
}

/* ---------- OtpInput (Verification Code) ---------- */
export interface OtpInputProps {
  label?: string;
  description?: string;
  error?: string;
  length?: 4 | 6;
  value?: string;
  defaultValue?: string;
  onChange?: (val: string) => void;
  onComplete?: (val: string) => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  className?: string;
}

export function OtpInput({
  label,
  description,
  error,
  length = 6,
  value,
  defaultValue,
  onChange,
  onComplete,
  variant = "primary",
  disabled = false,
  className,
}: OtpInputProps) {
  const half = Math.floor(length / 2);
  const labelId = useId();
  const msgId = useId();

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label id={labelId} className="text-[13px] font-medium text-fg">
          {label}
        </label>
      )}

      <InputOTP
        maxLength={length}
        pattern={REGEXP_ONLY_DIGITS}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        onComplete={onComplete}
        variant={variant}
        isDisabled={disabled}
        isInvalid={Boolean(error)}
        aria-labelledby={label ? labelId : undefined}
        aria-label={!label ? "验证码" : undefined}
        aria-describedby={error || description ? msgId : undefined}
      >
        <InputOTP.Group>
          {Array.from({ length: half }, (_, i) => (
            <InputOTP.Slot key={i} index={i} className="w-num rounded-[var(--w-radius-md)] font-mono text-[15px] font-medium" />
          ))}
        </InputOTP.Group>
        <InputOTP.Separator />
        <InputOTP.Group>
          {Array.from({ length: length - half }, (_, i) => (
            <InputOTP.Slot key={i + half} index={i + half} className="w-num rounded-[var(--w-radius-md)] font-mono text-[15px] font-medium" />
          ))}
        </InputOTP.Group>
      </InputOTP>

      {error ? (
        <span id={msgId} role="alert" className="text-[12px] text-danger-fg">
          {error}
        </span>
      ) : (
        description && (
          <span id={msgId} className="text-[12px] text-fg-muted">
            {description}
          </span>
        )
      )}
    </div>
  );
}
