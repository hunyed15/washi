"use client";

import { useCallback, useMemo, useRef, useState } from "react";

export interface FieldValidationRule<TValues, TVal = unknown> {
  required?: boolean | string;
  minLength?: { value: number; message: string };
  maxLength?: { value: number; message: string };
  min?: { value: number; message: string };
  max?: { value: number; message: string };
  pattern?: { value: RegExp; message: string };
  validate?: (value: TVal, values: TValues) => string | undefined | null;
}

export type ValidationSchema<TValues extends Record<string, unknown>> = {
  [K in keyof TValues]?: FieldValidationRule<TValues, TValues[K]>;
};

export interface UseWashiFormOptions<TValues extends Record<string, unknown>> {
  initialValues: TValues;
  rules?: ValidationSchema<TValues>;
  /** Automatically scroll and focus first invalid field on failed submit */
  focusFirstError?: boolean;
}

export interface WashiFormHandle<TValues extends Record<string, unknown>> {
  values: TValues;
  errors: Partial<Record<keyof TValues, string>>;
  touched: Partial<Record<keyof TValues, boolean>>;
  dirty: boolean;
  isSubmitting: boolean;
  setValue: <K extends keyof TValues>(name: K, value: TValues[K]) => void;
  setValues: (updater: Partial<TValues> | ((prev: TValues) => TValues)) => void;
  setError: <K extends keyof TValues>(name: K, message: string | undefined) => void;
  touch: <K extends keyof TValues>(name: K) => void;
  validateField: <K extends keyof TValues>(name: K, nextValue?: TValues[K]) => string | undefined;
  validateAll: () => Partial<Record<keyof TValues, string>>;
  reset: (nextValues?: TValues) => void;
  handleSubmit: (onValid: (values: TValues) => void | Promise<void>) => Promise<boolean>;
  getFieldProps: <K extends keyof TValues>(name: K) => {
    htmlFor: string;
    error: string | undefined;
    required: boolean;
  };
}

function runRule<TValues extends Record<string, unknown>, K extends keyof TValues>(
  rule: FieldValidationRule<TValues, TValues[K]> | undefined,
  val: TValues[K],
  values: TValues
): string | undefined {
  if (!rule) return undefined;

  const isEmpty =
    val === undefined ||
    val === null ||
    (typeof val === "string" && val.trim() === "") ||
    (Array.isArray(val) && val.length === 0);

  if (rule.required && isEmpty) {
    return typeof rule.required === "string" ? rule.required : "此项为必填项";
  }

  if (!isEmpty) {
    if (rule.minLength && typeof val === "string" && val.trim().length < rule.minLength.value) {
      return rule.minLength.message;
    }
    if (rule.maxLength && typeof val === "string" && val.trim().length > rule.maxLength.value) {
      return rule.maxLength.message;
    }
    if (rule.min !== undefined) {
      const n = Number(val);
      if (!Number.isNaN(n) && n < rule.min.value) return rule.min.message;
    }
    if (rule.max !== undefined) {
      const n = Number(val);
      if (!Number.isNaN(n) && n > rule.max.value) return rule.max.message;
    }
    if (rule.pattern && typeof val === "string" && !rule.pattern.value.test(val)) {
      return rule.pattern.message;
    }
  }

  if (rule.validate) {
    const custom = rule.validate(val, values);
    if (custom) return custom;
  }

  return undefined;
}

/**
 * Lightweight zero-dependency enterprise form validation hook.
 * Supports declarative rules, cross-field checks, dirty tracking, async submit lock,
 * and automatic focus + scroll to first invalid field on failed submission.
 */
export function useWashiForm<TValues extends Record<string, unknown>>({
  initialValues,
  rules = {},
  focusFirstError = true,
}: UseWashiFormOptions<TValues>): WashiFormHandle<TValues> {
  const initialRef = useRef(initialValues);
  const rulesRef = useRef(rules);
  rulesRef.current = rules;

  const [values, setValuesState] = useState<TValues>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof TValues, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof TValues, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const dirty = useMemo(() => {
    const init = initialRef.current;
    return Object.keys(values).some((k) => {
      const a = values[k as keyof TValues];
      const b = init[k as keyof TValues];
      if (a === b) return false;
      try {
        return JSON.stringify(a) !== JSON.stringify(b);
      } catch {
        return true;
      }
    });
  }, [values]);

  const validateField = useCallback(
    <K extends keyof TValues>(name: K, nextValue?: TValues[K]): string | undefined => {
      const candidate = nextValue !== undefined ? { ...values, [name]: nextValue } : values;
      const err = runRule(rulesRef.current[name], candidate[name], candidate);
      setErrors((prev) => {
        if (prev[name] === err) return prev;
        const next = { ...prev };
        if (err) next[name] = err;
        else delete next[name];
        return next;
      });
      return err;
    },
    [values]
  );

  const validateAll = useCallback((): Partial<Record<keyof TValues, string>> => {
    const nextErrors: Partial<Record<keyof TValues, string>> = {};
    const keys = new Set([
      ...(Object.keys(values) as Array<keyof TValues>),
      ...(Object.keys(rulesRef.current) as Array<keyof TValues>),
    ]);
    for (const k of keys) {
      const err = runRule(rulesRef.current[k], values[k], values);
      if (err) nextErrors[k] = err;
    }
    setErrors(nextErrors);
    return nextErrors;
  }, [values]);

  const setValue = useCallback(
    <K extends keyof TValues>(name: K, value: TValues[K]) => {
      setValuesState((prev) => {
        const next = { ...prev, [name]: value };
        if (touched[name] || errors[name]) {
          const err = runRule(rulesRef.current[name], value, next);
          setErrors((prevErr) => {
            if (prevErr[name] === err) return prevErr;
            const copy = { ...prevErr };
            if (err) copy[name] = err;
            else delete copy[name];
            return copy;
          });
        }
        return next;
      });
    },
    [touched, errors]
  );

  const setValues = useCallback((updater: Partial<TValues> | ((prev: TValues) => TValues)) => {
    setValuesState((prev) =>
      typeof updater === "function" ? updater(prev) : { ...prev, ...updater }
    );
  }, []);

  const setError = useCallback(<K extends keyof TValues>(name: K, message: string | undefined) => {
    setErrors((prev) => {
      const copy = { ...prev };
      if (message) copy[name] = message;
      else delete copy[name];
      return copy;
    });
  }, []);

  const touch = useCallback(
    <K extends keyof TValues>(name: K) => {
      setTouched((prev) => (prev[name] ? prev : { ...prev, [name]: true }));
      validateField(name);
    },
    [validateField]
  );

  const reset = useCallback((nextValues?: TValues) => {
    const target = nextValues ?? initialRef.current;
    initialRef.current = target;
    setValuesState(target);
    setErrors({});
    setTouched({});
  }, []);

  const handleSubmit = useCallback(
    async (onValid: (vals: TValues) => void | Promise<void>): Promise<boolean> => {
      if (isSubmitting) return false;
      const allTouched: Partial<Record<keyof TValues, boolean>> = {};
      for (const k of Object.keys(values) as Array<keyof TValues>) {
        allTouched[k] = true;
      }
      setTouched(allTouched);

      const nextErrors = validateAll();
      const firstKey = Object.keys(nextErrors)[0];
      if (firstKey) {
        if (focusFirstError && typeof document !== "undefined") {
          const el =
            document.getElementById(`wf-${firstKey}`) ??
            document.querySelector<HTMLElement>(`[name="${firstKey}"]`);
          el?.scrollIntoView?.({ behavior: "smooth", block: "center" });
          el?.focus?.();
        }
        return false;
      }

      try {
        setIsSubmitting(true);
        await onValid(values);
        return true;
      } finally {
        setIsSubmitting(false);
      }
    },
    [isSubmitting, values, validateAll, focusFirstError]
  );

  const getFieldProps = useCallback(
    <K extends keyof TValues>(name: K) => ({
      htmlFor: `wf-${String(name)}`,
      error: errors[name],
      required: Boolean(rulesRef.current[name]?.required),
    }),
    [errors]
  );

  return {
    values,
    errors,
    touched,
    dirty,
    isSubmitting,
    setValue,
    setValues,
    setError,
    touch,
    validateField,
    validateAll,
    reset,
    handleSubmit,
    getFieldProps,
  };
}
