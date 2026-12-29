"use client";

import { createContext, useContext, useId, useMemo, type ReactNode } from "react";
import { cn } from "../utils";

export interface FormFieldContextValue {
  id: string;
  labelId: string;
  descriptionId?: string;
  errorId?: string;
  describedBy?: string;
  invalid: boolean;
  required: boolean;
}

const FormFieldContext = createContext<FormFieldContextValue | null>(null);

export function useFormField(): FormFieldContextValue | null {
  return useContext(FormFieldContext);
}

export interface FormFieldProps {
  /** Field label text */
  label: string;
  /** Explicit htmlFor override (auto-generated if omitted) */
  htmlFor?: string;
  /** Supporting help text displayed beneath the control */
  description?: string;
  /** Validation error message rendered with role="alert" */
  error?: string;
  /** Marks field visually and semantically required */
  required?: boolean;
  /** Optional inline suffix on the label row (e.g. character count or hint link) */
  labelAside?: ReactNode;
  /** Vertical stack (default) or horizontal settings-form layout */
  orientation?: "vertical" | "horizontal";
  children: ReactNode | ((ctx: FormFieldContextValue) => ReactNode);
  className?: string;
}

export function FormField({
  label,
  htmlFor,
  description,
  error,
  required = false,
  labelAside,
  orientation = "vertical",
  children,
  className,
}: FormFieldProps) {
  const autoId = useId();
  const id = htmlFor ?? autoId;
  const labelId = `${id}-label`;
  const descriptionId = description ? `${id}-desc` : undefined;
  const errorId = error ? `${id}-err` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

  const ctx = useMemo<FormFieldContextValue>(
    () => ({
      id,
      labelId,
      descriptionId,
      errorId,
      describedBy,
      invalid: Boolean(error),
      required,
    }),
    [id, labelId, descriptionId, errorId, describedBy, error, required]
  );

  const renderedChildren = typeof children === "function" ? children(ctx) : children;

  return (
    <FormFieldContext.Provider value={ctx}>
      <div
        className={cn(
          orientation === "horizontal"
            ? "grid grid-cols-1 gap-2 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-start sm:gap-4"
            : "flex flex-col gap-1.5",
          className
        )}
      >
        <div
          className={cn(
            "flex items-center justify-between gap-2",
            orientation === "horizontal" && "sm:pt-2"
          )}
        >
          <label id={labelId} htmlFor={id} className="text-[13px] font-medium text-fg">
            {label}
            {required && (
              <span aria-hidden="true" className="ml-0.5 text-danger-fg">
                *
              </span>
            )}
          </label>
          {labelAside && <span className="text-[11.5px] text-fg-muted">{labelAside}</span>}
        </div>

        <div className="flex min-w-0 flex-col gap-1.5">
          {renderedChildren}
          {description && (
            <p id={descriptionId} className="text-[12px] leading-[18px] text-fg-muted">
              {description}
            </p>
          )}
          {error && (
            <p id={errorId} role="alert" className="text-[12px] leading-[18px] font-medium text-danger-fg">
              {error}
            </p>
          )}
        </div>
      </div>
    </FormFieldContext.Provider>
  );
}
