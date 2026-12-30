"use client";

import { useId, type ReactNode } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "../utils";
import { ChartCard } from "./EnterpriseWidgets";
import type { SegmentOption } from "./Segment";
import { useWashi } from "./WashiProvider";

const CHART_PALETTE = [
  "var(--w-chart-1)",
  "var(--w-chart-2)",
  "var(--w-chart-3)",
  "var(--w-chart-4)",
  "var(--w-chart-5)",
  "var(--w-chart-6)",
];

const TOOLTIP_STYLE = {
  backgroundColor: "var(--w-overlay)",
  border: "1px solid var(--w-border)",
  borderRadius: "8px",
  fontSize: "12px",
  color: "var(--w-fg)",
  boxShadow: "var(--w-shadow-raised)",
};

export interface ChartSeriesSpec {
  key: string;
  label: string;
  colorIndex?: number;
}

export interface BaseChartCardProps<TPeriod extends string = string> {
  title: string;
  subtitle?: string;
  metric?: string;
  trend?: { value: string; direction?: "up" | "down" | "flat"; positive?: boolean };
  periods?: Array<SegmentOption<TPeriod>>;
  periodValue?: TPeriod;
  onPeriodChange?: (v: TPeriod) => void;
  data: Array<Record<string, string | number>>;
  indexKey: string;
  series: ChartSeriesSpec[];
  height?: number;
  /** Optional custom formatter for Y-axis ticks & tooltip values */
  valueFormatter?: (value: number) => string;
  /** Empty state message shown when data array is empty */
  emptyText?: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  footer?: ReactNode;
  className?: string;
}

function ChartEmpty({ height, text }: { height: number; text: string }) {
  return (
    <div
      style={{ height }}
      className="flex w-full items-center justify-center rounded-[10px] border border-dashed border-separator text-[12.5px] text-fg-muted"
    >
      {text}
    </div>
  );
}

function SeriesLegend({ series }: { series: ChartSeriesSpec[] }) {
  return (
    <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-fg-secondary">
      {series.map((s, idx) => (
        <span key={s.key} className="inline-flex items-center gap-1.5">
          <span
            className="size-2 rounded-full"
            style={{ backgroundColor: CHART_PALETTE[(s.colorIndex ?? idx) % CHART_PALETTE.length] }}
          />
          <span>{s.label}</span>
        </span>
      ))}
    </div>
  );
}

/* ---------- AreaChartCard ---------- */
export interface AreaChartCardProps<TPeriod extends string = string>
  extends BaseChartCardProps<TPeriod> {
  stacked?: boolean;
}

export function AreaChartCard<TPeriod extends string = string>({
  data,
  indexKey,
  series,
  height = 200,
  valueFormatter,
  emptyText,
  stacked = false,
  ...cardProps
}: AreaChartCardProps<TPeriod>) {
  const { messages } = useWashi();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  return (
    <ChartCard {...cardProps}>
      <SeriesLegend series={series} />
      {data.length === 0 ? (
        <ChartEmpty height={height} text={emptyText ?? messages.emptyData} />
      ) : (
      <div style={{ height }} className="w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 6, right: 8, left: 4, bottom: 0 }}>
            <defs>
              {series.map((s, idx) => {
                const col = CHART_PALETTE[(s.colorIndex ?? idx) % CHART_PALETTE.length];
                return (
                  <linearGradient key={s.key} id={`w-area-${uid}-${idx}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={col} stopOpacity={0.22} />
                    <stop offset="100%" stopColor={col} stopOpacity={0} />
                  </linearGradient>
                );
              })}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--w-separator)" vertical={false} />
            <XAxis dataKey={indexKey} tick={{ fontSize: 11, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
            <YAxis
              width={46}
              tickFormatter={valueFormatter}
              tick={{ fontSize: 11, fill: "var(--w-fg-muted)" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={valueFormatter ? (v) => valueFormatter(Number(v)) : undefined}
            />
            {series.map((s, idx) => {
              const col = CHART_PALETTE[(s.colorIndex ?? idx) % CHART_PALETTE.length];
              return (
                <Area
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.label}
                  stackId={stacked ? "stack" : undefined}
                  stroke={col}
                  strokeWidth={1.75}
                  fill={`url(#w-area-${uid}-${idx})`}
                  isAnimationActive={false}
                />
              );
            })}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      )}
    </ChartCard>
  );
}

/* ---------- BarChartCard ---------- */
export interface BarChartCardProps<TPeriod extends string = string>
  extends BaseChartCardProps<TPeriod> {
  stacked?: boolean;
}

export function BarChartCard<TPeriod extends string = string>({
  data,
  indexKey,
  series,
  height = 200,
  valueFormatter,
  emptyText,
  stacked = false,
  ...cardProps
}: BarChartCardProps<TPeriod>) {
  const { messages } = useWashi();
  return (
    <ChartCard {...cardProps}>
      <SeriesLegend series={series} />
      {data.length === 0 ? (
        <ChartEmpty height={height} text={emptyText ?? messages.emptyData} />
      ) : (
      <div style={{ height }} className="w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 6, right: 8, left: 4, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--w-separator)" vertical={false} />
            <XAxis dataKey={indexKey} tick={{ fontSize: 11, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
            <YAxis
              width={46}
              tickFormatter={valueFormatter}
              tick={{ fontSize: 11, fill: "var(--w-fg-muted)" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={valueFormatter ? (v) => valueFormatter(Number(v)) : undefined}
            />
            {series.map((s, idx) => {
              const col = CHART_PALETTE[(s.colorIndex ?? idx) % CHART_PALETTE.length];
              return (
                <Bar
                  key={s.key}
                  dataKey={s.key}
                  name={s.label}
                  stackId={stacked ? "stack" : undefined}
                  fill={col}
                  radius={stacked ? [0, 0, 0, 0] : [8, 8, 8, 8]}
                  background={stacked ? undefined : { fill: "var(--w-surface-hover)", radius: 8 }}
                  maxBarSize={24}
                  isAnimationActive={false}
                />
              );
            })}
          </BarChart>
        </ResponsiveContainer>
      </div>
      )}
    </ChartCard>
  );
}

/* ---------- LineChartCard ---------- */
export type LineChartCardProps<TPeriod extends string = string> = BaseChartCardProps<TPeriod>;

export function LineChartCard<TPeriod extends string = string>({
  data,
  indexKey,
  series,
  height = 200,
  valueFormatter,
  emptyText,
  ...cardProps
}: LineChartCardProps<TPeriod>) {
  const { messages } = useWashi();
  return (
    <ChartCard {...cardProps}>
      <SeriesLegend series={series} />
      {data.length === 0 ? (
        <ChartEmpty height={height} text={emptyText ?? messages.emptyData} />
      ) : (
      <div style={{ height }} className="w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 6, right: 8, left: 4, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--w-separator)" vertical={false} />
            <XAxis dataKey={indexKey} tick={{ fontSize: 11, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
            <YAxis
              width={46}
              tickFormatter={valueFormatter}
              tick={{ fontSize: 11, fill: "var(--w-fg-muted)" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={valueFormatter ? (v) => valueFormatter(Number(v)) : undefined}
            />
            {series.map((s, idx) => {
              const col = CHART_PALETTE[(s.colorIndex ?? idx) % CHART_PALETTE.length];
              return (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.label}
                  stroke={col}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                  isAnimationActive={false}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>
      )}
    </ChartCard>
  );
}

/* ---------- ComboChartCard (Bar + Line Dual Comparison) ---------- */
export interface ComboChartCardProps<TPeriod extends string = string>
  extends Omit<BaseChartCardProps<TPeriod>, "series"> {
  barSeries: ChartSeriesSpec;
  lineSeries: ChartSeriesSpec;
}

export function ComboChartCard<TPeriod extends string = string>({
  data,
  indexKey,
  barSeries,
  lineSeries,
  height = 200,
  valueFormatter,
  emptyText,
  ...cardProps
}: ComboChartCardProps<TPeriod>) {
  const { messages } = useWashi();
  const barCol = CHART_PALETTE[(barSeries.colorIndex ?? 0) % CHART_PALETTE.length];
  const lineCol = CHART_PALETTE[(lineSeries.colorIndex ?? 1) % CHART_PALETTE.length];

  return (
    <ChartCard {...cardProps}>
      <SeriesLegend
        series={[
          { ...barSeries, colorIndex: barSeries.colorIndex ?? 0 },
          { ...lineSeries, colorIndex: lineSeries.colorIndex ?? 1 },
        ]}
      />
      {data.length === 0 ? (
        <ChartEmpty height={height} text={emptyText ?? messages.emptyData} />
      ) : (
      <div style={{ height }} className="w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 6, right: 8, left: 4, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--w-separator)" vertical={false} />
            <XAxis dataKey={indexKey} tick={{ fontSize: 11, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
            <YAxis
              width={46}
              tickFormatter={valueFormatter}
              tick={{ fontSize: 11, fill: "var(--w-fg-muted)" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={valueFormatter ? (v) => valueFormatter(Number(v)) : undefined}
            />
            <Bar
              dataKey={barSeries.key}
              name={barSeries.label}
              fill={barCol}
              radius={[8, 8, 8, 8]}
              background={{ fill: "var(--w-surface-hover)", radius: 8 }}
              maxBarSize={24}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey={lineSeries.key}
              name={lineSeries.label}
              stroke={lineCol}
              strokeWidth={2.2}
              dot={{ r: 3.5, strokeWidth: 2, fill: "var(--w-surface)" }}
              isAnimationActive={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      )}
    </ChartCard>
  );
}

/* ---------- BarList (Tremor Ranked Horizontal Bar List) ---------- */
export interface BarListItem {
  key?: string;
  name: string;
  value: number;
  formattedValue?: string;
  href?: string;
  icon?: ReactNode;
}

export interface BarListProps {
  title?: string;
  subtitle?: string;
  items: BarListItem[];
  sortOrder?: "descending" | "ascending" | "none";
  onValueClick?: (item: BarListItem) => void;
  className?: string;
}

export function BarList({
  title,
  subtitle,
  items,
  sortOrder = "descending",
  onValueClick,
  className,
}: BarListProps) {
  const sorted =
    sortOrder === "none"
      ? items
      : [...items].sort((a, b) =>
          sortOrder === "ascending" ? a.value - b.value : b.value - a.value
        );

  const maxVal = Math.max(1, ...sorted.map((it) => it.value));

  return (
    <div className={cn("w-paper flex flex-col gap-3 rounded-[14px] p-4", className)}>
      {(title || subtitle) && (
        <div>
          {title && <div className="text-[13.5px] font-medium text-fg">{title}</div>}
          {subtitle && <div className="mt-0.5 text-[12px] text-fg-muted">{subtitle}</div>}
        </div>
      )}

      <div className="flex flex-col gap-2">
        {sorted.map((item, idx) => {
          const pct = Math.max(4, Math.round((item.value / maxVal) * 100));
          const labelNode = (
            <span className="relative z-10 inline-flex items-center gap-2 truncate text-[12.5px] font-medium text-fg">
              {item.icon && <span className="shrink-0 text-fg-muted [&_svg]:size-3.5">{item.icon}</span>}
              <span className="truncate">{item.name}</span>
            </span>
          );

          return (
            <div key={item.key ?? `${item.name}-${idx}`} className="flex items-center gap-3">
              <div className="relative flex h-8 min-w-0 flex-1 items-center overflow-hidden rounded-[7px] bg-fill/55 px-2.5">
                <div
                  style={{ width: `${pct}%` }}
                  className="pointer-events-none absolute inset-y-0 left-0 rounded-[7px] bg-accent-soft transition-[width] duration-[var(--w-dur-base)]"
                />
                {item.href ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative z-10 flex min-w-0 flex-1 items-center hover:underline"
                  >
                    {labelNode}
                  </a>
                ) : onValueClick ? (
                  <button
                    type="button"
                    onClick={() => onValueClick(item)}
                    className="relative z-10 flex min-w-0 flex-1 cursor-pointer items-center text-left"
                  >
                    {labelNode}
                  </button>
                ) : (
                  labelNode
                )}
              </div>

              <span className="w-num shrink-0 font-mono text-[12.5px] font-medium text-fg-secondary">
                {item.formattedValue ?? item.value.toLocaleString()}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
