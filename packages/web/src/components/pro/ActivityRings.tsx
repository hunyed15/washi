"use client";

import { cn } from "../../utils";

export interface RingMetric {
  label: string;
  value: string;
  target: string;
  percent: number;
  color: string;
}

export interface ActivityRingsProps {
  title: string;
  score: string;
  subtitle?: string;
  rings: RingMetric[];
  className?: string;
}

export function ActivityRings({ title, score, subtitle, rings, className }: ActivityRingsProps) {
  const size = 114;
  const center = size / 2;
  const strokeWidth = 7.5;
  const gap = 3;

  return (
    <div className={cn("w-studio flex items-center gap-4 rounded-[var(--w-radius-2xl)] p-4 text-left", className)}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
          {rings.slice(0, 3).map((ring, idx) => {
            const radius = center - strokeWidth / 2 - idx * (strokeWidth + gap);
            const circ = 2 * Math.PI * radius;
            const pct = Math.max(0, Math.min(100, ring.percent));
            const offset = circ * (1 - pct / 100);
            return (
              <g key={ring.label}>
                <circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={ring.color}
                  strokeOpacity={0.16}
                  strokeWidth={strokeWidth}
                />
                <circle
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={ring.color}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  strokeDashoffset={offset}
                />
              </g>
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="w-num text-[18px] font-medium leading-none tracking-[-0.03em] text-fg">
            {score}
          </span>
          {subtitle && <span className="mt-1 text-[11px] text-fg-muted">{subtitle}</span>}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="text-[13px] font-medium text-fg">{title}</div>
        <div className="flex flex-col gap-1.5">
          {rings.slice(0, 3).map((ring) => (
            <div key={ring.label} className="flex items-center justify-between gap-2 text-[11.5px]">
              <span className="flex min-w-0 items-center gap-1.5 text-fg-secondary">
                <span className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: ring.color }} />
                <span className="whitespace-nowrap">{ring.label}</span>
              </span>
              <span className="w-num shrink-0 font-medium text-fg">
                {ring.value}
                <span className="font-normal text-fg-muted"> / {ring.target}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
