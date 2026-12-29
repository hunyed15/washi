"use client";

import { useState } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronLeft, ChevronRight, Comment, Paperclip, Plus } from "@gravity-ui/icons";
import { cn } from "../../utils";
import { Avatar } from "../Display";

export interface KanbanTask {
  id: string;
  title: string;
  description?: string;
  comments?: number;
  attachments?: number;
  assignee: string;
  assigneeTone?: "accent" | "success" | "warning" | "neutral";
  tag?: string;
}

export interface KanbanColumn {
  id: string;
  title: string;
  tasks: KanbanTask[];
}

export interface KanbanBoardProps {
  columns: KanbanColumn[];
  onTaskClick?: (taskId: string, columnId: string) => void;
  onAddClick?: (columnId: string) => void;
  onMoveTask?: (taskId: string, fromColumnId: string, toColumnId: string) => void;
  onReorderTask?: (columnId: string, activeTaskId: string, overTaskId: string) => void;
  className?: string;
}

function SortableTaskCard({
  task,
  columnId,
  columns,
  colIdx,
  draggable,
  onTaskClick,
  onMoveTask,
}: {
  task: KanbanTask;
  columnId: string;
  columns: KanbanColumn[];
  colIdx: number;
  draggable: boolean;
  onTaskClick?: (taskId: string, columnId: string) => void;
  onMoveTask?: (taskId: string, fromColumnId: string, toColumnId: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { columnId, type: "task" },
    disabled: !draggable,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(draggable ? attributes : {})}
      {...(draggable ? listeners : {})}
      className={cn(
        "w-paper group flex w-full flex-col rounded-[10px] p-3 text-left transition-shadow duration-[var(--w-dur-fast)] hover:shadow-raised",
        draggable && "cursor-grab touch-none active:cursor-grabbing",
        isDragging && "z-20 opacity-60 shadow-raised"
      )}
    >
      <button
        type="button"
        onClick={() => onTaskClick?.(task.id, columnId)}
        className="w-full cursor-pointer text-left"
      >
        <div className="text-[13px] font-medium leading-[19px] text-fg group-hover:text-accent-soft-fg">
          {task.title}
        </div>
        {task.description && (
          <p className="mt-1 line-clamp-2 text-[12px] leading-[17px] text-fg-secondary">
            {task.description}
          </p>
        )}
      </button>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[11.5px] text-fg-muted">
          {task.comments !== undefined && (
            <span className="w-num inline-flex items-center gap-1">
              <Comment className="size-3" />
              {task.comments}
            </span>
          )}
          {task.attachments !== undefined && (
            <span className="w-num inline-flex items-center gap-1">
              <Paperclip className="size-3" />
              {task.attachments}
            </span>
          )}
          {task.tag && (
            <span className="rounded-[4px] bg-fill px-1.5 py-0.5 text-[11px] font-medium text-fg-secondary">
              {task.tag}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          {onMoveTask && colIdx > 0 && (
            <button
              type="button"
              aria-label={`移至${columns[colIdx - 1].title}`}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => onMoveTask(task.id, columnId, columns[colIdx - 1].id)}
              className="cursor-pointer rounded-[5px] p-0.5 text-fg-muted opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100 hover:bg-fill hover:text-fg"
            >
              <ChevronLeft className="size-3.5" />
            </button>
          )}
          {onMoveTask && colIdx < columns.length - 1 && (
            <button
              type="button"
              aria-label={`移至${columns[colIdx + 1].title}`}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => onMoveTask(task.id, columnId, columns[colIdx + 1].id)}
              className="cursor-pointer rounded-[5px] p-0.5 text-fg-muted opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100 hover:bg-fill hover:text-fg"
            >
              <ChevronRight className="size-3.5" />
            </button>
          )}
          <Avatar name={task.assignee} size="xs" tone={task.assigneeTone ?? "accent"} />
        </div>
      </div>
    </div>
  );
}

function DroppableColumn({
  col,
  colIdx,
  columns,
  draggable,
  onTaskClick,
  onAddClick,
  onMoveTask,
}: {
  col: KanbanColumn;
  colIdx: number;
  columns: KanbanColumn[];
  draggable: boolean;
  onTaskClick?: (taskId: string, columnId: string) => void;
  onAddClick?: (columnId: string) => void;
  onMoveTask?: (taskId: string, fromColumnId: string, toColumnId: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: `col:${col.id}`,
    data: { columnId: col.id, type: "column" },
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex flex-col gap-2 rounded-[14px] bg-fill p-2.5 transition-shadow",
        isOver && "shadow-[0_0_0_1.5px_var(--w-accent)]"
      )}
    >
      <div className="flex items-center justify-between px-1.5 py-0.5">
        <div className="flex items-center gap-1.5">
          <span className="text-[13px] font-medium text-fg">{col.title}</span>
          <span className="w-num rounded-[5px] bg-surface/80 px-1.5 py-0.5 text-[11px] font-medium text-fg-muted shadow-thumb">
            {col.tasks.length}
          </span>
        </div>
        <button
          type="button"
          aria-label={`在${col.title}中添加任务`}
          onClick={() => onAddClick?.(col.id)}
          className="flex size-6 cursor-pointer items-center justify-center rounded-[7px] bg-surface text-fg-secondary shadow-thumb transition-colors hover:bg-fg hover:text-surface"
        >
          <Plus className="size-3.5" />
        </button>
      </div>

      <SortableContext items={col.tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <div className="flex min-h-[48px] flex-col gap-1.5">
          {col.tasks.map((task) => (
            <SortableTaskCard
              key={task.id}
              task={task}
              columnId={col.id}
              columns={columns}
              colIdx={colIdx}
              draggable={draggable}
              onTaskClick={onTaskClick}
              onMoveTask={onMoveTask}
            />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}

export function KanbanBoard({
  columns,
  onTaskClick,
  onAddClick,
  onMoveTask,
  onReorderTask,
  className,
}: KanbanBoardProps) {
  const [, setActiveId] = useState<string | null>(null);
  const draggable = Boolean(onMoveTask || onReorderTask);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const findColumnOfTask = (taskId: string) =>
    columns.find((c) => c.tasks.some((t) => t.id === taskId))?.id;

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const activeTaskId = String(active.id);
    const fromColId =
      (active.data.current?.columnId as string | undefined) ?? findColumnOfTask(activeTaskId);
    if (!fromColId) return;

    const overId = String(over.id);
    const toColId = overId.startsWith("col:")
      ? overId.slice(4)
      : (over.data.current?.columnId as string | undefined) ?? findColumnOfTask(overId);
    if (!toColId) return;

    if (fromColId !== toColId) {
      onMoveTask?.(activeTaskId, fromColId, toColId);
    } else if (activeTaskId !== overId && !overId.startsWith("col:")) {
      onReorderTask?.(fromColId, activeTaskId, overId);
    }
  };

  const colCount = Math.min(4, Math.max(1, columns.length));
  const gridCls =
    colCount === 1
      ? "md:grid-cols-1"
      : colCount === 2
        ? "md:grid-cols-2"
        : colCount === 4
          ? "md:grid-cols-4"
          : "md:grid-cols-3";

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={(e) => setActiveId(String(e.active.id))}
      onDragEnd={handleDragEnd}
    >
      <div className={cn("grid grid-cols-1 gap-3", gridCls, className)}>
        {columns.map((col, colIdx) => (
          <DroppableColumn
            key={col.id}
            col={col}
            colIdx={colIdx}
            columns={columns}
            draggable={draggable}
            onTaskClick={onTaskClick}
            onAddClick={onAddClick}
            onMoveTask={onMoveTask}
          />
        ))}
      </div>
    </DndContext>
  );
}
