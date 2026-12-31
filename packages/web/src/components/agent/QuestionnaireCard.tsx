"use client";

import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, Layers } from "@gravity-ui/icons";
import { cn } from "../../utils";
import { Button } from "../Button";
import { Chip } from "../Chip";
import { useWashi } from "../WashiProvider";

export interface QuestionnaireOption {
  id: string;
  label: string;
  description?: string;
}

export interface QuestionnaireItem {
  id: string;
  question: string;
  multi?: boolean;
  options: QuestionnaireOption[];
  allowCustom?: boolean;
}

export interface QuestionnaireCardProps {
  title?: string;
  questions: QuestionnaireItem[];
  onSubmit: (answers: Record<string, { selected: string[]; custom?: string }>) => void;
  onSkip?: () => void;
  className?: string;
}

export function QuestionnaireCard({
  title = "需求澄清与方案确认",
  questions,
  onSubmit,
  onSkip,
  className,
}: QuestionnaireCardProps) {
  const { messages } = useWashi();
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [answers, setAnswers] = useState<
    Record<string, { selected: string[]; custom?: string }>
  >({});

  const current = questions[step];
  if (!current) return null;

  const entry = answers[current.id] ?? { selected: [], custom: "" };

  const toggleOption = (optId: string) => {
    setAnswers((prev) => {
      const cur = prev[current.id] ?? { selected: [], custom: "" };
      const next = current.multi
        ? cur.selected.includes(optId)
          ? cur.selected.filter((id) => id !== optId)
          : [...cur.selected, optId]
        : [optId];
      return { ...prev, [current.id]: { ...cur, selected: next } };
    });
  };

  if (submitted) {
    return (
      <div className={cn("w-paper flex items-center justify-between rounded-[var(--w-radius-lg)] px-4 py-3", className)}>
        <div className="flex items-center gap-2.5 text-[13px] font-medium text-fg">
          <span className="flex size-6 items-center justify-center rounded-[var(--w-radius-md)] bg-success-soft text-success-fg">
            <Check className="size-3.5" />
          </span>
          <span>已完成 {questions.length} 项偏好确认，智能体正在按此方案执行</span>
        </div>
        <Button variant="ghost" size="xs" onPress={() => setSubmitted(false)}>
          修改回答
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("w-paper flex flex-col gap-3 rounded-[var(--w-radius-lg)] p-4", className)}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[12.5px] font-medium text-fg-secondary">
          <Layers className="size-3.5 text-accent" />
          <span>{title}</span>
        </div>
        <Chip tone="accent" size="xs" className="w-num">
          {step + 1} / {questions.length}
        </Chip>
      </div>

      <div className="text-[14.5px] font-medium text-fg">{current.question}</div>

      <div className="flex flex-col gap-2">
        {current.options.map((opt) => {
          const picked = entry.selected.includes(opt.id);
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => toggleOption(opt.id)}
              className={cn(
                "flex w-full cursor-pointer items-start justify-between gap-3 rounded-[var(--w-radius-lg)] px-3.5 py-2.5 text-left transition-[background-color,box-shadow] duration-[var(--w-dur-fast)]",
                picked
                  ? "bg-accent-soft/75 shadow-[0_0_0_1.5px_var(--w-accent)]"
                  : "bg-surface-muted/65 hover:bg-surface-muted"
              )}
            >
              <div>
                <div className="text-[13px] font-medium text-fg">{opt.label}</div>
                {opt.description && (
                  <div className="mt-0.5 text-[11.5px] text-fg-secondary">{opt.description}</div>
                )}
              </div>
              {picked && <Check className="mt-0.5 size-3.5 shrink-0 text-accent" />}
            </button>
          );
        })}
      </div>

      {current.allowCustom && (
        <input
          type="text"
          value={entry.custom ?? ""}
          onChange={(e) => {
            const val = e.target.value;
            setAnswers((prev) => ({
              ...prev,
              [current.id]: { ...(prev[current.id] ?? { selected: [] }), custom: val },
            }));
          }}
          placeholder="可选：补充说明你的具体约束…"
          className="w-field-surface h-8.5 w-full rounded-[var(--w-radius-md)] px-3 text-[12.5px] text-fg placeholder:text-fg-muted focus:shadow-[0_0_0_2px_var(--w-accent)] focus:outline-none"
        />
      )}

      <div className="flex items-center justify-between border-t border-separator pt-2.5">
        <div className="flex items-center gap-1.5">
          {step > 0 && (
            <Button variant="ghost" size="xs" onPress={() => setStep((s) => s - 1)}>
              <ChevronLeft className="size-3.5" />
              <span>{messages.prevStep}</span>
            </Button>
          )}
          {onSkip && (
            <Button variant="ghost" size="xs" onPress={onSkip}>
              {messages.skip}
            </Button>
          )}
        </div>

        {step < questions.length - 1 ? (
          <Button variant="primary" size="xs" onPress={() => setStep((s) => s + 1)}>
            <span>{messages.nextStep}</span>
            <ChevronRight className="size-3.5" />
          </Button>
        ) : (
          <Button
            variant="ink"
            size="xs"
            onPress={() => {
              setSubmitted(true);
              onSubmit(answers);
            }}
          >
            <Check className="size-3.5" />
            <span>{messages.submitAll}</span>
          </Button>
        )}
      </div>
    </div>
  );
}
