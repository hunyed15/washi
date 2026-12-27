"use client";

import { useId, type ReactNode } from "react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { cn } from "../utils";
import { TrendChip } from "./Chip";

export interface KpiCardProps {
  label: string;
  value: string;
  trend?: { value: string; direction?: "up" | "down" | "flat"; positive?: boolean };
  footnote?: string;
  icon?: ReactNode;
  sparkline?: Array<number | null>;
  tone?: "accent" | "success" | "warning" | "danger";
  compact?: boolean;
  className?: string;
}

const strokeByTone = {
  accent: "var(--w-accent)",
  success: "var(--w-success)",
  warning: "var(--w-warning)",
  danger: "var(--w-danger)",
};

export function KpiCard({
  label,
  value,
  trend,
  footnote,
  icon,
  sparkline,
  tone = "accent",
  compact = false,
  className,
}: KpiCardProps) {
  const reactId = useId();
  const chartData = sparkline?.map((v, i) => ({ i, v }));
  const gradId = `w-kpi-${reactId.replace(/[^a-zA-Z0-9_-]/g, "")}-${tone}`;
  const stroke = strokeByTone[tone];

  return (
    <dl
      className={cn(
        "w-paper flex flex-col justify-between rounded-[14px]",
        compact ? "p-3.5" : "p-4",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <dt className="flex items-center gap-2 text-[12.5px] font-medium text-fg-secondary">
          {icon && (
            <span className="flex size-6 items-center justify-center rounded-[7px] bg-fill text-fg-secondary [&_svg]:size-3.5">
              {icon}
            </span>
          )}
          <span className="truncate">{label}</span>
        </dt>
        {trend && (
          <TrendChip value={trend.value} direction={trend.direction} positive={trend.positive} />
        )}
      </div>

      <div className="mt-2.5 flex items-end justify-between gap-3">
        <div>
          <dd
            className={cn(
              "w-num font-medium tracking-[-0.024em] text-fg",
              compact ? "text-[21px] leading-[26px]" : "text-[26px] leading-[32px]"
            )}
          >
            {value}
          </dd>
          {footnote && <p className="mt-0.5 text-[11.5px] text-fg-muted">{footnote}</p>}
        </div>

        {chartData && chartData.length > 1 && (
          <div className="h-9 w-22 shrink-0" aria-hidden="true">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
                <defs>
                  <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={stroke} stopOpacity={0.2} />
                    <stop offset="100%" stopColor={stroke} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke={stroke}
                  strokeWidth={1.65}
                  fill={`url(#${gradId})`}
                  isAnimationActive={false}
                  connectNulls={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </dl>
  );
}
