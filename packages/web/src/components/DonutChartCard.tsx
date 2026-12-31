"use client";

import type { WashiTone } from "@washi/core";
import { Cell, Pie, PieChart, Tooltip as RechartsTooltip } from "recharts";
import { cn } from "../utils";
import { TrendChip } from "./Chip";
import { useWashi } from "./WashiProvider";

const slotToneCls: Record<WashiTone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  accent: "bg-accent",
  neutral: "bg-fg-muted",
};

const sliceCssColor: Record<WashiTone, string> = {
  accent: "var(--w-accent)",
  success: "var(--w-success)",
  warning: "var(--w-warning)",
  danger: "var(--w-danger)",
  neutral: "var(--w-fg-muted)",
};

/* ---------- DonutChartCard (Isolated Recharts Optional-Peer Entry) ---------- */
export interface DonutSlice {
  name: string;
  value: number;
  tone?: WashiTone;
}

export interface DonutChartCardProps {
  title: string;
  subtitle?: string;
  centerLabel?: string;
  centerValue?: string;
  trend?: { value: string; direction?: "up" | "down" | "flat"; positive?: boolean };
  slices: DonutSlice[];
  emptyText?: string;
  className?: string;
}

export function DonutChartCard({
  title,
  subtitle,
  centerLabel,
  centerValue,
  trend,
  slices,
  emptyText,
  className,
}: DonutChartCardProps) {
  const { messages } = useWashi();
  const defaultTones: WashiTone[] = ["accent", "neutral", "success", "warning", "danger"];
  const safeSlices = slices.map((s) => ({ ...s, value: Math.max(0, s.value) }));
  const total = safeSlices.reduce((sum, s) => sum + s.value, 0);

  return (
    <div className={cn("w-paper flex flex-col gap-3 rounded-[var(--w-radius-lg)] p-4", className)}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-[13.5px] font-medium text-fg">{title}</div>
          {subtitle && <div className="mt-0.5 text-[12px] text-fg-muted">{subtitle}</div>}
        </div>
        {trend && (
          <TrendChip value={trend.value} direction={trend.direction} positive={trend.positive} />
        )}
      </div>

      {safeSlices.length === 0 || total <= 0 ? (
        <div className="flex h-36 items-center justify-center rounded-[var(--w-radius-lg)] border border-dashed border-separator bg-surface-muted/30 text-[12.5px] text-fg-muted">
          {emptyText ?? messages.emptyData}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div className="relative h-36 w-36 shrink-0">
            <PieChart width={144} height={144}>
              <Pie
                data={safeSlices}
                dataKey="value"
                nameKey="name"
                cx={72}
                cy={72}
                innerRadius={44}
                outerRadius={62}
                paddingAngle={2}
                stroke="none"
                isAnimationActive={false}
              >
                {safeSlices.map((s, idx) => (
                  <Cell
                    key={`${s.name}-${idx}`}
                    fill={sliceCssColor[s.tone ?? defaultTones[idx % defaultTones.length]]}
                  />
                ))}
              </Pie>
              <RechartsTooltip
                contentStyle={{
                  backgroundColor: "var(--w-overlay)",
                  border: "1px solid var(--w-border)",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: "var(--w-fg)",
                }}
                itemStyle={{ color: "var(--w-fg)" }}
              />
            </PieChart>

            {(centerValue || centerLabel) && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                {centerValue && (
                  <span className="w-num text-[17px] font-medium tracking-[-0.02em] text-fg">
                    {centerValue}
                  </span>
                )}
                {centerLabel && <span className="text-[11px] text-fg-muted">{centerLabel}</span>}
              </div>
            )}
          </div>

          <div className="flex w-full flex-1 flex-col gap-2">
            {safeSlices.map((s, idx) => {
              const tone = s.tone ?? defaultTones[idx % defaultTones.length];
              const pct = Math.round((s.value / total) * 100);
              return (
                <div
                  key={`${s.name}-${idx}`}
                  className="flex items-center justify-between gap-2 text-[12.5px]"
                >
                  <span className="inline-flex items-center gap-2 text-fg-secondary">
                    <span className={cn("size-2 rounded-full", slotToneCls[tone])} />
                    <span>{s.name}</span>
                  </span>
                  <span className="w-num font-mono text-[12px] font-medium text-fg">
                    {s.value} <span className="text-fg-muted">({pct}%)</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
