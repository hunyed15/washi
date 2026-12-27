"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  CloudArrowUpIn,
  Copy,
  FileText,
  Folder,
  FolderOpen,
  Xmark,
} from "@gravity-ui/icons";
import { cn } from "../utils";
import { Button } from "./Button";
import { Chip, TrendChip } from "./Chip";
import { ProgressBar } from "./Feedback";
import { Segment, type SegmentOption } from "./Segment";

/* ---------- Timeline ---------- */
export interface TimelineItem {
  id: string;
  title: string;
  time: string;
  actor?: string;
  description?: string;
  tone?: "accent" | "success" | "warning" | "danger" | "neutral";
  extra?: ReactNode;
}

export interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

const dotToneCls = {
  accent: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  neutral: "bg-fg-muted",
};

export function Timeline({ items, className }: TimelineProps) {
  return (
    <ol className={cn("relative flex flex-col gap-4", className)}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <li key={item.id} className="relative flex gap-3.5 pl-1">
            <div className="relative flex flex-col items-center">
              <span
                className={cn(
                  "mt-1.5 size-2.5 shrink-0 rounded-full ring-4 ring-surface",
                  dotToneCls[item.tone ?? "neutral"]
                )}
              />
              {!isLast && <span className="mt-1 w-[1px] flex-1 bg-separator" />}
            </div>

            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-center gap-2 text-[13.5px] font-medium text-fg">
                  <span>{item.title}</span>
                  {item.actor && (
                    <span className="rounded-[5px] bg-fill px-1.5 py-0.5 text-[11px] font-normal text-fg-secondary">
                      {item.actor}
                    </span>
                  )}
                </div>
                <span className="w-num font-mono text-[11.5px] text-fg-muted">{item.time}</span>
              </div>
              {item.description && (
                <p className="mt-1 text-[12.5px] leading-[19px] text-fg-secondary">
                  {item.description}
                </p>
              )}
              {item.extra && <div className="mt-2">{item.extra}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- Descriptions (Property Grid) ---------- */
export interface DescriptionItem {
  label: string;
  value: ReactNode;
  copyText?: string;
  span?: 1 | 2 | 3;
}

export interface DescriptionsProps {
  title?: string;
  items: DescriptionItem[];
  columns?: 1 | 2 | 3;
  className?: string;
}

export function Descriptions({
  title,
  items,
  columns = 2,
  className,
}: DescriptionsProps) {
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const colCls =
    columns === 3
      ? "grid-cols-1 sm:grid-cols-3"
      : columns === 1
        ? "grid-cols-1"
        : "grid-cols-1 sm:grid-cols-2";

  return (
    <div className={cn("w-paper overflow-hidden rounded-[14px]", className)}>
      {title && (
        <div className="border-b border-separator px-4 py-2.5 text-[13px] font-medium text-fg">
          {title}
        </div>
      )}
      <dl className={cn("grid divide-y divide-separator sm:divide-y-0", colCls)}>
        {items.map((item, idx) => {
          const isLastRow = idx >= items.length - columns;
          return (
            <div
              key={`${item.label}-${idx}`}
              className={cn(
                "flex flex-col gap-1 border-separator px-4 py-3",
                !isLastRow && "sm:border-b",
                item.span === 2 && "sm:col-span-2",
                item.span === 3 && "sm:col-span-3"
              )}
            >
            <dt className="text-[11.5px] font-medium text-fg-muted">{item.label}</dt>
            <dd className="flex items-center justify-between gap-2 text-[13px] text-fg">
              <span className="min-w-0 truncate">{item.value}</span>
              {item.copyText && (
                <button
                  type="button"
                  aria-label={`复制${item.label}`}
                  onClick={() => {
                    navigator.clipboard?.writeText(item.copyText ?? "").catch(() => {});
                    setCopiedIdx(idx);
                    window.setTimeout(() => setCopiedIdx(null), 1400);
                  }}
                  className="shrink-0 cursor-pointer rounded-[5px] p-1 text-fg-muted hover:bg-fill hover:text-fg"
                >
                  {copiedIdx === idx ? (
                    <Check className="size-3.5 text-success-fg" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </button>
              )}
            </dd>
          </div>
          );
        })}
      </dl>
    </div>
  );
}

/* ---------- TreeView ---------- */
export interface TreeNodeData {
  id: string;
  label: string;
  badge?: string | number;
  icon?: ReactNode;
  children?: TreeNodeData[];
}

export interface TreeViewProps {
  nodes: TreeNodeData[];
  selectedId?: string;
  onSelect?: (id: string, node: TreeNodeData) => void;
  defaultExpandedIds?: string[];
  className?: string;
}

export function TreeView({
  nodes,
  selectedId,
  onSelect,
  defaultExpandedIds = [],
  className,
}: TreeViewProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    for (const id of defaultExpandedIds) map[id] = true;
    return map;
  });

  const toggle = (id: string) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const renderNodes = (list: TreeNodeData[], depth: number) =>
    list.map((node) => {
      const hasChildren = Boolean(node.children?.length);
      const isOpen = Boolean(expanded[node.id]);
      const isSelected = selectedId === node.id;

      return (
        <div
          key={node.id}
          role="treeitem"
          aria-selected={isSelected}
          aria-expanded={hasChildren ? isOpen : undefined}
        >
          <button
            type="button"
            onClick={() => {
              if (hasChildren) toggle(node.id);
              onSelect?.(node.id, node);
            }}
            onKeyDown={(e) => {
              if (hasChildren && e.key === "ArrowRight" && !isOpen) {
                e.preventDefault();
                toggle(node.id);
              } else if (hasChildren && e.key === "ArrowLeft" && isOpen) {
                e.preventDefault();
                toggle(node.id);
              }
            }}
            style={{ paddingLeft: `${depth * 14 + 8}px` }}
            className={cn(
              "flex h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] pr-2.5 text-left text-[13px] transition-colors",
              isSelected
                ? "bg-accent-soft font-medium text-accent-soft-fg"
                : "text-fg-secondary hover:bg-fill hover:text-fg"
            )}
          >
            <span className="flex min-w-0 items-center gap-1.5">
              {hasChildren ? (
                isOpen ? (
                  <ChevronDown className="size-3.5 shrink-0 text-fg-muted" />
                ) : (
                  <ChevronRight className="size-3.5 shrink-0 text-fg-muted" />
                )
              ) : (
                <span className="w-3.5 shrink-0" />
              )}
              <span className="shrink-0 text-fg-muted [&_svg]:size-3.5">
                {node.icon ?? (hasChildren ? isOpen ? <FolderOpen /> : <Folder /> : <FileText />)}
              </span>
              <span className="truncate">{node.label}</span>
            </span>

            {node.badge !== undefined && (
              <span className="w-num rounded-[5px] bg-fill px-1.5 py-0.5 text-[10.5px] font-medium text-fg-muted">
                {node.badge}
              </span>
            )}
          </button>

          {hasChildren && isOpen && node.children && (
            <div role="group" className="flex flex-col gap-0.5">
              {renderNodes(node.children, depth + 1)}
            </div>
          )}
        </div>
      );
    });

  return (
    <div role="tree" className={cn("flex flex-col gap-0.5", className)}>
      {renderNodes(nodes, 0)}
    </div>
  );
}

/* ---------- FileDropzone ---------- */
export interface UploadFileItem {
  id: string;
  name: string;
  size: string;
  progress: number;
  status: "uploading" | "done" | "error";
}

export interface FileDropzoneProps {
  title?: string;
  hint?: string;
  accept?: string;
  files: UploadFileItem[];
  onFilesAdd?: (files: FileList) => void;
  onRemove?: (id: string) => void;
  className?: string;
}

export function FileDropzone({
  title = "拖拽文件到此处，或点击上传",
  hint = "支持 PDF、Markdown、PNG、CSV，单文件最大 50 MB",
  accept,
  files,
  onFilesAdd,
  onRemove,
  className,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files.length && onFilesAdd) onFilesAdd(e.dataTransfer.files);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[14px] border border-dashed px-5 py-7 text-center transition-colors",
          dragging
            ? "border-accent bg-accent-soft/60"
            : "border-border-strong bg-surface hover:bg-surface-muted/45"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={accept}
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length && onFilesAdd) {
              onFilesAdd(e.target.files);
              e.target.value = "";
            }
          }}
        />
        <span className="flex size-10 items-center justify-center rounded-[10px] bg-fill text-accent">
          <CloudArrowUpIn className="size-5" />
        </span>
        <div className="text-[13.5px] font-medium text-fg">{title}</div>
        <div className="text-[12px] text-fg-muted">{hint}</div>
      </div>

      {files.length > 0 && (
        <div className="w-paper divide-y divide-separator rounded-[12px]">
          {files.map((f) => (
            <div key={f.id} className="flex items-center gap-3 px-3.5 py-2.5">
              <FileText className="size-4 shrink-0 text-fg-muted" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 text-[12.5px]">
                  <span className="truncate font-medium text-fg">{f.name}</span>
                  <span className="w-num shrink-0 font-mono text-[11px] text-fg-muted">{f.size}</span>
                </div>
                {f.status === "uploading" ? (
                  <ProgressBar value={f.progress} size="sm" showValue={false} className="mt-1.5" />
                ) : (
                  <div className="mt-0.5 text-[11px] text-fg-muted">
                    {f.status === "done" ? "上传校验完成" : "上传失败"}
                  </div>
                )}
              </div>
              <Chip
                tone={f.status === "done" ? "success" : f.status === "error" ? "danger" : "accent"}
                size="xs"
              >
                {f.status === "done" ? "完成" : f.status === "error" ? "失败" : `${f.progress}%`}
              </Chip>
              {onRemove && (
                <Button variant="ghost" size="xs" iconOnly aria-label={`移除 ${f.name}`} onPress={() => onRemove(f.id)}>
                  <Xmark className="size-3.5" />
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Stepper ---------- */
export interface StepItem {
  id: string;
  title: string;
  description?: string;
}

export interface StepperProps {
  steps: StepItem[];
  activeIndex: number;
  onStepClick?: (index: number) => void;
  className?: string;
}

export function Stepper({ steps, activeIndex, onStepClick, className }: StepperProps) {
  const cols = Math.min(4, Math.max(1, steps.length));
  const colCls =
    cols === 1
      ? "sm:grid-cols-1"
      : cols === 2
        ? "sm:grid-cols-2"
        : cols === 4
          ? "sm:grid-cols-4"
          : "sm:grid-cols-3";
  return (
    <ol className={cn("grid grid-cols-1 gap-3", colCls, className)}>
      {steps.map((step, idx) => {
        const done = idx < activeIndex;
        const active = idx === activeIndex;
        return (
          <li key={step.id}>
            <button
              type="button"
              disabled={!onStepClick}
              onClick={() => onStepClick?.(idx)}
              className={cn(
                "w-paper flex w-full items-start gap-3 rounded-[12px] p-3.5 text-left transition-shadow",
                onStepClick && "cursor-pointer hover:shadow-raised",
                active && "shadow-[0_0_0_1.5px_var(--w-accent)]"
              )}
            >
              <span
                className={cn(
                  "w-num flex size-6 shrink-0 items-center justify-center rounded-[7px] text-[12px] font-medium",
                  done
                    ? "bg-success-soft text-success-fg"
                    : active
                      ? "bg-accent text-accent-fg"
                      : "bg-fill text-fg-muted"
                )}
              >
                {done ? <Check className="size-3.5" /> : idx + 1}
              </span>
              <div className="min-w-0">
                <div className={cn("text-[13px] font-medium", active || done ? "text-fg" : "text-fg-secondary")}>
                  {step.title}
                </div>
                {step.description && (
                  <div className="mt-0.5 text-[11.5px] text-fg-muted">{step.description}</div>
                )}
              </div>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- ChartCard ---------- */
export interface ChartCardProps<T extends string = string> {
  title: string;
  subtitle?: string;
  metric?: string;
  trend?: { value: string; direction?: "up" | "down" | "flat"; positive?: boolean };
  periods?: Array<SegmentOption<T>>;
  periodValue?: T;
  onPeriodChange?: (v: T) => void;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function ChartCard<T extends string = string>({
  title,
  subtitle,
  metric,
  trend,
  periods,
  periodValue,
  onPeriodChange,
  children,
  footer,
  className,
}: ChartCardProps<T>) {
  return (
    <div className={cn("w-paper flex flex-col gap-3 rounded-[14px] p-4", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[13.5px] font-medium text-fg">{title}</div>
          {subtitle && <div className="mt-0.5 text-[12px] text-fg-muted">{subtitle}</div>}
          {metric && (
            <div className="mt-2 flex items-center gap-2">
              <span className="w-num text-[24px] leading-none font-medium tracking-[-0.024em] text-fg">
                {metric}
              </span>
              {trend && (
                <TrendChip
                  value={trend.value}
                  direction={trend.direction}
                  positive={trend.positive}
                />
              )}
            </div>
          )}
        </div>

        {periods && periodValue && onPeriodChange && (
          <Segment size="xs" value={periodValue} onChange={onPeriodChange} options={periods} />
        )}
      </div>

      <div className="w-full">{children}</div>

      {footer && (
        <div className="border-t border-separator pt-2.5 text-[12px] text-fg-muted">{footer}</div>
      )}
    </div>
  );
}
