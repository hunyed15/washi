"use client";

import { ArrowUp, CircleStop, Microphone, Xmark } from "@gravity-ui/icons";
import { formatDurationTimer } from "@washi/core";
import { cn } from "../../utils";
import { Button } from "../Button";
import { useWashi } from "../WashiProvider";

export interface VoiceInputBarProps {
  recording: boolean;
  durationSec?: number;
  transcript?: string;
  onToggleRecord: () => void;
  onCancel?: () => void;
  onSubmit?: () => void;
  className?: string;
}

const WAVE_BARS = [35, 65, 90, 50, 80, 100, 60, 40, 85, 70, 45, 75, 55, 90, 40];

export function VoiceInputBar({
  recording,
  durationSec = 0,
  transcript,
  onToggleRecord,
  onCancel,
  onSubmit,
  className,
}: VoiceInputBarProps) {
  const { messages } = useWashi();
  return (
    <div className={cn("w-paper flex flex-col gap-2.5 rounded-[var(--w-radius-lg)] p-3.5", className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleRecord}
            aria-label={recording ? messages.stopVoice : messages.startVoice}
            className={cn(
              "w-focus-ring flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--w-radius-md)] transition-colors",
              recording ? "bg-danger text-accent-fg" : "bg-accent text-accent-fg"
            )}
          >
            {recording ? <CircleStop className="size-4" /> : <Microphone className="size-4" />}
          </button>

          <div className="flex h-6 items-center gap-1" aria-hidden="true">
            {WAVE_BARS.map((h, i) => (
              <span
                key={i}
                className={cn(
                  "w-1 rounded-full transition-colors",
                  recording ? "w-wave-bar bg-accent" : "bg-fg-muted/40"
                )}
                style={{
                  height: recording ? `${Math.max(30, h)}%` : "25%",
                  animationDelay: recording ? `${(i % 5) * 110}ms` : undefined,
                }}
              />
            ))}
          </div>

          <span className="w-num font-mono text-[12px] font-medium text-fg-secondary">
            {formatDurationTimer(durationSec)}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {onCancel && (
            <Button variant="ghost" size="xs" iconOnly aria-label={messages.cancel} onPress={onCancel}>
              <Xmark className="size-3.5" />
            </Button>
          )}
          {onSubmit && (
            <Button variant="ink" size="xs" onPress={onSubmit}>
              <ArrowUp className="size-3.5" />
              <span>{messages.send}</span>
            </Button>
          )}
        </div>
      </div>

      {transcript && (
        <div className="rounded-[var(--w-radius-md)] bg-surface-muted/65 px-3 py-2 text-[12.5px] text-fg">
          {transcript}
        </div>
      )}
    </div>
  );
}
