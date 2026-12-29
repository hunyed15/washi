"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, MagnifierPlus, QrCode, Terminal, Xmark } from "@gravity-ui/icons";
import { generateQrMatrix, type WashiTone } from "@washi/core";
import { Cell, Pie, PieChart, Tooltip as RechartsTooltip } from "recharts";
import { cn } from "../utils";
import { Chip, TrendChip } from "./Chip";
import { useWashi } from "./WashiProvider";

/* ---------- Tracker (Tremor Uptime / Health Slots) ---------- */
export interface TrackerSlot {
  key: string;
  tone: WashiTone;
  tooltip?: string;
}

export interface TrackerProps {
  title?: string;
  uptimeLabel?: string;
  data: TrackerSlot[];
  className?: string;
}

const slotToneCls: Record<WashiTone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  accent: "bg-accent",
  neutral: "bg-fill-hover",
};

export function Tracker({ title = "服务可用性", uptimeLabel, data, className }: TrackerProps) {
  const [hovered, setHovered] = useState<TrackerSlot | null>(null);

  return (
    <div className={cn("w-paper flex flex-col gap-2.5 rounded-[12px] p-3.5", className)}>
      <div className="flex items-center justify-between gap-2 text-[12.5px]">
        <span className="font-medium text-fg">{title}</span>
        <span className="w-num font-mono text-[12px] text-fg-secondary">
          {hovered?.tooltip ?? uptimeLabel ?? `${data.length} 个周期`}
        </span>
      </div>

      <div className="flex h-7 items-stretch gap-1">
        {data.map((slot) => (
          <button
            key={slot.key}
            type="button"
            aria-label={slot.tooltip ?? slot.key}
            onMouseEnter={() => setHovered(slot)}
            onFocus={() => setHovered(slot)}
            onMouseLeave={() => setHovered(null)}
            className={cn(
              "flex-1 cursor-pointer rounded-[3px] transition-opacity hover:opacity-80",
              slotToneCls[slot.tone]
            )}
          />
        ))}
      </div>
    </div>
  );
}

/* ---------- CategoryBar (Tremor Multi-segment Ratio Bar) ---------- */
export interface CategorySegment {
  label: string;
  value: number;
  tone?: WashiTone;
}

export interface CategoryBarProps {
  title?: string;
  segments: CategorySegment[];
  markerPercent?: number;
  className?: string;
}

export function CategoryBar({ title, segments, markerPercent, className }: CategoryBarProps) {
  const total = Math.max(
    1,
    segments.reduce((acc, s) => acc + Math.max(0, s.value), 0)
  );
  const tones: WashiTone[] = ["accent", "success", "warning", "danger", "neutral"];

  return (
    <div className={cn("w-paper flex flex-col gap-2.5 rounded-[12px] p-3.5", className)}>
      {title && <div className="text-[12.5px] font-medium text-fg">{title}</div>}

      <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-fill">
        <div className="flex h-full w-full gap-0.5">
          {segments.map((seg, idx) => {
            const pct = (Math.max(0, seg.value) / total) * 100;
            const tone = seg.tone ?? tones[idx % tones.length];
            return (
              <div
                key={seg.label}
                style={{ width: `${pct}%` }}
                className={cn("h-full first:rounded-l-full last:rounded-r-full", slotToneCls[tone])}
                title={`${seg.label}: ${seg.value}`}
              />
            );
          })}
        </div>

        {markerPercent !== undefined && (
          <span
            aria-label={`阈值 ${markerPercent}%`}
            style={{ left: `${Math.min(99, Math.max(1, markerPercent))}%` }}
            className="absolute top-0 bottom-0 w-0.5 bg-fg"
          />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-fg-secondary">
        {segments.map((seg, idx) => {
          const tone = seg.tone ?? tones[idx % tones.length];
          const pct = Math.round((Math.max(0, seg.value) / total) * 100);
          return (
            <span key={seg.label} className="inline-flex items-center gap-1.5">
              <span className={cn("size-2 rounded-full", slotToneCls[tone])} />
              <span>{seg.label}</span>
              <span className="w-num font-mono text-fg-muted">{pct}%</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- DonutChartCard (Tremor / HeroUI Chart Card) ---------- */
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
  className?: string;
}

const sliceCssColor: Record<WashiTone, string> = {
  accent: "var(--w-accent)",
  success: "var(--w-success)",
  warning: "var(--w-warning)",
  danger: "var(--w-danger)",
  neutral: "var(--w-fg-muted)",
};

export function DonutChartCard({
  title,
  subtitle,
  centerLabel,
  centerValue,
  trend,
  slices,
  className,
}: DonutChartCardProps) {
  const defaultTones: WashiTone[] = ["accent", "neutral", "success", "warning", "danger"];
  const total = Math.max(
    1,
    slices.reduce((sum, s) => sum + s.value, 0)
  );

  return (
    <div className={cn("w-paper flex flex-col gap-3 rounded-[14px] p-4", className)}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-[13.5px] font-medium text-fg">{title}</div>
          {subtitle && <div className="mt-0.5 text-[12px] text-fg-muted">{subtitle}</div>}
        </div>
        {trend && (
          <TrendChip value={trend.value} direction={trend.direction} positive={trend.positive} />
        )}
      </div>

      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <div className="relative h-36 w-36 shrink-0">
          <PieChart width={144} height={144}>
            <Pie
              data={slices}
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
              {slices.map((s, idx) => (
                <Cell
                  key={s.name}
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
          {slices.map((s, idx) => {
            const tone = s.tone ?? defaultTones[idx % defaultTones.length];
            const pct = Math.round((s.value / total) * 100);
            return (
              <div key={s.name} className="flex items-center justify-between gap-2 text-[12.5px]">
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
    </div>
  );
}

/* ---------- PackageManagerCode (Kibo UI / shadcn CLI style) ---------- */
export interface PackageManagerCommand {
  manager: "pnpm" | "npm" | "bun" | "yarn";
  command: string;
}

export interface PackageManagerCodeProps {
  commands: PackageManagerCommand[];
  title?: string;
  className?: string;
}

export function PackageManagerCode({
  commands,
  title = "安装命令",
  className,
}: PackageManagerCodeProps) {
  const { messages } = useWashi();
  const [active, setActive] = useState(commands[0]?.manager ?? "pnpm");
  const [copied, setCopied] = useState(false);

  const current = commands.find((c) => c.manager === active) ?? commands[0];

  const handleCopy = () => {
    if (!current) return;
    navigator.clipboard?.writeText(current.command).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className={cn("w-paper overflow-hidden rounded-[12px]", className)}>
      <div className="flex items-center justify-between border-b border-separator bg-surface-muted/50 px-3 py-1.5">
        <div className="flex items-center gap-2">
          <Terminal className="size-3.5 text-fg-muted" />
          <span className="text-[11.5px] font-medium text-fg-secondary">{title}</span>
          <div className="ml-1 flex items-center gap-1">
            {commands.map((c) => (
              <button
                key={c.manager}
                type="button"
                onClick={() => setActive(c.manager)}
                className={cn(
                  "cursor-pointer rounded-[5px] px-2 py-0.5 font-mono text-[11px] transition-colors",
                  c.manager === active
                    ? "bg-surface font-medium text-fg shadow-field"
                    : "text-fg-muted hover:text-fg"
                )}
              >
                {c.manager}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={messages.copy}
          className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] px-2 py-1 text-[11px] font-medium text-fg-secondary hover:bg-fill hover:text-fg"
        >
          {copied ? <Check className="size-3.5 text-success-fg" /> : <Copy className="size-3.5" />}
          <span>{copied ? messages.copied : messages.copy}</span>
        </button>
      </div>

      <div className="overflow-x-auto bg-surface px-3.5 py-2.5 font-mono text-[12.5px] text-fg">
        <span className="mr-2 text-fg-muted select-none">$</span>
        {current?.command}
      </div>
    </div>
  );
}

/* ---------- QRCodeCard (Real Scannable ISO-18004 SVG QR via @washi/core + uqr) ---------- */
export interface QRCodeCardProps {
  value: string;
  title?: string;
  subtitle?: string;
  ecc?: "L" | "M" | "Q" | "H";
  sizePx?: number;
  className?: string;
}

export function QRCodeCard({
  value,
  title = "扫码打开预览",
  subtitle,
  ecc = "M",
  sizePx = 132,
  className,
}: QRCodeCardProps) {
  const matrix = useMemo(() => generateQrMatrix(value, ecc), [value, ecc]);
  const n = matrix.length;
  const quietZone = 2;
  const vb = n + quietZone * 2;

  return (
    <div className={cn("w-paper inline-flex items-center gap-3.5 rounded-[12px] p-3.5", className)}>
      <div className="shrink-0 rounded-[8px] border border-separator bg-surface p-2">
        <svg
          width={sizePx}
          height={sizePx}
          viewBox={`0 0 ${vb} ${vb}`}
          shapeRendering="crispEdges"
          role="img"
          aria-label={`${title} 二维码`}
          className="block text-fg"
        >
          {matrix.map((row, r) =>
            row.map((on, c) =>
              on ? (
                <rect
                  key={`${r}-${c}`}
                  x={c + quietZone}
                  y={r + quietZone}
                  width={1}
                  height={1}
                  fill="currentColor"
                />
              ) : null
            )
          )}
        </svg>
      </div>

      <div className="min-w-0">
        <div className="flex items-center gap-1.5 text-[13px] font-medium text-fg">
          <QrCode className="size-3.5 text-accent" />
          <span>{title}</span>
        </div>
        {subtitle && <div className="mt-0.5 text-[12px] text-fg-secondary">{subtitle}</div>}
        <div className="mt-2 max-w-[200px] truncate rounded-[6px] bg-fill px-2 py-1 font-mono text-[11px] text-fg-muted">
          {value}
        </div>
      </div>
    </div>
  );
}

/* ---------- ImageZoom (Portal + Escape + Scroll Lock Lightbox) ---------- */
export interface ImageZoomProps {
  src?: string;
  alt: string;
  caption?: string;
  fallback?: ReactNode;
  className?: string;
}

export function ImageZoom({ src, alt, caption, fallback, className }: ImageZoomProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "w-paper group relative block w-full cursor-zoom-in overflow-hidden rounded-[12px] text-left",
          className
        )}
      >
        {src ? (
          <img
            src={src}
            alt={alt}
            className="h-44 w-full object-cover transition-opacity duration-[var(--w-dur-fast)] group-hover:opacity-92"
          />
        ) : (
          <div className="flex h-44 w-full items-center justify-center bg-surface-muted p-4">
            {fallback}
          </div>
        )}
        <span className="w-overlay absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-[7px] px-2 py-1 text-[11px] font-medium text-fg opacity-90">
          <MagnifierPlus className="size-3.5" />
          放大查看
        </span>
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={caption ?? alt}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <button
              type="button"
              aria-label="关闭放大图"
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-[var(--w-scrim)] backdrop-blur-[3px]"
            />
            <div className="w-overlay relative z-10 max-w-2xl overflow-hidden rounded-[16px] p-3">
              <div className="mb-2 flex items-center justify-between gap-3 px-1">
                <span className="text-[13px] font-medium text-fg">{caption ?? alt}</span>
                <button
                  type="button"
                  aria-label="关闭"
                  onClick={() => setOpen(false)}
                  className="cursor-pointer rounded-[6px] p-1 text-fg-muted hover:bg-fill hover:text-fg"
                >
                  <Xmark className="size-4" />
                </button>
              </div>
              {src ? (
                <img
                  src={src}
                  alt={alt}
                  className="max-h-[75vh] w-full rounded-[10px] object-contain"
                />
              ) : (
                <div className="flex min-h-64 min-w-[360px] items-center justify-center rounded-[10px] bg-surface-muted p-6">
                  {fallback}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

/* ---------- NumberTicker (Smooth Delta Transition + Reduced-Motion + Locale) ---------- */
export interface NumberTickerProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  durationMs?: number;
  locale?: string;
  className?: string;
}

export function NumberTicker({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  durationMs = 550,
  locale,
  className,
}: NumberTickerProps) {
  const washi = useWashi();
  const [display, setDisplay] = useState(value);
  const prevValueRef = useRef(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || durationMs <= 0) {
      setDisplay(value);
      prevValueRef.current = value;
      return;
    }

    const from = prevValueRef.current;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const cur = from + (value - from) * eased;
      setDisplay(cur);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        prevValueRef.current = value;
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, durationMs]);

  const formatted = display.toLocaleString(locale ?? washi.locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span className={cn("w-num font-mono tabular-nums", className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

/* ---------- Marquee (Real Seamless CSS Loop + Pause on Hover + Reverse) ---------- */
export interface MarqueeProps {
  items: string[];
  pauseOnHover?: boolean;
  reverse?: boolean;
  durationSec?: number;
  className?: string;
}

export function Marquee({
  items,
  pauseOnHover = true,
  reverse = false,
  durationSec = 20,
  className,
}: MarqueeProps) {
  const renderItems = (dupPrefix: string) =>
    items.map((item, idx) => (
      <span
        key={`${dupPrefix}-${idx}`}
        className="shrink-0 rounded-[6px] border border-separator bg-surface-muted/50 px-2.5 py-1 text-[12px] font-medium text-fg-secondary"
      >
        {item}
      </span>
    ));

  return (
    <div
      className={cn("w-marquee-wrap w-paper overflow-hidden rounded-[10px] py-2.5", className)}
      style={{ ["--w-marquee-dur" as string]: `${durationSec}s` }}
    >
      <div
        className="w-marquee-track gap-2"
        data-pause-on-hover={pauseOnHover ? "true" : "false"}
        data-reverse={reverse ? "true" : "false"}
      >
        <div className="flex shrink-0 items-center gap-2 pr-2">{renderItems("a")}</div>
        <div aria-hidden="true" className="flex shrink-0 items-center gap-2 pr-2">
          {renderItems("b")}
        </div>
      </div>
    </div>
  );
}

/* ---------- AnnouncementBar (Kibo UI top pill banner) ---------- */
export interface AnnouncementBarProps {
  tag?: string;
  text: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function AnnouncementBar({
  tag = "NEW",
  text,
  actionLabel,
  onAction,
  className,
}: AnnouncementBarProps) {
  return (
    <div
      className={cn(
        "w-paper inline-flex flex-wrap items-center gap-2 rounded-full px-3 py-1.5 text-[12px]",
        className
      )}
    >
      <Chip size="xs" tone="accent">
        {tag}
      </Chip>
      <span className="text-fg-secondary">{text}</span>
      {actionLabel && (
        <button
          type="button"
          onClick={onAction}
          className="cursor-pointer font-medium text-accent-soft-fg hover:underline"
        >
          {actionLabel} →
        </button>
      )}
    </div>
  );
}
