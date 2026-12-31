"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowRotateLeft,
  Check,
  ChevronRight,
  CircleExclamation,
  CloudArrowUpIn,
  Copy,
  FileText,
  Folder,
  FolderOpen,
  Lock,
  Minus,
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
                    <span className="rounded-[var(--w-radius-sm)] bg-fill px-1.5 py-0.5 text-[11px] font-normal text-fg-secondary">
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
    <div className={cn("w-paper overflow-hidden rounded-[var(--w-radius-lg)]", className)}>
      {title && (
        <div className="border-b border-separator px-4 py-2.5 text-[13px] font-medium text-fg">
          {title}
        </div>
      )}
      <dl className={cn("grid divide-y divide-separator sm:divide-y-0", colCls)}>
        {(() => {
          // Account for item.span so bottom borders stay accurate on multi-span rows
          let colCursor = 0;
          const rowsMeta = items.map((item) => {
            const span = Math.min(columns, Math.max(1, item.span ?? 1));
            if (colCursor + span > columns) colCursor = 0;
            const rowStart = colCursor === 0;
            colCursor += span;
            if (colCursor >= columns) colCursor = 0;
            return { rowStart };
          });
          let currentRow = -1;
          const rowIndexByItem = rowsMeta.map((m) => {
            if (m.rowStart) currentRow += 1;
            return currentRow;
          });
          const lastRowIndex = Math.max(0, currentRow);

          return items.map((item, idx) => {
            const isLastRow = rowIndexByItem[idx] === lastRowIndex;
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
                      className="shrink-0 cursor-pointer rounded-[var(--w-radius-sm)] p-1 text-fg-muted hover:bg-fill hover:text-fg"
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
          });
        })()}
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
  /** Disable selection/checkbox interaction on this node */
  disabled?: boolean;
  /** Show lock indicator (e.g., protected system category or built-in RBAC node) */
  locked?: boolean;
  children?: TreeNodeData[];
}

export interface TreeViewProps {
  nodes: TreeNodeData[];
  selectedId?: string;
  onSelect?: (id: string, node: TreeNodeData) => void;
  defaultExpandedIds?: string[];
  /** Enable tri-state cascading checkboxes (checked / indeterminate / unchecked) */
  checkable?: boolean;
  /** Controlled checked node IDs (leaf or branch IDs) */
  checkedIds?: string[];
  /** Fired with fully checked node IDs and indeterminate ancestor IDs */
  onCheckedChange?: (checkedIds: string[], halfCheckedIds: string[]) => void;
  /** Enable drag-and-drop node reparenting with automatic cycle protection */
  draggable?: boolean;
  onDropNode?: (dragId: string, targetId: string) => void;
  /** Optional hover/focus action slot rendered at the trailing edge of each row */
  renderActions?: (node: TreeNodeData) => ReactNode;
  /** Show skeleton rows while tree data is loading */
  loading?: boolean;
  /** Inline error message with optional retry action */
  error?: string | null;
  onRetry?: () => void;
  emptyText?: string;
  className?: string;
}

type CheckState = "unchecked" | "checked" | "indeterminate";

function collectEnabledLeaves(node: TreeNodeData, out: string[] = []): string[] {
  if (node.disabled) return out;
  if (!node.children?.length) {
    out.push(node.id);
    return out;
  }
  for (const child of node.children) collectEnabledLeaves(child, out);
  return out;
}

function collectEnabledIds(node: TreeNodeData, out: string[] = []): string[] {
  if (node.disabled) return out;
  out.push(node.id);
  if (node.children?.length) {
    for (const child of node.children) collectEnabledIds(child, out);
  }
  return out;
}

function computeTreeCheckStates(
  nodes: TreeNodeData[],
  rawChecked: Set<string>
): { stateMap: Map<string, CheckState>; checked: string[]; halfChecked: string[] } {
  const stateMap = new Map<string, CheckState>();
  const checked: string[] = [];
  const halfChecked: string[] = [];

  const visit = (node: TreeNodeData): CheckState => {
    if (!node.children?.length) {
      const st: CheckState = rawChecked.has(node.id) ? "checked" : "unchecked";
      stateMap.set(node.id, st);
      if (st === "checked") checked.push(node.id);
      return st;
    }
    const childStates = node.children.map((c) => visit(c));
    const enabledChildren = node.children.filter((c) => !c.disabled);
    const relevantStates = enabledChildren.map((c) => stateMap.get(c.id) ?? "unchecked");
    let st: CheckState;
    if (relevantStates.length === 0) {
      st = rawChecked.has(node.id) ? "checked" : "unchecked";
    } else if (relevantStates.every((s) => s === "checked")) {
      st = "checked";
    } else if (relevantStates.some((s) => s === "checked" || s === "indeterminate")) {
      st = "indeterminate";
    } else if (childStates.some((s) => s === "checked" || s === "indeterminate")) {
      st = "indeterminate";
    } else {
      st = "unchecked";
    }
    stateMap.set(node.id, st);
    if (st === "checked") checked.push(node.id);
    else if (st === "indeterminate") halfChecked.push(node.id);
    return st;
  };

  for (const n of nodes) visit(n);
  return { stateMap, checked, halfChecked };
}

function isTreeDescendant(list: TreeNodeData[], ancestorId: string, targetId: string): boolean {
  const findNode = (arr: TreeNodeData[]): TreeNodeData | null => {
    for (const n of arr) {
      if (n.id === ancestorId) return n;
      if (n.children?.length) {
        const found = findNode(n.children);
        if (found) return found;
      }
    }
    return null;
  };
  const ancestor = findNode(list);
  if (!ancestor?.children?.length) return false;
  const search = (arr: TreeNodeData[]): boolean =>
    arr.some((n) => n.id === targetId || (n.children ? search(n.children) : false));
  return search(ancestor.children);
}

export function TreeView({
  nodes,
  selectedId,
  onSelect,
  defaultExpandedIds = [],
  checkable = false,
  checkedIds,
  onCheckedChange,
  draggable = false,
  onDropNode,
  renderActions,
  loading = false,
  error = null,
  onRetry,
  emptyText = "暂无目录节点",
  className,
}: TreeViewProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    for (const id of defaultExpandedIds) map[id] = true;
    return map;
  });
  const [internalChecked, setInternalChecked] = useState<string[]>([]);
  const [focusedId, setFocusedId] = useState<string | null>(selectedId ?? null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const visibleFlat = useMemo(() => {
    const out: Array<{ node: TreeNodeData; parentId: string | null }> = [];
    const walk = (list: TreeNodeData[], parentId: string | null) => {
      for (const n of list) {
        out.push({ node: n, parentId });
        if (n.children?.length && expanded[n.id]) walk(n.children, n.id);
      }
    };
    walk(nodes, null);
    return out;
  }, [nodes, expanded]);

  const activeFocusId =
    visibleFlat.some((v) => v.node.id === focusedId)
      ? focusedId
      : visibleFlat.some((v) => v.node.id === selectedId)
        ? selectedId ?? null
        : (visibleFlat[0]?.node.id ?? null);

  const focusNode = (id: string) => {
    setFocusedId(id);
    itemRefs.current[id]?.focus();
  };

  const activeCheckedIds = checkedIds ?? internalChecked;
  const { stateMap } = useMemo(() => {
    const raw = new Set(activeCheckedIds);
    // If a branch ID was passed directly in checkedIds, expand it to its enabled descendants
    const expandInitial = (list: TreeNodeData[]) => {
      for (const n of list) {
        if (raw.has(n.id) && n.children?.length) {
          for (const leaf of collectEnabledLeaves(n)) raw.add(leaf);
        }
        if (n.children?.length) expandInitial(n.children);
      }
    };
    expandInitial(nodes);
    return computeTreeCheckStates(nodes, raw);
  }, [nodes, activeCheckedIds]);

  const toggle = (id: string) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  const toggleCheck = (node: TreeNodeData) => {
    if (node.disabled) return;
    const currentState = stateMap.get(node.id) ?? "unchecked";
    const nextRaw = new Set<string>();
    // Seed nextRaw from currently checked leaf nodes so parent toggles cascade cleanly
    const seedLeaves = (list: TreeNodeData[]) => {
      for (const n of list) {
        if (!n.children?.length) {
          if (stateMap.get(n.id) === "checked") nextRaw.add(n.id);
        } else {
          seedLeaves(n.children);
        }
      }
    };
    seedLeaves(nodes);

    const targets = node.children?.length ? collectEnabledLeaves(node) : [node.id];
    const shouldCheck = currentState !== "checked";
    for (const id of targets) {
      if (shouldCheck) nextRaw.add(id);
      else nextRaw.delete(id);
    }

    // Also clear/set self when a branch has no enabled leaves
    if (targets.length === 0) {
      for (const id of collectEnabledIds(node)) {
        if (shouldCheck) nextRaw.add(id);
        else nextRaw.delete(id);
      }
    }

    const result = computeTreeCheckStates(nodes, nextRaw);
    if (checkedIds === undefined) setInternalChecked(result.checked);
    onCheckedChange?.(result.checked, result.halfChecked);
  };

  const renderNodes = (list: TreeNodeData[], depth: number) =>
    list.map((node) => {
      const hasChildren = Boolean(node.children?.length);
      const isOpen = Boolean(expanded[node.id]);
      const isSelected = selectedId === node.id;
      const checkState = stateMap.get(node.id) ?? "unchecked";

      return (
        <div
          key={node.id}
          role="treeitem"
          aria-selected={isSelected}
          aria-expanded={hasChildren ? isOpen : undefined}
          aria-disabled={node.disabled || undefined}
        >
          <div
            style={{ paddingLeft: `${depth * 14 + 6}px` }}
            draggable={draggable && !node.disabled && !node.locked}
            onDragStart={(e) => {
              if (!draggable || node.disabled || node.locked) return;
              setDraggedId(node.id);
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", node.id);
            }}
            onDragOver={(e) => {
              if (!draggable || !draggedId || draggedId === node.id) return;
              if (isTreeDescendant(nodes, draggedId, node.id)) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = "move";
              if (dragOverId !== node.id) setDragOverId(node.id);
            }}
            onDragLeave={() => {
              if (dragOverId === node.id) setDragOverId(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              const sourceId = draggedId || e.dataTransfer.getData("text/plain");
              setDraggedId(null);
              setDragOverId(null);
              if (
                !draggable ||
                !sourceId ||
                sourceId === node.id ||
                isTreeDescendant(nodes, sourceId, node.id)
              ) {
                return;
              }
              onDropNode?.(sourceId, node.id);
            }}
            onDragEnd={() => {
              setDraggedId(null);
              setDragOverId(null);
            }}
            className={cn(
              "group flex h-8 w-full items-center gap-1 rounded-[var(--w-radius-md)] pr-2 text-[13px] transition-colors",
              node.disabled && "opacity-50",
              dragOverId === node.id && "ring-2 ring-accent bg-accent-soft/60",
              isSelected
                ? "bg-accent-soft font-medium text-accent-soft-fg"
                : "text-fg-secondary hover:bg-fill hover:text-fg"
            )}
          >
            {hasChildren ? (
              <button
                type="button"
                tabIndex={-1}
                aria-label={isOpen ? `收起${node.label}` : `展开${node.label}`}
                onClick={() => toggle(node.id)}
                className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-[var(--w-radius-sm)] text-fg-muted transition-colors hover:bg-fill-hover hover:text-fg"
              >
                <ChevronRight
                  className={cn(
                    "size-3.5 transition-transform duration-[var(--w-dur-fast)] ease-[var(--w-ease-out)] motion-reduce:transition-none",
                    isOpen && "rotate-90"
                  )}
                />
              </button>
            ) : (
              <span className="size-5 shrink-0" />
            )}

            {checkable && (
              <button
                type="button"
                tabIndex={-1}
                role="checkbox"
                aria-checked={
                  checkState === "indeterminate" ? "mixed" : checkState === "checked"
                }
                aria-label={`勾选${node.label}`}
                disabled={node.disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCheck(node);
                }}
                className={cn(
                  "flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-[var(--w-radius-sm)] border transition-colors disabled:cursor-not-allowed",
                  checkState === "unchecked"
                    ? "border-border-strong bg-surface hover:border-accent"
                    : "border-accent bg-accent text-accent-fg"
                )}
              >
                {checkState === "checked" && <Check className="w-check-pop size-3" />}
                {checkState === "indeterminate" && <Minus className="w-check-pop size-3" />}
              </button>
            )}

            <button
              ref={(el) => {
                itemRefs.current[node.id] = el;
              }}
              type="button"
              tabIndex={node.id === activeFocusId ? 0 : -1}
              disabled={node.disabled}
              onFocus={() => setFocusedId(node.id)}
              onClick={() => {
                setFocusedId(node.id);
                if (hasChildren && !checkable) toggle(node.id);
                onSelect?.(node.id, node);
              }}
              onKeyDown={(e) => {
                const idx = visibleFlat.findIndex((v) => v.node.id === node.id);
                if (idx === -1) return;
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  const next = visibleFlat[Math.min(visibleFlat.length - 1, idx + 1)];
                  if (next) focusNode(next.node.id);
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  const prev = visibleFlat[Math.max(0, idx - 1)];
                  if (prev) focusNode(prev.node.id);
                } else if (e.key === "Home") {
                  e.preventDefault();
                  if (visibleFlat[0]) focusNode(visibleFlat[0].node.id);
                } else if (e.key === "End") {
                  e.preventDefault();
                  const last = visibleFlat[visibleFlat.length - 1];
                  if (last) focusNode(last.node.id);
                } else if (e.key === "ArrowRight") {
                  e.preventDefault();
                  if (hasChildren && !isOpen) {
                    toggle(node.id);
                  } else if (hasChildren && isOpen && node.children?.[0]) {
                    focusNode(node.children[0].id);
                  }
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  if (hasChildren && isOpen) {
                    toggle(node.id);
                  } else if (visibleFlat[idx]?.parentId) {
                    focusNode(visibleFlat[idx].parentId);
                  }
                } else if (e.key === " " && checkable) {
                  e.preventDefault();
                  toggleCheck(node);
                }
              }}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 py-1 text-left disabled:cursor-not-allowed"
            >
              <span className="shrink-0 text-fg-muted [&_svg]:size-3.5">
                {node.icon ?? (hasChildren ? isOpen ? <FolderOpen /> : <Folder /> : <FileText />)}
              </span>
              <span className="truncate">{node.label}</span>
              {node.locked && (
                <Lock className="size-3 shrink-0 text-fg-muted" aria-label="系统锁定" />
              )}
            </button>

            {node.badge !== undefined && (
              <span className="w-num shrink-0 rounded-[var(--w-radius-sm)] bg-fill px-1.5 py-0.5 text-[11px] font-medium text-fg-muted">
                {node.badge}
              </span>
            )}

            {renderActions && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100"
              >
                {renderActions(node)}
              </div>
            )}
          </div>

          {hasChildren && isOpen && node.children && (
            <div role="group" className="flex flex-col gap-0.5">
              {renderNodes(node.children, depth + 1)}
            </div>
          )}
        </div>
      );
    });

  if (loading) {
    return (
      <div role="status" aria-busy="true" aria-label="加载目录中" className={cn("flex flex-col gap-1.5 py-1", className)}>
        {[0, 14, 28, 28, 14].map((indent, i) => (
          <div key={i} style={{ paddingLeft: `${indent + 8}px` }} className="flex h-7 items-center gap-2 pr-3">
            <span className="w-skeleton size-3.5 shrink-0 rounded" />
            <span className={cn("w-skeleton h-3 rounded", i % 2 === 0 ? "w-28" : "w-20")} />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className={cn(
          "flex flex-col items-start gap-2 rounded-[var(--w-radius-lg)] border border-separator bg-surface-muted/40 p-3 text-[12.5px]",
          className
        )}
      >
        <div className="flex items-center gap-1.5 font-medium text-danger-fg">
          <CircleExclamation className="size-3.5 shrink-0" />
          <span>目录加载失败</span>
        </div>
        <p className="text-[12px] text-fg-secondary">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="w-btn-secondary inline-flex h-7 cursor-pointer items-center gap-1 rounded-[var(--w-radius-md)] px-2.5 text-[12px] font-medium"
          >
            <ArrowRotateLeft className="size-3" />
            <span>重试</span>
          </button>
        )}
      </div>
    );
  }

  if (nodes.length === 0) {
    return (
      <div className={cn("px-3 py-5 text-center text-[12.5px] text-fg-muted", className)}>
        {emptyText}
      </div>
    );
  }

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
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setDragging(false);
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files.length && onFilesAdd) onFilesAdd(e.dataTransfer.files);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[var(--w-radius-lg)] border border-dashed px-5 py-7 text-center transition-colors",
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
        <span className="flex size-10 items-center justify-center rounded-[var(--w-radius-lg)] bg-fill text-accent">
          <CloudArrowUpIn className="size-5" />
        </span>
        <div className="text-[13.5px] font-medium text-fg">{title}</div>
        <div className="text-[12px] text-fg-muted">{hint}</div>
      </div>

      {files.length > 0 && (
        <div className="w-paper divide-y divide-separator rounded-[var(--w-radius-lg)]">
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
          <li key={step.id ?? idx}>
            <button
              type="button"
              disabled={!onStepClick}
              aria-current={active ? "step" : undefined}
              onClick={() => onStepClick?.(idx)}
              className={cn(
                "w-paper w-focus-ring flex w-full items-start gap-3 rounded-[var(--w-radius-lg)] p-3.5 text-left transition-shadow",
                onStepClick && "cursor-pointer hover:shadow-raised",
                active && "w-active-ring"
              )}
            >
              <span
                className={cn(
                  "w-num flex size-6 shrink-0 items-center justify-center rounded-[var(--w-radius-md)] text-[12px] font-medium",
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
  /** Show proportional bar skeleton while chart data is loading */
  loading?: boolean;
  /** Inline error state with optional retry recovery */
  error?: string | null;
  onRetry?: () => void;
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
  loading = false,
  error = null,
  onRetry,
  children,
  footer,
  className,
}: ChartCardProps<T>) {
  return (
    <div className={cn("w-paper flex flex-col gap-3 rounded-[var(--w-radius-lg)] p-4", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[13.5px] font-medium text-fg">{title}</div>
          {subtitle && <div className="mt-0.5 text-[12px] text-fg-muted">{subtitle}</div>}
          {metric && (
            <div className="mt-2 flex items-center gap-2">
              {loading ? (
                <span className="w-skeleton inline-block h-6 w-24 rounded-[var(--w-radius-md)]" aria-busy="true" />
              ) : (
                <>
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
                </>
              )}
            </div>
          )}
        </div>

        {periods && periodValue && onPeriodChange && (
          <Segment size="xs" value={periodValue} onChange={onPeriodChange} options={periods} />
        )}
      </div>

      <div className="w-full">
        {loading ? (
          <div role="status" aria-busy="true" aria-label="图表加载中" className="flex h-40 items-end gap-2.5 pt-4">
            {[42, 68, 54, 82, 61, 90, 72, 48].map((pct, i) => (
              <span
                key={i}
                style={{ height: `${pct}%` }}
                className="w-skeleton flex-1 rounded-t-[5px]"
              />
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="flex h-40 flex-col items-center justify-center gap-2 rounded-[var(--w-radius-lg)] border border-separator bg-surface-muted/35 px-4 text-center text-[12.5px]"
          >
            <div className="flex items-center gap-1.5 font-medium text-danger-fg">
              <CircleExclamation className="size-4" />
              <span>图表加载失败</span>
            </div>
            <p className="text-[12px] text-fg-secondary">{error}</p>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="w-btn-secondary inline-flex h-7 cursor-pointer items-center gap-1 rounded-[var(--w-radius-md)] px-2.5 text-[12px] font-medium"
              >
                <ArrowRotateLeft className="size-3" />
                <span>重新加载</span>
              </button>
            )}
          </div>
        ) : (
          children
        )}
      </div>

      {footer && (
        <div className="border-t border-separator pt-2.5 text-[12px] text-fg-muted">{footer}</div>
      )}
    </div>
  );
}
