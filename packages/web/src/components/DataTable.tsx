"use client";

import { Fragment, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowRotateLeft,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  CircleExclamation,
  Magnifier,
  Sliders,
  Xmark,
} from "@gravity-ui/icons";
import {
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type ExpandedState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import { cn } from "../utils";
import { FloatingPortal } from "./FloatingPortal";
import { Pagination } from "./Navigation";
import { Checkbox } from "./SelectionControls";
import { useWashi } from "./WashiProvider";

export interface DataTableEditableSpec<T> {
  type?: "text" | "number" | "select";
  options?: Array<{ value: string; label: string }>;
  getValue: (row: T) => string | number;
  onCommit: (row: T, nextValue: string) => void;
}

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: "left" | "right";
  widthClass?: string;
  /** Minimum pixel width when resizable is enabled */
  minWidth?: number;
  hideable?: boolean;
  defaultHidden?: boolean;
  sortValue?: (row: T) => string | number;
  render: (row: T) => ReactNode;
  /** Optional inline cell editor (click cell to edit in-place, Enter/blur commits, Esc cancels) */
  editable?: DataTableEditableSpec<T>;
  /** Optional summary footer renderer (automatically displays a clean <tfoot> aggregation row) */
  footer?: (rows: T[]) => ReactNode;
}

export interface DataTableProps<T> {
  rows: T[];
  columns: Array<DataTableColumn<T>>;
  getRowId: (row: T) => string;
  searchable?: boolean;
  searchPlaceholder?: string;
  searchFilter?: (row: T, query: string) => boolean;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  bulkActions?: ReactNode;
  columnToggle?: boolean;
  /** Enable drag-to-resize column widths on header borders */
  resizable?: boolean;
  /** Row vertical padding density */
  density?: "comfortable" | "compact";
  stickyFirstColumn?: boolean;
  renderSubRow?: (row: T) => ReactNode;
  /** Enable windowed virtual scrolling for 1,000–100,000+ rows */
  virtualized?: boolean;
  virtualHeight?: number;
  estimateRowHeight?: number;
  overscan?: number;
  toolbar?: ReactNode;
  pageSize?: number;
  /** Controlled/server-side sorting */
  manualSorting?: boolean;
  sorting?: SortingState;
  onSortingChange?: (sorting: SortingState) => void;
  /** Controlled/server-side pagination */
  manualPagination?: boolean;
  totalRows?: number;
  page?: number;
  onPageChange?: (page: number) => void;
  pageSizeOptions?: number[];
  onPageSizeChange?: (pageSize: number) => void;
  showQuickJumper?: boolean;
  /** Show skeleton rows while data is fetching (Impeccable Operate 7-state) */
  loading?: boolean;
  /** Number of skeleton placeholder rows when loading is true */
  loadingRows?: number;
  /** Non-destructive inline error message with optional retry recovery */
  error?: string | null;
  onRetry?: () => void;
  /** Render flat bordered frame without outer card elevation (prevents nested-card visual noise) */
  flat?: boolean;
  emptyText?: string;
  className?: string;
}

export function DataTable<T>({
  rows,
  columns,
  getRowId,
  searchable = false,
  searchPlaceholder,
  searchFilter,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  bulkActions,
  columnToggle = false,
  resizable = false,
  density = "comfortable",
  stickyFirstColumn = false,
  renderSubRow,
  virtualized = false,
  virtualHeight = 360,
  estimateRowHeight = 44,
  overscan = 6,
  toolbar,
  pageSize,
  manualSorting = false,
  sorting: controlledSorting,
  onSortingChange,
  manualPagination = false,
  totalRows,
  page: controlledPage,
  onPageChange,
  pageSizeOptions,
  onPageSizeChange,
  showQuickJumper = false,
  loading = false,
  loadingRows = 5,
  error = null,
  onRetry,
  flat = false,
  emptyText,
  className,
}: DataTableProps<T>) {
  const { messages } = useWashi();
  const [query, setQuery] = useState("");
  const [internalSorting, setInternalSorting] = useState<SortingState>([]);
  const [expanded, setExpanded] = useState<ExpandedState>({});
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(() => {
    const initial: VisibilityState = {};
    for (const c of columns) {
      if (c.defaultHidden) initial[c.key] = false;
    }
    return initial;
  });
  const [colMenuOpen, setColMenuOpen] = useState(false);
  const [internalPageIndex, setInternalPageIndex] = useState(0);
  const [scrollTop, setScrollTop] = useState(0);
  const [colWidths, setColWidths] = useState<Record<string, number>>({});
  const [editingCell, setEditingCell] = useState<{ rowId: string; colKey: string; draft: string } | null>(null);
  const colBtnRef = useRef<HTMLButtonElement>(null);

  const cellPadY = density === "compact" ? "py-1.5" : "py-2.5";
  const hasFooter = useMemo(() => columns.some((c) => Boolean(c.footer)), [columns]);

  const startResize = (colKey: string, minWidth: number, e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const th = e.currentTarget.parentElement;
    const startX = e.clientX;
    const startW = colWidths[colKey] ?? th?.getBoundingClientRect().width ?? 140;

    const onMove = (ev: MouseEvent) => {
      const next = Math.max(minWidth, Math.round(startW + (ev.clientX - startX)));
      setColWidths((prev) => ({ ...prev, [colKey]: next }));
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const sorting = controlledSorting ?? internalSorting;
  const pageIndex = controlledPage !== undefined ? Math.max(0, controlledPage - 1) : internalPageIndex;

  const setPage = (nextOneBased: number) => {
    const idx = Math.max(0, nextOneBased - 1);
    if (controlledPage === undefined) setInternalPageIndex(idx);
    onPageChange?.(idx + 1);
  };

  const filteredData = useMemo(() => {
    if (!searchable || !query.trim() || !searchFilter) return rows;
    const q = query.trim().toLowerCase();
    return rows.filter((r) => searchFilter(r, q));
  }, [rows, searchable, query, searchFilter]);

  const columnDefs = useMemo<Array<ColumnDef<T>>>(
    () =>
      columns.map((col) => ({
        id: col.key,
        header: () => col.header,
        accessorFn: col.sortValue ? (row: T) => col.sortValue!(row) : () => "",
        enableSorting: Boolean(col.sortValue || manualSorting),
        enableHiding: col.hideable !== false,
        cell: (ctx) => col.render(ctx.row.original),
        meta: col,
      })),
    [columns, manualSorting]
  );

  const effectivePageSize =
    pageSize && pageSize > 0 ? pageSize : Math.max(1, filteredData.length || 10);
  const totalCount = manualPagination && totalRows !== undefined ? totalRows : filteredData.length;

  const table = useReactTable({
    data: filteredData,
    columns: columnDefs,
    getRowId,
    manualSorting,
    manualPagination,
    pageCount:
      manualPagination && pageSize && pageSize > 0
        ? Math.max(1, Math.ceil(totalCount / pageSize))
        : undefined,
    state: {
      sorting,
      columnVisibility,
      expanded,
      pagination: {
        pageIndex,
        pageSize: effectivePageSize,
      },
    },
    onSortingChange: (updater) => {
      const next = typeof updater === "function" ? updater(sorting) : updater;
      if (controlledSorting === undefined) setInternalSorting(next);
      onSortingChange?.(next);
    },
    onColumnVisibilityChange: setColumnVisibility,
    onExpandedChange: setExpanded,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: manualSorting ? undefined : getSortedRowModel(),
    getPaginationRowModel: manualPagination ? undefined : getPaginationRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getRowCanExpand: () => Boolean(renderSubRow),
  });

  const stickyOffsetPx = (renderSubRow ? 36 : 0) + (selectable ? 40 : 0);

  const visibleRowModels = table.getRowModel().rows;
  const visibleIds = visibleRowModels.map((r) => r.id);
  const selectedInVisible = visibleIds.filter((id) => selectedIds.includes(id));
  const allVisibleSelected =
    visibleIds.length > 0 && selectedInVisible.length === visibleIds.length;
  const someVisibleSelected = selectedInVisible.length > 0 && !allVisibleSelected;

  // Windowed virtual slice for large datasets
  const virtualWindow = useMemo(() => {
    if (!virtualized || visibleRowModels.length === 0) {
      return {
        rows: visibleRowModels,
        topPad: 0,
        bottomPad: 0,
      };
    }
    const total = visibleRowModels.length;
    const startIdx = Math.max(0, Math.floor(scrollTop / estimateRowHeight) - overscan);
    const visibleCount = Math.ceil(virtualHeight / estimateRowHeight) + overscan * 2;
    const endIdx = Math.min(total, startIdx + visibleCount);
    return {
      rows: visibleRowModels.slice(startIdx, endIdx),
      topPad: startIdx * estimateRowHeight,
      bottomPad: Math.max(0, (total - endIdx) * estimateRowHeight),
    };
  }, [virtualized, visibleRowModels, scrollTop, estimateRowHeight, virtualHeight, overscan]);

  const toggleSelectVisible = (checked: boolean) => {
    if (!onSelectionChange) return;
    if (checked) {
      onSelectionChange(Array.from(new Set([...selectedIds, ...visibleIds])));
    } else {
      const removeSet = new Set(visibleIds);
      onSelectionChange(selectedIds.filter((id) => !removeSet.has(id)));
    }
  };

  const totalPages = pageSize && pageSize > 0 ? Math.max(1, table.getPageCount()) : 1;
  const visibleLeafCols = table.getVisibleLeafColumns();
  const extraColCount = (selectable ? 1 : 0) + (renderSubRow ? 1 : 0);

  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      {(searchable || toolbar || columnToggle) && (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {searchable ? (
            <label className="relative flex items-center">
              <Magnifier className="pointer-events-none absolute left-3 size-3.5 text-fg-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={searchPlaceholder ?? messages.searchPlaceholder}
                className="h-8 w-56 rounded-[var(--w-radius-md)] border border-border-strong bg-surface pr-8 pl-8 text-[13px] text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  aria-label={messages.clearSearch}
                  onClick={() => {
                    setQuery("");
                    setPage(1);
                  }}
                  className="absolute right-2 flex size-5 cursor-pointer items-center justify-center rounded-[var(--w-radius-sm)] text-fg-muted transition-colors hover:bg-fill hover:text-fg"
                >
                  <Xmark className="size-3" />
                </button>
              )}
            </label>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            {toolbar}
            {columnToggle && (
              <>
                <button
                  ref={colBtnRef}
                  type="button"
                  aria-expanded={colMenuOpen}
                  onClick={() => setColMenuOpen((o) => !o)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--w-radius-md)] border border-border bg-surface px-2.5 text-[12px] font-medium text-fg-secondary hover:border-border-strong hover:text-fg"
                >
                  <Sliders className="size-3.5" />
                  <span>{messages.columns}</span>
                </button>
                <FloatingPortal
                  open={colMenuOpen}
                  anchorRef={colBtnRef}
                  onClose={() => setColMenuOpen(false)}
                  placement="bottom-end"
                  minWidth={176}
                  className="p-2"
                >
                  <div className="flex flex-col gap-1.5">
                    {table.getAllLeafColumns().map((col) => {
                      const meta = col.columnDef.meta as DataTableColumn<T> | undefined;
                      if (!col.getCanHide()) return null;
                      return (
                        <Checkbox
                          key={col.id}
                          checked={col.getIsVisible()}
                          onChange={(checked) => col.toggleVisibility(checked)}
                          label={meta?.header ?? col.id}
                        />
                      );
                    })}
                  </div>
                </FloatingPortal>
              </>
            )}
          </div>
        </div>
      )}

      {selectable && selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--w-radius-lg)] bg-accent-soft px-3.5 py-2 text-[12.5px]">
          <span className="w-num font-medium text-accent-soft-fg">
            {messages.selectedCountPrefix} {selectedIds.length} {messages.selectedCountSuffix}
          </span>
          <div className="flex items-center gap-2">
            {bulkActions}
            {onSelectionChange && (
              <button
                type="button"
                onClick={() => onSelectionChange([])}
                className="cursor-pointer rounded-[var(--w-radius-md)] px-2 py-1 text-[12px] text-fg-secondary hover:bg-surface/60"
              >
                {messages.clearSelection}
              </button>
            )}
          </div>
        </div>
      )}

      <div
        className={cn(
          flat
            ? "overflow-hidden border-y border-separator bg-surface"
            : "w-bezel-lg"
        )}
      >
        <div
          className={cn("overflow-x-auto", virtualized && "overflow-y-auto")}
          style={virtualized ? { maxHeight: virtualHeight } : undefined}
          onScroll={
            virtualized
              ? (e) => setScrollTop(e.currentTarget.scrollTop)
              : undefined
          }
        >
          <table className="w-full min-w-[520px] border-collapse text-left">
            <thead className={cn(virtualized && "sticky top-0 z-20")}>
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id} className="border-b border-border bg-surface-muted">
                  {renderSubRow && <th className="w-9 px-2 py-2.5" aria-label="展开" />}
                  {selectable && (
                    <th className="w-10 px-3.5 py-2.5">
                      <Checkbox
                        checked={allVisibleSelected}
                        indeterminate={someVisibleSelected}
                        onChange={toggleSelectVisible}
                      />
                    </th>
                  )}
                  {hg.headers.map((header, idx) => {
                    const meta = header.column.columnDef.meta as DataTableColumn<T> | undefined;
                    const sortable = header.column.getCanSort();
                    const sorted = header.column.getIsSorted();
                    const sticky = stickyFirstColumn && idx === 0;
                    return (
                      <th
                        key={header.id}
                        aria-sort={
                          sorted === "asc"
                            ? "ascending"
                            : sorted === "desc"
                              ? "descending"
                              : undefined
                        }
                        style={{
                          ...(sticky ? { left: stickyOffsetPx } : undefined),
                          ...(colWidths[header.column.id] ? { width: colWidths[header.column.id], minWidth: colWidths[header.column.id] } : undefined),
                        }}
                        className={cn(
                          "relative px-3.5 text-[12.5px] font-semibold text-fg-secondary",
                          cellPadY,
                          meta?.align === "right" && "text-right",
                          meta?.widthClass,
                          sticky && "sticky z-10 bg-surface-muted"
                        )}
                      >
                        {sortable ? (
                          <button
                            type="button"
                            onClick={header.column.getToggleSortingHandler()}
                            className={cn(
                              "inline-flex cursor-pointer items-center gap-1 transition-colors hover:text-fg",
                              meta?.align === "right" && "flex-row-reverse"
                            )}
                          >
                            <span>
                              {flexRender(header.column.columnDef.header, header.getContext())}
                            </span>
                            {sorted === "asc" && <ArrowUp className="size-3 text-accent" />}
                            {sorted === "desc" && <ArrowDown className="size-3 text-accent" />}
                          </button>
                        ) : (
                          flexRender(header.column.columnDef.header, header.getContext())
                        )}
                        {resizable && (
                          <div
                            role="separator"
                            aria-orientation="vertical"
                            aria-label={`调整${meta?.header ?? ""}列宽`}
                            onMouseDown={(e) => startResize(header.column.id, meta?.minWidth ?? 72, e)}
                            className="absolute top-1.5 right-0 bottom-1.5 w-1.5 cursor-col-resize rounded-full opacity-0 transition-opacity hover:bg-accent/50 hover:opacity-100"
                          />
                        )}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: loadingRows }).map((_, sIdx) => (
                  <tr key={`sk-${sIdx}`} className="bg-surface" aria-busy="true">
                    {renderSubRow && (
                      <td className={cn("w-9 px-2 py-3", sIdx > 0 && "border-t border-separator")}>
                        <span className="w-skeleton block size-4 rounded" />
                      </td>
                    )}
                    {selectable && (
                      <td className={cn("w-10 px-3.5 py-3", sIdx > 0 && "border-t border-separator")}>
                        <span className="w-skeleton block size-4 rounded" />
                      </td>
                    )}
                    {visibleLeafCols.map((col, cIdx) => (
                      <td
                        key={`${col.id}-${sIdx}`}
                        className={cn("px-3.5 py-3", sIdx > 0 && "border-t border-separator")}
                      >
                        <span
                          className={cn(
                            "w-skeleton block h-3.5 rounded-[var(--w-radius-sm)]",
                            cIdx === 0 ? "w-3/4" : cIdx % 2 === 0 ? "w-1/2" : "w-2/3"
                          )}
                        />
                      </td>
                    ))}
                  </tr>
                ))
              ) : error ? (
                <tr className="bg-surface">
                  <td
                    colSpan={visibleLeafCols.length + extraColCount}
                    className="px-4 py-8 text-center"
                  >
                    <div
                      role="alert"
                      className="mx-auto flex max-w-md flex-col items-center gap-2 text-[13px]"
                    >
                      <span className="flex size-8 items-center justify-center rounded-[var(--w-radius-md)] bg-danger-soft text-danger-fg">
                        <CircleExclamation className="size-4" />
                      </span>
                      <p className="font-medium text-fg">{messages.loadFailed}</p>
                      <p className="text-[12.5px] text-fg-secondary">{error}</p>
                      {onRetry && (
                        <button
                          type="button"
                          onClick={onRetry}
                          className="w-btn-secondary mt-1 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[var(--w-radius-md)] px-3 text-[12.5px] font-medium transition-colors"
                        >
                          <ArrowRotateLeft className="size-3.5" />
                          <span>{messages.retry}</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                <>
                  {virtualWindow.topPad > 0 && (
                    <tr aria-hidden="true">
                      <td
                        colSpan={visibleLeafCols.length + extraColCount}
                        style={{ height: virtualWindow.topPad, padding: 0 }}
                      />
                    </tr>
                  )}
                  {virtualWindow.rows.map((row, rIdx) => {
                    const isFirst = rIdx === 0;
                    const rowId = row.id;
                    const isSelected = selectable && selectedIds.includes(rowId);
                    return (
                      <Fragment key={rowId}>
                        <tr
                          className={cn(
                            "group transition-colors",
                            isSelected ? "bg-accent-soft/45" : "bg-surface hover:bg-surface-muted/50"
                          )}
                        >
                          {renderSubRow && (
                            <td
                              className={cn(
                                "w-9 px-2 py-2.5",
                                !isFirst && "border-t border-separator"
                              )}
                            >
                              <button
                                type="button"
                                aria-expanded={row.getIsExpanded()}
                                aria-label="展开行详情"
                                onClick={row.getToggleExpandedHandler()}
                                className="flex size-6 cursor-pointer items-center justify-center rounded-[var(--w-radius-sm)] text-fg-muted hover:bg-fill hover:text-fg"
                              >
                                {row.getIsExpanded() ? (
                                  <ChevronDown className="size-3.5" />
                                ) : (
                                  <ChevronRight className="size-3.5" />
                                )}
                              </button>
                            </td>
                          )}
                          {selectable && (
                            <td
                              className={cn(
                                "w-10 px-3.5 py-2.5",
                                !isFirst && "border-t border-separator"
                              )}
                            >
                              <Checkbox
                                checked={isSelected}
                                onChange={(checked) => {
                                  if (!onSelectionChange) return;
                                  onSelectionChange(
                                    checked
                                      ? Array.from(new Set([...selectedIds, rowId]))
                                      : selectedIds.filter((id) => id !== rowId)
                                  );
                                }}
                              />
                            </td>
                          )}
                          {row.getVisibleCells().map((cell, cIdx) => {
                            const meta = cell.column.columnDef.meta as DataTableColumn<T> | undefined;
                            const sticky = stickyFirstColumn && cIdx === 0;
                            const isEditing =
                              Boolean(meta?.editable) &&
                              editingCell?.rowId === rowId &&
                              editingCell?.colKey === cell.column.id;

                            const commitEdit = (nextVal: string) => {
                              meta?.editable?.onCommit(row.original, nextVal);
                              setEditingCell(null);
                            };

                            return (
                              <td
                                key={cell.id}
                                style={{
                                  ...(sticky ? { left: stickyOffsetPx } : undefined),
                                  ...(colWidths[cell.column.id] ? { width: colWidths[cell.column.id], minWidth: colWidths[cell.column.id] } : undefined),
                                }}
                                className={cn(
                                  "px-3.5 text-[13px] text-fg",
                                  cellPadY,
                                  !isFirst && "border-t border-separator",
                                  meta?.align === "right" && "text-right",
                                  meta?.widthClass,
                                  sticky &&
                                    cn(
                                      "sticky z-10 transition-colors",
                                      isSelected
                                        ? "bg-surface-muted"
                                        : "bg-surface group-hover:bg-surface-muted"
                                    )
                                )}
                              >
                                {isEditing && meta?.editable ? (
                                  meta.editable.type === "select" && meta.editable.options ? (
                                    <select
                                      autoFocus
                                      aria-label={`编辑${meta.header}`}
                                      value={editingCell.draft}
                                      onChange={(e) => commitEdit(e.target.value)}
                                      onBlur={() => setEditingCell(null)}
                                      onKeyDown={(e) => {
                                        if (e.key === "Escape") setEditingCell(null);
                                      }}
                                      className="h-7 w-full rounded-[var(--w-radius-sm)] border border-accent bg-surface px-2 text-[12.5px] text-fg focus:outline-none"
                                    >
                                      {meta.editable.options.map((opt) => (
                                        <option key={opt.value} value={opt.value}>
                                          {opt.label}
                                        </option>
                                      ))}
                                    </select>
                                  ) : (
                                    <input
                                      autoFocus
                                      type={meta.editable.type === "number" ? "number" : "text"}
                                      aria-label={`编辑${meta.header}`}
                                      value={editingCell.draft}
                                      onChange={(e) =>
                                        setEditingCell((prev) =>
                                          prev ? { ...prev, draft: e.target.value } : null
                                        )
                                      }
                                      onBlur={() => commitEdit(editingCell.draft)}
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                          e.preventDefault();
                                          commitEdit(editingCell.draft);
                                        } else if (e.key === "Escape") {
                                          e.preventDefault();
                                          setEditingCell(null);
                                        }
                                      }}
                                      className={cn(
                                        "w-num h-7 w-full min-w-[72px] rounded-[var(--w-radius-sm)] border border-accent bg-surface px-2 text-[12.5px] text-fg focus:outline-none",
                                        meta.align === "right" && "text-right"
                                      )}
                                    />
                                  )
                                ) : meta?.editable ? (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setEditingCell({
                                        rowId,
                                        colKey: cell.column.id,
                                        draft: String(meta.editable!.getValue(row.original) ?? ""),
                                      });
                                    }}
                                    className={cn(
                                      "w-focus-ring inline-flex max-w-full cursor-text items-center rounded-[var(--w-radius-sm)] border border-transparent px-1.5 py-0.5 transition-colors hover:border-border-strong hover:bg-surface-muted/70",
                                      meta.align === "right" && "ml-auto justify-end"
                                    )}
                                    title="点击行内编辑"
                                  >
                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                  </button>
                                ) : (
                                  flexRender(cell.column.columnDef.cell, cell.getContext())
                                )}
                              </td>
                            );
                          })}
                        </tr>
                        {renderSubRow && row.getIsExpanded() && (
                          <tr className="bg-surface-muted/35">
                            <td
                              colSpan={visibleLeafCols.length + extraColCount}
                              className="border-t border-separator px-4 py-3 text-[12.5px] text-fg-secondary"
                            >
                              {renderSubRow(row.original)}
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                  {virtualWindow.bottomPad > 0 && (
                    <tr aria-hidden="true">
                      <td
                        colSpan={visibleLeafCols.length + extraColCount}
                        style={{ height: virtualWindow.bottomPad, padding: 0 }}
                      />
                    </tr>
                  )}
                  {visibleRowModels.length === 0 && (
                    <tr className="bg-surface">
                      <td
                        colSpan={visibleLeafCols.length + extraColCount}
                        className="px-4 py-8 text-center text-[13px] text-fg-muted"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <span>
                            {query.trim()
                              ? `${messages.noMatchPrefix}「${query.trim()}」`
                              : (emptyText ?? messages.emptyData)}
                          </span>
                          {query.trim() && (
                            <button
                              type="button"
                              onClick={() => {
                                setQuery("");
                                setPage(1);
                              }}
                              className="cursor-pointer rounded-[var(--w-radius-md)] px-2.5 py-1 text-[12px] font-medium text-accent-soft-fg transition-colors hover:bg-accent-soft"
                            >
                              {messages.clearSearch}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
            {hasFooter && !loading && !error && filteredData.length > 0 && (
              <tfoot>
                <tr className="border-t border-border bg-surface-muted/70 font-medium text-fg">
                  {renderSubRow && <td className="w-9 px-2 py-2" />}
                  {selectable && <td className="w-10 px-3.5 py-2" />}
                  {visibleLeafCols.map((col, idx) => {
                    const meta = col.columnDef.meta as DataTableColumn<T> | undefined;
                    return (
                      <td
                        key={col.id}
                        className={cn(
                          "w-num px-3.5 py-2 text-[12.5px]",
                          meta?.align === "right" && "text-right",
                          idx === 0 && !meta?.footer && "text-fg-secondary"
                        )}
                      >
                        {meta?.footer ? meta.footer(filteredData) : idx === 0 ? "合计" : null}
                      </td>
                    );
                  })}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>

      {pageSize && pageSize > 0 && (totalPages > 1 || Boolean(onPageSizeChange)) && (
        <Pagination
          size="sm"
          page={Math.min(pageIndex + 1, totalPages)}
          totalPages={totalPages}
          totalItems={totalCount}
          pageSize={pageSize}
          pageSizeOptions={pageSizeOptions}
          onPageSizeChange={onPageSizeChange}
          showQuickJumper={showQuickJumper}
          onChange={(p) => setPage(p)}
        />
      )}
    </div>
  );
}
