"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUp,
  Check,
  ChevronDown,
  CodeFork,
  FileCode,
  Folder,
  Layers,
  Paperclip,
  Plus,
  Shield,
  Sliders,
  SquareFill,
  Xmark,
} from "@gravity-ui/icons";
import { cn } from "../../utils";
import { FloatingPortal } from "../FloatingPortal";
import type {
  AttachmentItem,
  EffortLevel,
  ModelOption,
  PermissionMode,
  QueuedPrompt,
} from "./types";

export interface MentionOption {
  id: string;
  label: string;
  meta?: string;
}

export interface SlashCommandOption {
  id: string;
  command: string;
  description: string;
}

export interface ComposerPanelProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onStop?: () => void;
  status?: "ready" | "streaming" | "awaiting";
  branch?: string;
  workspace?: string;
  contextPercent?: number;
  models: ModelOption[];
  selectedModel: string;
  onModelChange: (modelId: string) => void;
  effort: EffortLevel;
  onEffortChange: (effort: EffortLevel) => void;
  permission: PermissionMode;
  onPermissionChange: (mode: PermissionMode) => void;
  attachments?: AttachmentItem[];
  onAddAttachment?: () => void;
  onRemoveAttachment?: (id: string) => void;
  queued?: QueuedPrompt[];
  onRemoveQueued?: (id: string) => void;
  mentions?: MentionOption[];
  commands?: SlashCommandOption[];
  placeholder?: string;
  className?: string;
}

const permissionLabels: Record<PermissionMode, { label: string; desc: string }> = {
  auto: { label: "自动执行", desc: "读写工作区并运行验证命令" },
  ask: { label: "修改前询问", desc: "只读自动运行，写入前弹窗确认" },
  plan: { label: "仅规划", desc: "只分析与出方案，不改动文件" },
};

const effortLabels: Record<EffortLevel, string> = {
  fast: "快速",
  balanced: "均衡",
  deep: "深度",
};

function ContextRing({ percent }: { percent: number }) {
  const r = 6;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = c * (1 - clamped / 100);
  const stroke = clamped >= 80 ? "var(--w-warning)" : "var(--w-accent)";
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true" className="-rotate-90">
      <circle cx="8" cy="8" r={r} fill="none" stroke="var(--w-border-strong)" strokeWidth="2" />
      <circle
        cx="8"
        cy="8"
        r={r}
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeDasharray={c}
        strokeDashoffset={offset}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ComposerPanel({
  value,
  onChange,
  onSubmit,
  onStop,
  status = "ready",
  branch = "main",
  workspace = "washi-ui",
  contextPercent = 42,
  models,
  selectedModel,
  onModelChange,
  effort,
  onEffortChange,
  permission,
  onPermissionChange,
  attachments = [],
  onAddAttachment,
  onRemoveAttachment,
  queued = [],
  onRemoveQueued,
  mentions = [
    { id: "m1", label: "tokens.ts", meta: "packages/tokens/src/tokens.ts" },
    { id: "m2", label: "Button.tsx", meta: "packages/web/src/components/Button.tsx" },
    { id: "m3", label: "DESIGN.md", meta: "设计规范" },
  ],
  commands = [
    { id: "cmd1", command: "/plan", description: "生成分步改动计划并等待确认" },
    { id: "cmd2", command: "/review", description: "检查无障碍、令牌与包体约束" },
    { id: "cmd3", command: "/compact", description: "压缩上下文摘要释放窗口" },
  ],
  placeholder = "输入指令，使用 @ 引用文件或 / 调用工作流…",
  className,
}: ComposerPanelProps) {
  const [openMenu, setOpenMenu] = useState<"model" | "permission" | "mention" | "slash" | null>(
    null
  );
  const [menuIndex, setMenuIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const permissionBtnRef = useRef<HTMLButtonElement>(null);
  const modelBtnRef = useRef<HTMLButtonElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeModel = models.find((m) => m.id === selectedModel) ?? models[0];
  const isStreaming = status === "streaming";
  const hasText = value.trim().length > 0;

  // Match @mention or /command ONLY at start of string or after whitespace (never inside URLs)
  const triggerMatch = useMemo(() => {
    const m = value.match(/(?:^|\s)([@/])([^\s]*)$/);
    if (!m) return null;
    return { sigil: m[1] as "@" | "/", token: m[2].toLowerCase(), rawLen: m[1].length + m[2].length };
  }, [value]);

  const filteredMentions = useMemo(() => {
    const q = triggerMatch?.sigil === "@" ? triggerMatch.token : "";
    if (!q) return mentions;
    return mentions.filter(
      (m) => m.label.toLowerCase().includes(q) || (m.meta?.toLowerCase().includes(q) ?? false)
    );
  }, [mentions, triggerMatch]);

  const filteredCommands = useMemo(() => {
    const q = triggerMatch?.sigil === "/" ? triggerMatch.token : "";
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.command.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
    );
  }, [commands, triggerMatch]);

  const insertToken = (snippet: string) => {
    if (triggerMatch) {
      const prefix = value.slice(0, value.length - triggerMatch.rawLen);
      onChange(`${prefix}${snippet} `);
    } else {
      const sep = value && !value.endsWith(" ") ? " " : "";
      onChange(`${value}${sep}${snippet} `);
    }
    setOpenMenu(null);
    textareaRef.current?.focus();
  };

  useEffect(() => {
    if (triggerMatch?.sigil === "@") {
      setOpenMenu("mention");
      setMenuIndex(0);
    } else if (triggerMatch?.sigil === "/") {
      setOpenMenu("slash");
      setMenuIndex(0);
    } else {
      setOpenMenu((cur) => (cur === "mention" || cur === "slash" ? null : cur));
    }
  }, [triggerMatch]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (openMenu === "mention" || openMenu === "slash") {
      const list = openMenu === "mention" ? filteredMentions : filteredCommands;
      if (list.length > 0) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setMenuIndex((idx) => (idx + 1) % list.length);
          return;
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          setMenuIndex((idx) => (idx - 1 + list.length) % list.length);
          return;
        }
        if ((e.key === "Enter" || e.key === "Tab") && !e.shiftKey && !e.nativeEvent.isComposing) {
          e.preventDefault();
          const picked = list[menuIndex] ?? list[0];
          if (openMenu === "mention") {
            insertToken(`@${(picked as MentionOption).label}`);
          } else {
            insertToken((picked as SlashCommandOption).command);
          }
          return;
        }
      }
    }

    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (hasText) onSubmit();
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn("relative mx-auto w-full max-w-[var(--w-reading)]", className)}
    >
      <div className="mx-3 flex items-center justify-between gap-3 rounded-t-[12px] bg-fill px-3.5 py-1.5 text-[12px] text-fg-secondary">
        <div className="flex min-w-0 items-center gap-3">
          <span className="inline-flex items-center gap-1.5 truncate">
            <CodeFork className="size-3.5 shrink-0 text-fg-muted" />
            <span className="font-mono text-[11.5px]">{branch}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 truncate">
            <Folder className="size-3.5 shrink-0 text-fg-muted" />
            <span className="truncate">{workspace}</span>
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <ContextRing percent={contextPercent} />
          <span className="w-num text-[11.5px] font-medium text-fg-secondary">
            {contextPercent}%
          </span>
        </div>
      </div>

      <div
        ref={sheetRef}
        className={cn(
          "w-raised relative rounded-[14px] p-3 transition-shadow",
          isStreaming && "w-iris-ring"
        )}
      >
        <FloatingPortal
          open={openMenu === "mention" || openMenu === "slash"}
          anchorRef={sheetRef}
          onClose={() => setOpenMenu(null)}
          placement="top-start"
          minWidth={320}
          role="listbox"
          className="p-1.5"
        >
          <div className="px-2.5 py-1 text-[11px] font-medium text-fg-muted">
            {openMenu === "mention" ? "引用上下文文件 (@)" : "快捷工作流指令 (/)"}
          </div>
          {openMenu === "mention" ? (
            filteredMentions.length === 0 ? (
              <div className="px-2.5 py-2 text-[12px] text-fg-muted">无匹配文件</div>
            ) : (
              filteredMentions.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  role="option"
                  aria-selected={idx === menuIndex}
                  onMouseEnter={() => setMenuIndex(idx)}
                  onClick={() => insertToken(`@${m.label}`)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2.5 py-1.5 text-left text-[12.5px]",
                    idx === menuIndex ? "bg-fill" : "hover:bg-fill"
                  )}
                >
                  <span className="font-mono font-medium text-fg">@{m.label}</span>
                  {m.meta && <span className="truncate text-[11px] text-fg-muted">{m.meta}</span>}
                </button>
              ))
            )
          ) : filteredCommands.length === 0 ? (
            <div className="px-2.5 py-2 text-[12px] text-fg-muted">无匹配指令</div>
          ) : (
            filteredCommands.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                role="option"
                aria-selected={idx === menuIndex}
                onMouseEnter={() => setMenuIndex(idx)}
                onClick={() => insertToken(c.command)}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2.5 py-1.5 text-left text-[12.5px]",
                  idx === menuIndex ? "bg-fill" : "hover:bg-fill"
                )}
              >
                <span className="font-mono font-medium text-accent-soft-fg">{c.command}</span>
                <span className="truncate text-[11px] text-fg-muted">{c.description}</span>
              </button>
            ))
          )}
        </FloatingPortal>

        {queued.length > 0 && (
          <div className="mb-2 flex flex-col gap-1">
            {queued.map((q) => (
              <div
                key={q.id}
                className="flex items-center justify-between gap-2 rounded-[8px] bg-fill px-3 py-1.5 text-[12px] text-fg-secondary"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Layers className="size-3.5 shrink-0 text-accent" />
                  <span className="truncate">队列：{q.text}</span>
                </span>
                {onRemoveQueued && (
                  <button
                    type="button"
                    aria-label="移除队列"
                    onClick={() => onRemoveQueued(q.id)}
                    className="cursor-pointer rounded-full p-0.5 text-fg-muted hover:bg-fill-hover hover:text-fg"
                  >
                    <Xmark className="size-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {attachments.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-1.5 px-1">
            {attachments.map((a) => (
              <span
                key={a.id}
                className="inline-flex items-center gap-1.5 rounded-[8px] bg-fill py-1 pr-2 pl-2.5 text-[12px] text-fg"
              >
                <FileCode className="size-3.5 text-accent" />
                <span className="max-w-[180px] truncate font-medium">{a.name}</span>
                {a.meta && <span className="text-fg-muted">{a.meta}</span>}
                {onRemoveAttachment && (
                  <button
                    type="button"
                    aria-label={`移除 ${a.name}`}
                    onClick={() => onRemoveAttachment(a.id)}
                    className="ml-0.5 cursor-pointer rounded-full p-0.5 text-fg-muted hover:bg-fill-hover hover:text-fg"
                  >
                    <Xmark className="size-3" />
                  </button>
                )}
              </span>
            ))}
          </div>
        )}

        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            isStreaming
              ? "继续补充下一条指令，发送后将自动加入队列…"
              : status === "awaiting"
                ? "等待上方审批确认，也可以先写下一条指令…"
                : placeholder
          }
          aria-label="发送给智能体的消息"
          className="block max-h-40 w-full resize-none bg-transparent px-1.5 py-1 text-[14px] leading-[21px] text-fg placeholder:text-fg-muted focus:outline-none"
        />

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onAddAttachment}
              aria-label="添加上下文文件"
              title="添加上下文文件"
              className="flex size-8 cursor-pointer items-center justify-center rounded-[8px] bg-fill text-fg-secondary transition-colors hover:bg-fill-hover hover:text-fg"
            >
              {attachments.length > 0 ? (
                <Paperclip className="size-3.5" />
              ) : (
                <Plus className="size-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === "mention" ? null : "mention"))}
              className="hidden h-8 cursor-pointer items-center rounded-[8px] bg-fill px-2 font-mono text-[12px] font-medium text-fg-secondary transition-colors hover:bg-fill-hover hover:text-fg sm:inline-flex"
            >
              @
            </button>

            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === "slash" ? null : "slash"))}
              className="hidden h-8 cursor-pointer items-center rounded-[8px] bg-fill px-2 font-mono text-[12px] font-medium text-fg-secondary transition-colors hover:bg-fill-hover hover:text-fg sm:inline-flex"
            >
              /
            </button>

            <div className="relative">
              <button
                ref={permissionBtnRef}
                type="button"
                aria-expanded={openMenu === "permission"}
                onClick={() => setOpenMenu((m) => (m === "permission" ? null : "permission"))}
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[8px] bg-fill px-2.5 text-[12.5px] font-medium text-fg-secondary transition-colors hover:bg-fill-hover hover:text-fg"
              >
                <Shield className="size-3.5 text-fg-muted" />
                <span>{permissionLabels[permission].label}</span>
                <ChevronDown className="size-3 text-fg-muted" />
              </button>

              <FloatingPortal
                open={openMenu === "permission"}
                anchorRef={permissionBtnRef}
                onClose={() => setOpenMenu(null)}
                placement="top-start"
                minWidth={256}
                className="rounded-[14px] p-1.5"
              >
                {(Object.keys(permissionLabels) as PermissionMode[]).map((mode) => {
                  const active = permission === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        onPermissionChange(mode);
                        setOpenMenu(null);
                      }}
                      className={cn(
                        "flex w-full cursor-pointer items-start justify-between gap-2 rounded-[8px] px-2.5 py-2 text-left transition-colors",
                        active ? "bg-fill" : "hover:bg-fill"
                      )}
                    >
                      <div>
                        <div className="text-[13px] font-medium text-fg">
                          {permissionLabels[mode].label}
                        </div>
                        <div className="text-[11.5px] text-fg-secondary">
                          {permissionLabels[mode].desc}
                        </div>
                      </div>
                      {active && <Check className="mt-0.5 size-3.5 shrink-0 text-accent" />}
                    </button>
                  );
                })}
              </FloatingPortal>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="relative">
              <button
                ref={modelBtnRef}
                type="button"
                aria-expanded={openMenu === "model"}
                onClick={() => setOpenMenu((m) => (m === "model" ? null : "model"))}
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[8px] px-2.5 text-[12.5px] font-medium text-fg-secondary transition-colors hover:bg-fill hover:text-fg"
              >
                <span className="max-w-[116px] truncate sm:max-w-[140px]">
                  {activeModel?.name}
                </span>
                <span className="hidden shrink-0 whitespace-nowrap rounded-[6px] bg-fill px-1.5 py-0.5 text-[11px] text-fg-muted sm:inline-flex">
                  {effortLabels[effort]}
                </span>
                <ChevronDown className="size-3 text-fg-muted" />
              </button>

              <FloatingPortal
                open={openMenu === "model"}
                anchorRef={modelBtnRef}
                onClose={() => setOpenMenu(null)}
                placement="top-end"
                minWidth={288}
                className="rounded-[14px] p-2"
              >
                <div className="px-2 pb-1.5 text-[11.5px] font-medium text-fg-muted">模型选择</div>
                <div className="flex flex-col gap-0.5">
                  {models.map((m) => {
                    const active = m.id === selectedModel;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onModelChange(m.id)}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-left transition-colors",
                          active ? "bg-fill" : "hover:bg-fill"
                        )}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-[13px] font-medium text-fg">
                            <span className="truncate">{m.name}</span>
                            {m.badge && (
                              <span className="rounded-[6px] bg-fill px-1.5 py-0.5 text-[11px] text-fg-secondary">
                                {m.badge}
                              </span>
                            )}
                          </div>
                          <div className="text-[11.5px] text-fg-muted">{m.provider}</div>
                        </div>
                        {active && <Check className="size-3.5 shrink-0 text-accent" />}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2 border-t border-separator pt-2">
                  <div className="mb-1.5 flex items-center gap-1.5 px-2 text-[11.5px] font-medium text-fg-muted">
                    <Sliders className="size-3" />
                    <span>推理深度</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1 rounded-[8px] bg-fill p-0.5">
                    {(["fast", "balanced", "deep"] as EffortLevel[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => onEffortChange(lvl)}
                        className={cn(
                          "h-7 cursor-pointer rounded-[6px] text-[12px] font-medium transition-[background-color,color,box-shadow] duration-[var(--w-dur-fast)]",
                          effort === lvl
                            ? "bg-surface text-fg shadow-thumb"
                            : "text-fg-secondary hover:text-fg"
                        )}
                      >
                        {effortLabels[lvl]}
                      </button>
                    ))}
                  </div>
                </div>
              </FloatingPortal>
            </div>

            {isStreaming && !hasText ? (
              <button
                type="button"
                onClick={onStop}
                aria-label="停止生成"
                className="flex size-8 cursor-pointer items-center justify-center rounded-[8px] bg-fg text-surface transition-transform active:scale-95"
              >
                <SquareFill className="size-3" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!hasText}
                onClick={onSubmit}
                aria-label={isStreaming ? "加入发送队列" : "发送消息"}
                title={isStreaming ? "加入发送队列" : "发送消息"}
                className={cn(
                  "flex size-8 items-center justify-center rounded-[8px] transition-[background-color,color,transform] duration-[var(--w-dur-fast)]",
                  hasText
                    ? "cursor-pointer bg-accent text-accent-fg hover:bg-accent-hover active:scale-95"
                    : "cursor-not-allowed bg-fill text-fg-muted"
                )}
              >
                <ArrowUp className="size-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
