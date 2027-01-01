import { useMemo, useState } from "react";
import {
  Check,
  Code,
  Database,
  FileCode,
  Folder,
  LayoutSideContent,
  LayoutSideContentLeft,
  LayoutSplitRows,
  Play,
  Plus,
  Sparkles,
  Terminal,
  Xmark,
} from "@gravity-ui/icons";
import {
  CommandDialog,
  ContextMenu,
  CopyButton,
  StatusDot,
  cn,
  toast,
  type CommandItem,
} from "@washi/web/core";
import {
  StreamingMarkdown,
  useWashiChat,
} from "@washi/web/ai";
import {
  ActivityRail,
  ShortcutBadge,
  SplitPane,
  StatusBar,
  WindowTitlebar,
  WorkbenchTabs,
  useGlobalShortcut,
} from "@washi/pc";

/* ==========================================================================
 * 1. agent-desktop-studio · Washi IDE · 原生桌面 AI 研发工作台 (Cursor / Zed 风格)
 * ========================================================================== */

interface WorkspaceFile {
  id: string;
  path: string;
  name: string;
  git?: "M" | "A";
  lang: string;
  lines: Array<{ num: number; kind?: "add" | "del" | "ctx"; text: string }>;
}

const INITIAL_FILES: WorkspaceFile[] = [
  {
    id: "sanitize",
    path: "packages / core / src / sanitize.ts",
    name: "sanitize.ts",
    git: "M",
    lang: "TypeScript",
    lines: [
      { num: 14, kind: "ctx", text: "const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);" },
      { num: 15, kind: "ctx", text: "" },
      { num: 16, kind: "ctx", text: "export function sanitizeHref(rawUrl: string): string | null {" },
      { num: 17, kind: "ctx", text: "  const trimmed = rawUrl.trim();" },
      { num: 18, kind: "ctx", text: "  if (!trimmed) return null;" },
      { num: 19, kind: "del", text: "  if (trimmed.startsWith('//')) return null;" },
      { num: 19, kind: "add", text: "  if (/[\\u0000-\\u001F\\u007F]/.test(trimmed)) return null;" },
      { num: 20, kind: "add", text: "  if (trimmed.startsWith('//') || trimmed.startsWith('\\\\') || trimmed.startsWith('/\\\\')) {" },
      { num: 21, kind: "add", text: "    return null;" },
      { num: 22, kind: "add", text: "  }" },
      { num: 23, kind: "ctx", text: "  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return trimmed;" },
      { num: 24, kind: "ctx", text: "  try {" },
      { num: 25, kind: "ctx", text: "    const parsed = new URL(trimmed);" },
      { num: 26, kind: "ctx", text: "    return SAFE_PROTOCOLS.has(parsed.protocol) ? parsed.href : null;" },
      { num: 27, kind: "ctx", text: "  } catch { return null; }" },
      { num: 28, kind: "ctx", text: "}" },
    ],
  },
  {
    id: "datatable",
    path: "packages / web / src / DataTable.tsx",
    name: "DataTable.tsx",
    git: "M",
    lang: "TypeScript React",
    lines: [
      { num: 1, kind: "ctx", text: '"use client";' },
      { num: 2, kind: "ctx", text: "import { useMemo, useState } from 'react';" },
      { num: 3, kind: "ctx", text: "import { useReactTable, getCoreRowModel } from '@tanstack/react-table';" },
      { num: 4, kind: "ctx", text: "" },
      { num: 5, kind: "add", text: "export interface DataTableEditableSpec<T> {" },
      { num: 6, kind: "add", text: "  type?: 'text' | 'number' | 'select';" },
      { num: 7, kind: "add", text: "  getValue: (row: T) => string | number;" },
      { num: 8, kind: "add", text: "  onCommit: (row: T, nextValue: string) => void;" },
      { num: 9, kind: "add", text: "}" },
      { num: 10, kind: "ctx", text: "" },
      { num: 11, kind: "ctx", text: "// Column resize + inline cell editing + summary tfoot enabled" },
    ],
  },
  {
    id: "tokens",
    path: "packages / tokens / src / tokens.ts",
    name: "tokens.ts",
    lang: "TypeScript",
    lines: [
      { num: 1, kind: "ctx", text: "export const semanticVars = {" },
      { num: 2, kind: "ctx", text: "  accent: 'var(--w-accent)'," },
      { num: 3, kind: "ctx", text: "  accentHover: 'var(--w-accent-hover)'," },
      { num: 4, kind: "ctx", text: "  canvas: 'var(--w-canvas)'," },
      { num: 5, kind: "ctx", text: "  surface: 'var(--w-surface)'," },
      { num: 6, kind: "ctx", text: "  fg: 'var(--w-fg)'," },
      { num: 7, kind: "ctx", text: "  border: 'var(--w-border)'," },
      { num: 8, kind: "ctx", text: "} as const;" },
    ],
  },
];

export function AgentDesktopStudioView({ isThumb = false }: { isThumb?: boolean }) {
  const [rail, setRail] = useState("files");
  const [showExplorer, setShowExplorer] = useState(true);
  const [showTerminal, setShowTerminal] = useState(true);
  const [showAgent, setShowAgent] = useState(true);
  const [termTab, setTermTab] = useState<"terminal" | "problems" | "output">("terminal");
  const [files, setFiles] = useState<WorkspaceFile[]>(INITIAL_FILES);
  const [openTabs, setOpenTabs] = useState([
    { id: "sanitize", title: "sanitize.ts", dirty: true },
    { id: "datatable", title: "DataTable.tsx" },
  ]);
  const [activeTabId, setActiveTabId] = useState("sanitize");
  const [patchApplied, setPatchApplied] = useState(false);
  const [draftPrompt, setDraftPrompt] = useState("");
  const [termInput, setTermInput] = useState("");
  const [termLogs, setTermLogs] = useState([
    "$ pnpm test tests/washi.test.tsx",
    " ✓ tests/washi.test.tsx (43 tests) 8.4s",
    " ✓ tests/a11y.test.tsx (WCAG 2.1 · 0 violations)",
    " ✓ packages/core/src/sanitize.ts · 100% branch coverage",
  ]);
  const [cmdOpen, setCmdOpen] = useState(false);

  const activeFile = useMemo(
    () => files.find((f) => f.id === activeTabId) ?? files[0],
    [files, activeTabId]
  );

  const openFile = (fileId: string) => {
    const f = files.find((item) => item.id === fileId);
    if (!f) return;
    if (!openTabs.some((t) => t.id === fileId)) {
      setOpenTabs((prev) => [...prev, { id: f.id, title: f.name, dirty: Boolean(f.git) }]);
    }
    setActiveTabId(fileId);
  };

  const applyPatch = () => {
    setPatchApplied(true);
    setFiles((prev) =>
      prev.map((f) =>
        f.id === "sanitize"
          ? {
              ...f,
              git: undefined,
              lines: f.lines
                .filter((l) => l.kind !== "del")
                .map((l) => ({ ...l, kind: "ctx" as const })),
            }
          : f
      )
    );
    setOpenTabs((prev) => prev.map((t) => (t.id === "sanitize" ? { ...t, dirty: false } : t)));
    setTermLogs((prev) => [
      ...prev,
      "$ git apply sanitize-href.patch && pnpm test",
      " ✓ Patch applied cleanly · 43/43 tests passed (0.9s)",
    ]);
    toast.success("已应用补丁并通过全部回归单测");
  };

  const runTerminalCmd = () => {
    const cmd = termInput.trim();
    if (!cmd) return;
    setTermLogs((prev) => [...prev, `$ ${cmd}`, ` ✓ exited with code 0 (124ms)`]);
    setTermInput("");
  };

  const chat = useWashiChat({
    initialMessages: [
      {
        id: "u-init",
        role: "user",
        text: "审查 `sanitizeHref` 是否存在协议相对路径绕过与控制字符注入，并给出最小补丁。",
        reasoning: [],
        tools: [],
        sources: [],
      },
      {
        id: "a-init",
        role: "assistant",
        text: `已在 \`packages/core/src/sanitize.ts\` 定位 2 处安全边界并生成行内 Diff：

1. 拦截 ASCII 控制字符 \`\\u0000-\\u001F\` 与 \`\\u007F\`。
2. 拦截 WHATWG 归一化绕过 \`\\\\\` 与 \`/\\\\\`。

点击左侧编辑器顶部或下方 **Accept Diff** 即可直接落盘并复跑单测。`,
        reasoning: [
          "读取 packages/core/src/sanitize.ts:14-28",
          "比对 WHATWG URL Standard 路径归一化边界",
        ],
        tools: [
          { id: "t1", name: "read_file", input: "packages/core/src/sanitize.ts", status: "success", output: "28 lines" },
          { id: "t2", name: "vitest", input: "tests/washi.test.tsx", status: "success", output: "43/43 passed" },
        ],
        sources: [],
      },
    ],
    transport: async ({ prompt, appendReasoning, upsertTool, appendText, signal }) => {
      const toolId = `t-${Date.now()}`;
      appendReasoning(`扫描工作区符号：「${prompt}」`);
      upsertTool({ id: toolId, name: "workspace_check", input: prompt, status: "running" });
      await new Promise((r) => setTimeout(r, isThumb ? 10 : 160));
      if (signal.aborted) return;
      upsertTool({ id: toolId, name: "workspace_check", input: prompt, status: "success", output: "0 issues" });
      appendText(`已核查 **${prompt}**：类型检查与 WCAG AA 对比度全部通过，无新增回归风险。`);
    },
  });

  useGlobalShortcut("Mod+K", () => setCmdOpen((o) => !o), { enabled: !isThumb });
  useGlobalShortcut("Mod+B", () => setShowExplorer((v) => !v), { enabled: !isThumb });
  useGlobalShortcut("Mod+J", () => setShowTerminal((v) => !v), { enabled: !isThumb });
  useGlobalShortcut("Mod+I", () => setShowAgent((v) => !v), { enabled: !isThumb });

  const commandItems: CommandItem[] = useMemo(
    () => [
      ...files.map((f) => ({
        id: `open-${f.id}`,
        group: "打开文件",
        label: f.name,
        hint: f.path,
        onSelect: () => openFile(f.id),
      })),
      { id: "toggle-term", group: "视图", label: "切换集成终端 (⌘J)", onSelect: () => setShowTerminal((v) => !v) },
      { id: "toggle-agent", group: "视图", label: "切换 Agent 面板 (⌘I)", onSelect: () => setShowAgent((v) => !v) },
    ],
    [files]
  );

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-surface text-fg">
      {/* Unified Native 38px Desktop Titlebar (Traffic lights + Branch + Omnibox + Layout Toggles) */}
      <WindowTitlebar
        title="washi"
        subtitle="main"
        platform="macos"
        onSearchClick={() => setCmdOpen(true)}
        searchPlaceholder="搜索文件、符号或命令…"
        rightSlot={
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              title="切换左侧资源管理器 (⌘B)"
              aria-label="切换左侧资源管理器"
              onClick={() => setShowExplorer((v) => !v)}
              className={cn(
                "flex size-6.5 cursor-pointer items-center justify-center rounded-[var(--w-radius-xs)] transition-colors",
                showExplorer ? "bg-surface text-fg shadow-field" : "text-fg-muted hover:bg-fill hover:text-fg"
              )}
            >
              <LayoutSideContentLeft className="size-3.5" />
            </button>
            <button
              type="button"
              title="切换底部集成终端 (⌘J)"
              aria-label="切换底部集成终端"
              onClick={() => setShowTerminal((v) => !v)}
              className={cn(
                "flex size-6.5 cursor-pointer items-center justify-center rounded-[var(--w-radius-xs)] transition-colors",
                showTerminal ? "bg-surface text-fg shadow-field" : "text-fg-muted hover:bg-fill hover:text-fg"
              )}
            >
              <LayoutSplitRows className="size-3.5" />
            </button>
            <button
              type="button"
              title="切换右侧 Agent 面板 (⌘I)"
              aria-label="切换右侧 Agent 面板"
              onClick={() => setShowAgent((v) => !v)}
              className={cn(
                "flex size-6.5 cursor-pointer items-center justify-center rounded-[var(--w-radius-xs)] transition-colors",
                showAgent ? "bg-surface text-fg shadow-field" : "text-fg-muted hover:bg-fill hover:text-fg"
              )}
            >
              <LayoutSideContent className="size-3.5" />
            </button>
          </div>
        }
      />

      {/* Flush Edge-to-Edge Native IDE Workspace (Zero floating web cards) */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <ActivityRail
          activeId={rail}
          onChange={(next) => {
            setRail(next);
            setShowExplorer(true);
            if (next === "agent") setShowAgent(true);
          }}
          items={[
            { id: "files", label: "资源管理器", icon: <Folder /> },
            { id: "git", label: "源代码管理", icon: <Code />, badge: files.filter((f) => f.git).length || undefined },
            { id: "agent", label: "Agent 协同", icon: <Sparkles /> },
          ]}
        />

        {/* Collapsible Left Native Sidebar */}
        {showExplorer && !isThumb && (
          <aside className="hidden w-[204px] shrink-0 flex-col border-r border-border bg-surface-muted/45 select-none lg:flex">
            <div className="flex h-8 shrink-0 items-center justify-between border-b border-separator px-3">
              <span className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-fg-muted uppercase">
                {rail === "git" ? "CHANGES" : "EXPLORER"}
              </span>
              <span className="font-mono text-[10.5px] text-fg-muted">washi</span>
            </div>

            <div className="flex flex-1 flex-col overflow-y-auto py-1.5">
              <div className="px-3 py-1 font-mono text-[10.5px] font-medium text-fg-muted">
                packages/
              </div>
              {files
                .filter((f) => (rail === "git" ? Boolean(f.git) : true))
                .map((f) => {
                  const selected = f.id === activeTabId;
                  return (
                    <ContextMenu
                      key={f.id}
                      sections={[
                        {
                          id: "file-ops",
                          items: [
                            { id: "open", label: "在编辑器打开", onSelect: () => openFile(f.id) },
                            {
                              id: "copy-path",
                              label: "复制相对路径",
                              onSelect: () => {
                                navigator.clipboard?.writeText(f.path.replace(/\s*\/\s*/g, "/")).catch(() => {});
                                toast.info(`已复制 ${f.name} 路径`);
                              },
                            },
                          ],
                        },
                      ]}
                    >
                      <button
                        type="button"
                        onClick={() => openFile(f.id)}
                        className={cn(
                          "flex h-[26px] w-full cursor-pointer items-center justify-between gap-2 px-3 text-left text-[12px] transition-colors",
                          selected
                            ? "bg-accent-soft font-medium text-accent-soft-fg"
                            : "text-fg-secondary hover:bg-surface/70 hover:text-fg"
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-1.5">
                          <FileCode className="size-3.5 shrink-0 opacity-70" />
                          <span className="truncate font-mono text-[11.5px]">{f.name}</span>
                        </span>
                        {f.git && (
                          <span
                            className={cn(
                              "shrink-0 font-mono text-[10.5px] font-semibold",
                              f.git === "M" ? "text-warning-fg" : "text-success-fg"
                            )}
                          >
                            {f.git}
                          </span>
                        )}
                      </button>
                    </ContextMenu>
                  );
                })}
            </div>
          </aside>
        )}

        {/* Center Editor + Right Native Agent Pane */}
        <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
          {showAgent ? (
            <SplitPane
              className="h-full"
              defaultLeftPercent={62}
              minLeftPercent={42}
              maxLeftPercent={75}
              left={
                <div className="flex h-full min-h-0 flex-col bg-surface">
                  <WorkbenchTabs
                    tabs={openTabs}
                    activeId={activeTabId}
                    onSelect={setActiveTabId}
                    onClose={(id) => {
                      if (openTabs.length <= 1) return;
                      const next = openTabs.filter((t) => t.id !== id);
                      setOpenTabs(next);
                      if (activeTabId === id) setActiveTabId(next[0].id);
                    }}
                    onNewTab={() => openFile("tokens")}
                  />

                  {/* Native Breadcrumb + Inline Diff Action Strip */}
                  <div className="flex h-7 shrink-0 items-center justify-between border-b border-separator bg-surface px-3 text-[11.5px]">
                    <span className="truncate font-mono text-fg-muted">{activeFile.path}</span>
                    {activeFile.id === "sanitize" && !patchApplied && (
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="font-mono text-[11px] text-success-fg">+4</span>
                        <span className="font-mono text-[11px] text-danger-fg">-1</span>
                        <button
                          type="button"
                          onClick={applyPatch}
                          className="inline-flex h-5 cursor-pointer items-center gap-1 rounded-[var(--w-radius-xs)] bg-accent px-2 text-[11px] font-medium text-accent-fg hover:bg-accent-hover"
                        >
                          <Check className="size-3" />
                          <span>Accept Diff</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Flush Line-Numbered Code / Diff Canvas */}
                  <div className="min-h-0 flex-1 overflow-auto bg-surface py-1.5 font-mono text-[12px] leading-[20px]">
                    {activeFile.lines.map((line, idx) => (
                      <div
                        key={`${line.num}-${idx}`}
                        className={cn(
                          "flex min-w-max items-stretch px-2",
                          line.kind === "add" && "bg-success-soft/65",
                          line.kind === "del" && "bg-danger-soft/65"
                        )}
                      >
                        <span className="w-num w-9 shrink-0 pr-3 text-right text-[11px] text-fg-muted select-none">
                          {line.num}
                        </span>
                        <span
                          className={cn(
                            "w-4 shrink-0 text-center select-none",
                            line.kind === "add"
                              ? "text-success-fg"
                              : line.kind === "del"
                                ? "text-danger-fg"
                                : "text-transparent"
                          )}
                        >
                          {line.kind === "add" ? "+" : line.kind === "del" ? "-" : " "}
                        </span>
                        <span className="whitespace-pre text-fg">{line.text}</span>
                      </div>
                    ))}
                  </div>

                  {/* Collapsible Native Integrated Terminal */}
                  {showTerminal && (
                    <div className="flex h-[142px] shrink-0 flex-col border-t border-border bg-surface-muted/35">
                      <div className="flex h-7 shrink-0 items-center justify-between border-b border-separator px-2.5 text-[11px]">
                        <div className="flex items-center gap-3">
                          {(
                            [
                              { id: "terminal", label: "TERMINAL" },
                              { id: "problems", label: "PROBLEMS (0)" },
                              { id: "output", label: "OUTPUT" },
                            ] as const
                          ).map((t) => (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setTermTab(t.id)}
                              className={cn(
                                "h-7 cursor-pointer border-b-2 font-mono text-[10.5px] font-medium transition-colors",
                                termTab === t.id
                                  ? "border-accent text-fg"
                                  : "border-transparent text-fg-muted hover:text-fg"
                              )}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          aria-label="隐藏终端"
                          onClick={() => setShowTerminal(false)}
                          className="cursor-pointer rounded-[var(--w-radius-xs)] p-0.5 text-fg-muted hover:bg-fill hover:text-fg"
                        >
                          <Xmark className="size-3" />
                        </button>
                      </div>

                      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-1.5 font-mono text-[11.5px] leading-[18px]">
                        {termTab === "problems" ? (
                          <span className="text-fg-muted">No problems have been detected in the workspace.</span>
                        ) : (
                          <>
                            {termLogs.map((l, i) => (
                              <div
                                key={i}
                                className={cn(
                                  l.startsWith("$")
                                    ? "font-medium text-fg"
                                    : l.includes("✓")
                                      ? "text-success-fg"
                                      : "text-fg-secondary"
                                )}
                              >
                                {l}
                              </div>
                            ))}
                            <div className="mt-1 flex items-center gap-1.5">
                              <span className="text-accent">$</span>
                              <input
                                value={termInput}
                                onChange={(e) => setTermInput(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") runTerminalCmd();
                                }}
                                placeholder="输入命令后回车执行（如 pnpm typecheck）…"
                                className="w-full bg-transparent font-mono text-[11.5px] text-fg placeholder:text-fg-muted focus:outline-none"
                              />
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              }
              right={
                <div className="flex h-full min-h-0 flex-col bg-surface">
                  {/* Compact Native Agent Pane Header */}
                  <div className="flex h-8 shrink-0 items-center justify-between border-b border-border bg-surface-muted/40 px-3">
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="size-3.5 text-accent" />
                      <span className="text-[12px] font-semibold text-fg">Agent</span>
                      <span className="font-mono text-[10.5px] text-fg-muted">Gemini 3 Pro</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => chat.clear()}
                      className="flex h-5 cursor-pointer items-center gap-1 rounded-[var(--w-radius-xs)] px-1.5 text-[11px] text-fg-secondary hover:bg-fill hover:text-fg"
                    >
                      <Plus className="size-3" />
                      <span>新会话</span>
                    </button>
                  </div>

                  {/* Dense Native Thread */}
                  <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3 text-[12.5px]">
                    {chat.messages.map((msg) => (
                      <div key={msg.id} className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between text-[11px] text-fg-muted">
                          <span className="font-semibold text-fg">
                            {msg.role === "user" ? "You" : "Agent"}
                          </span>
                          {msg.role === "assistant" && (
                            <span className="font-mono text-[10.5px]">2 tools · 1.2s</span>
                          )}
                        </div>
                        {msg.tools.length > 0 && (
                          <div className="flex flex-col gap-1 border-l-2 border-border pl-2.5 font-mono text-[11px] text-fg-muted">
                            {msg.tools.map((t) => (
                              <div key={t.id} className="flex items-center justify-between gap-2">
                                <span className="truncate">
                                  {t.name}({t.input})
                                </span>
                                <span className="shrink-0 text-success-fg">{t.output}</span>
                              </div>
                            ))}
                          </div>
                        )}
                        <div
                          className={cn(
                            "rounded-[var(--w-radius-sm)] text-[12.5px] leading-[19px]",
                            msg.role === "user"
                              ? "border border-border bg-surface-muted/60 px-2.5 py-2 text-fg"
                              : "text-fg-secondary"
                          )}
                        >
                          {msg.role === "user" ? (
                            msg.text
                          ) : (
                            <StreamingMarkdown content={msg.text} streaming={chat.status === "streaming"} />
                          )}
                        </div>
                      </div>
                    ))}

                    {/* Compact Native Hunk Review Action Strip */}
                    <div className="flex items-center justify-between rounded-[var(--w-radius-sm)] border border-border bg-surface-muted/50 px-2.5 py-2">
                      <div className="flex flex-col">
                        <span className="font-mono text-[11.5px] font-medium text-fg">
                          sanitize.ts
                        </span>
                        <span className="text-[11px] text-fg-muted">
                          {patchApplied ? "补丁已应用并验证通过" : "+4 -1 · 待审阅"}
                        </span>
                      </div>
                      {!patchApplied ? (
                        <button
                          type="button"
                          onClick={applyPatch}
                          className="h-6 cursor-pointer rounded-[var(--w-radius-xs)] border border-border-strong bg-surface px-2.5 text-[11.5px] font-medium text-fg hover:bg-surface-muted"
                        >
                          Accept
                        </button>
                      ) : (
                        <StatusDot tone="success" label="Applied" />
                      )}
                    </div>
                  </div>

                  {/* Flush Docked Native Composer */}
                  <div className="shrink-0 border-t border-border bg-surface-muted/30 p-2.5">
                    <textarea
                      rows={2}
                      value={draftPrompt}
                      onChange={(e) => setDraftPrompt(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          if (!draftPrompt.trim()) return;
                          const next = draftPrompt.trim();
                          setDraftPrompt("");
                          chat.send(next);
                        }
                      }}
                      placeholder="输入指令，按 Enter 发送（@引用文件）…"
                      className="w-full resize-none rounded-[var(--w-radius-sm)] border border-border bg-surface px-2.5 py-1.5 text-[12px] text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
                    />
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-fg-muted">
                      <span className="font-mono">Context 32% · Ask</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (!draftPrompt.trim()) return;
                          const next = draftPrompt.trim();
                          setDraftPrompt("");
                          chat.send(next);
                        }}
                        className="h-6 cursor-pointer rounded-[var(--w-radius-xs)] bg-accent px-2.5 text-[11.5px] font-medium text-accent-fg hover:bg-accent-hover"
                      >
                        发送
                      </button>
                    </div>
                  </div>
                </div>
              }
            />
          ) : (
            <div className="flex h-full items-center justify-center text-[12.5px] text-fg-muted">
              按 ⌘I 重新打开 Agent 面板
            </div>
          )}
        </div>
      </div>

      {/* Native 22px Telemetry StatusBar */}
      <StatusBar
        statusTone="success"
        statusLabel="main"
        leftItems={[
          <span key="err">0 errors</span>,
          <span key="mcp">MCP 10 tools</span>,
        ]}
        rightItems={[
          <span key="pos">Ln 19, Col 42</span>,
          <span key="lang">{activeFile.lang}</span>,
          <ShortcutBadge key="k" keys={["⌘", "K"]} />,
        ]}
      />

      {!isThumb && (
        <CommandDialog
          open={cmdOpen}
          onOpenChange={setCmdOpen}
          items={commandItems}
          placeholder="搜索工作区文件或 IDE 命令…"
        />
      )}
    </div>
  );
}

/* ==========================================================================
 * 2. desktop-db-studio · Quarry SQL · 原生跨端数据库客户端 (TablePlus / DataGrip 风格)
 * ========================================================================== */

interface DbColumnMeta {
  key: string;
  name: string;
  sqlType: string;
  align?: "left" | "right";
}

interface DbTablePreset {
  id: string;
  table: string;
  rowCount: number;
  sql: string;
  elapsedMs: number;
  columns: DbColumnMeta[];
  rows: Array<Record<string, string>>;
}

const DB_PRESETS: Record<string, DbTablePreset> = {
  "tbl-water": {
    id: "tbl-water",
    table: "dwd_hydro_waterlevel",
    rowCount: 1842900,
    elapsedMs: 18,
    sql: `SELECT station_code, basin_name, water_level_m, flow_rate_cms, collected_at
FROM public.dwd_hydro_waterlevel
WHERE collected_at >= NOW() - INTERVAL '1 hour'
ORDER BY water_level_m DESC
LIMIT 50;`,
    columns: [
      { key: "station_code", name: "station_code", sqlType: "varchar(32)" },
      { key: "basin_name", name: "basin_name", sqlType: "varchar(64)" },
      { key: "water_level_m", name: "water_level_m", sqlType: "numeric(8,3)", align: "right" },
      { key: "flow_rate_cms", name: "flow_rate_cms", sqlType: "numeric(10,2)", align: "right" },
      { key: "collected_at", name: "collected_at", sqlType: "timestamptz", align: "right" },
    ],
    rows: [
      { id: "1", station_code: "ST-HZ-014", basin_name: "太湖流域东区", water_level_m: "4.285", flow_rate_cms: "312.40", collected_at: "2027-01-01 08:48:10" },
      { id: "2", station_code: "ST-NJ-008", basin_name: "长江下游干流", water_level_m: "6.912", flow_rate_cms: "28410.00", collected_at: "2027-01-01 08:48:05" },
      { id: "3", station_code: "ST-SZ-022", basin_name: "阳澄淀泖区", water_level_m: "3.410", flow_rate_cms: "148.20", collected_at: "2027-01-01 08:47:58" },
      { id: "4", station_code: "ST-WX-005", basin_name: "运河主干断面", water_level_m: "3.890", flow_rate_cms: "205.60", collected_at: "2027-01-01 08:47:52" },
    ],
  },
  "tbl-stations": {
    id: "tbl-stations",
    table: "dim_station_registry",
    rowCount: 412,
    elapsedMs: 9,
    sql: `SELECT station_code, station_name, protocol, health_status, updated_at
FROM public.dim_station_registry
WHERE active = TRUE
ORDER BY station_code;`,
    columns: [
      { key: "station_code", name: "station_code", sqlType: "varchar(32)" },
      { key: "station_name", name: "station_name", sqlType: "varchar(64)" },
      { key: "protocol", name: "protocol", sqlType: "varchar(24)" },
      { key: "health_status", name: "health_status", sqlType: "varchar(16)" },
      { key: "updated_at", name: "updated_at", sqlType: "date", align: "right" },
    ],
    rows: [
      { id: "1", station_code: "ST-HZ-014", station_name: "湖州东苕溪站", protocol: "SL651-2014", health_status: "ONLINE", updated_at: "2026-12-29" },
      { id: "2", station_code: "ST-NJ-008", station_name: "南京大通监测站", protocol: "MQTT-TLS", health_status: "ONLINE", updated_at: "2026-12-29" },
      { id: "3", station_code: "ST-SZ-022", station_name: "苏州昆山闸口站", protocol: "SL651-2014", health_status: "CALIBRATING", updated_at: "2026-12-30" },
    ],
  },
  "tbl-audit": {
    id: "tbl-audit",
    table: "sec_audit_events",
    rowCount: 98420,
    elapsedMs: 14,
    sql: `SELECT event_id, actor, action, source_ip, created_at
FROM public.sec_audit_events
ORDER BY created_at DESC
LIMIT 20;`,
    columns: [
      { key: "event_id", name: "event_id", sqlType: "varchar(24)" },
      { key: "actor", name: "actor", sqlType: "varchar(32)" },
      { key: "action", name: "action", sqlType: "varchar(32)" },
      { key: "source_ip", name: "source_ip", sqlType: "inet" },
      { key: "created_at", name: "created_at", sqlType: "timestamptz", align: "right" },
    ],
    rows: [
      { id: "1", event_id: "EVT-9902", actor: "zhouya", action: "GRANT_ROLE", source_ip: "10.16.2.18", created_at: "2027-01-01 08:44:10" },
      { id: "2", event_id: "EVT-9901", actor: "sujy", action: "EXPORT_AUDIT", source_ip: "10.16.5.90", created_at: "2027-01-01 08:21:05" },
      { id: "3", event_id: "EVT-9900", actor: "chenzy", action: "WEBAUTHN_OK", source_ip: "10.16.2.44", created_at: "2027-01-01 07:55:31" },
    ],
  },
};

export function DesktopDbStudioView({ isThumb = false }: { isThumb?: boolean }) {
  const [osStyle, setOsStyle] = useState<"macos" | "windows">("macos");
  const [showSidebar, setShowSidebar] = useState(true);
  const [showInspector, setShowInspector] = useState(true);
  const [tableFilter, setTableFilter] = useState("");
  const [mode, setMode] = useState<"sql" | "data" | "structure">("sql");
  const [openTabs, setOpenTabs] = useState([
    { id: "tbl-water", title: "dwd_hydro_waterlevel" },
    { id: "tbl-stations", title: "dim_station_registry" },
  ]);
  const [activeTabId, setActiveTabId] = useState("tbl-water");
  const [sqlDrafts, setSqlDrafts] = useState<Record<string, string>>({
    "tbl-water": DB_PRESETS["tbl-water"].sql,
    "tbl-stations": DB_PRESETS["tbl-stations"].sql,
    "tbl-audit": DB_PRESETS["tbl-audit"].sql,
  });
  const [selectedRowIdx, setSelectedRowIdx] = useState(0);
  const [bottomTab, setBottomTab] = useState<"grid" | "console">("grid");
  const [consoleLogs, setConsoleLogs] = useState([
    "[08:48:12] SELECT dwd_hydro_waterlevel → 4 rows (18 ms · idx_collected_at)",
  ]);

  const preset = DB_PRESETS[activeTabId] ?? DB_PRESETS["tbl-water"];
  const currentSql = sqlDrafts[activeTabId] ?? preset.sql;
  const selectedRow = preset.rows[selectedRowIdx] ?? preset.rows[0];

  const openTable = (tableId: string) => {
    const p = DB_PRESETS[tableId];
    if (!p) return;
    if (!openTabs.some((t) => t.id === tableId)) {
      setOpenTabs((prev) => [...prev, { id: tableId, title: p.table }]);
    }
    setActiveTabId(tableId);
    setSelectedRowIdx(0);
  };

  const executeQuery = () => {
    const ms = preset.elapsedMs + Math.floor(Math.random() * 6);
    setConsoleLogs((prev) => [
      `[刚刚] Executed ${preset.table} → ${preset.rows.length} rows (${ms} ms)`,
      ...prev,
    ]);
    toast.success(`查询返回 ${preset.rows.length} 行（${ms} ms）`);
  };

  useGlobalShortcut("Mod+Enter", executeQuery, { enabled: !isThumb, allowInInput: true });
  useGlobalShortcut("Mod+B", () => setShowSidebar((v) => !v), { enabled: !isThumb });
  useGlobalShortcut("Mod+I", () => setShowInspector((v) => !v), { enabled: !isThumb });

  const tableList = Object.values(DB_PRESETS).filter(
    (t) => !tableFilter.trim() || t.table.toLowerCase().includes(tableFilter.trim().toLowerCase())
  );

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-surface text-fg">
      {/* Unified Native 38px Titlebar (TablePlus / DataGrip Style) */}
      <WindowTitlebar
        title="pg-prod-east"
        subtitle="PostgreSQL 16 · SSL"
        platform={osStyle}
        leftSlot={
          <button
            type="button"
            title="切换表目录 (⌘B)"
            aria-label="切换表目录"
            onClick={() => setShowSidebar((v) => !v)}
            className={cn(
              "flex size-6.5 cursor-pointer items-center justify-center rounded-[var(--w-radius-xs)] transition-colors",
              showSidebar ? "bg-surface text-fg shadow-field" : "text-fg-muted hover:bg-fill hover:text-fg"
            )}
          >
            <LayoutSideContentLeft className="size-3.5" />
          </button>
        }
        centerSlot={
          <div className="inline-flex h-[24px] items-center rounded-[var(--w-radius-sm)] border border-border bg-surface-muted p-0.5 text-[11.5px]">
            {(
              [
                { id: "sql", label: "SQL" },
                { id: "data", label: "Data" },
                { id: "structure", label: "Structure" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={cn(
                  "h-[20px] cursor-pointer rounded-[var(--w-radius-xs)] px-2.5 font-medium transition-colors",
                  mode === m.id ? "bg-surface text-fg shadow-field" : "text-fg-muted hover:text-fg"
                )}
              >
                {m.label}
              </button>
            ))}
          </div>
        }
        rightSlot={
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setOsStyle((s) => (s === "macos" ? "windows" : "macos"))}
              className="h-6 cursor-pointer rounded-[var(--w-radius-xs)] border border-border bg-surface px-2 font-mono text-[10.5px] text-fg-secondary hover:text-fg"
            >
              {osStyle === "macos" ? "macOS" : "Win11"}
            </button>
            <button
              type="button"
              title="切换行检查器 (⌘I)"
              aria-label="切换行检查器"
              onClick={() => setShowInspector((v) => !v)}
              className={cn(
                "flex size-6.5 cursor-pointer items-center justify-center rounded-[var(--w-radius-xs)] transition-colors",
                showInspector ? "bg-surface text-fg shadow-field" : "text-fg-muted hover:bg-fill hover:text-fg"
              )}
            >
              <LayoutSideContent className="size-3.5" />
            </button>
          </div>
        }
      />

      {/* Flush 3-Pane Native DB Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Schema Sidebar with TablePlus-style bottom filter */}
        {showSidebar && !isThumb && (
          <aside className="hidden w-[212px] shrink-0 flex-col border-r border-border bg-surface-muted/45 select-none lg:flex">
            <div className="flex h-8 shrink-0 items-center justify-between border-b border-separator px-3">
              <span className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-fg-muted uppercase">
                PUBLIC · TABLES
              </span>
              <span className="w-num font-mono text-[10.5px] text-fg-muted">{tableList.length}</span>
            </div>

            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto py-1">
              {tableList.map((tbl) => {
                const selected = tbl.id === activeTabId;
                return (
                  <ContextMenu
                    key={tbl.id}
                    sections={[
                      {
                        id: "tbl-ops",
                        items: [
                          { id: "open-sql", label: "打开 SQL 查询", onSelect: () => openTable(tbl.id) },
                          {
                            id: "inspect-struct",
                            label: "查看表结构",
                            onSelect: () => {
                              openTable(tbl.id);
                              setMode("structure");
                            },
                          },
                          {
                            id: "copy-name",
                            label: "复制表名",
                            onSelect: () => {
                              navigator.clipboard?.writeText(`public.${tbl.table}`).catch(() => {});
                              toast.info(`已复制 public.${tbl.table}`);
                            },
                          },
                        ],
                      },
                    ]}
                  >
                    <button
                      type="button"
                      onClick={() => openTable(tbl.id)}
                      className={cn(
                        "flex h-[26px] w-full cursor-pointer items-center justify-between gap-2 px-3 text-left transition-colors",
                        selected
                          ? "bg-accent-soft font-medium text-accent-soft-fg"
                          : "text-fg-secondary hover:bg-surface/70 hover:text-fg"
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        <Database className="size-3 shrink-0 opacity-70" />
                        <span className="truncate font-mono text-[11.5px]">{tbl.table}</span>
                      </span>
                      <span className="w-num shrink-0 font-mono text-[10px] text-fg-muted">
                        {tbl.rowCount >= 10000 ? `${(tbl.rowCount / 10000).toFixed(1)}w` : tbl.rowCount}
                      </span>
                    </button>
                  </ContextMenu>
                );
              })}
            </div>

            {/* TablePlus-signature docked sidebar filter */}
            <div className="shrink-0 border-t border-separator p-2">
              <input
                value={tableFilter}
                onChange={(e) => setTableFilter(e.target.value)}
                placeholder="Filter tables…"
                className="h-6.5 w-full rounded-[var(--w-radius-xs)] border border-border bg-surface px-2 font-mono text-[11px] text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
              />
            </div>
          </aside>
        )}

        {/* Center Workbench */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-surface">
          <WorkbenchTabs
            tabs={openTabs}
            activeId={activeTabId}
            onSelect={(id) => {
              setActiveTabId(id);
              setSelectedRowIdx(0);
            }}
            onClose={(id) => {
              if (openTabs.length <= 1) return;
              const next = openTabs.filter((t) => t.id !== id);
              setOpenTabs(next);
              if (activeTabId === id) setActiveTabId(next[0].id);
            }}
            onNewTab={() => openTable("tbl-audit")}
          />

          {mode === "structure" ? (
            <div className="min-h-0 flex-1 overflow-auto">
              <table className="w-full border-collapse text-left font-mono text-[12px]">
                <thead>
                  <tr className="border-b border-border bg-surface-muted/60 text-[11px] text-fg-secondary">
                    <th className="w-10 border-r border-separator px-2.5 py-1.5 text-right">#</th>
                    <th className="border-r border-separator px-3 py-1.5">column_name</th>
                    <th className="border-r border-separator px-3 py-1.5">data_type</th>
                    <th className="border-r border-separator px-3 py-1.5">nullable</th>
                    <th className="px-3 py-1.5">index</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-separator">
                  {preset.columns.map((c, idx) => (
                    <tr key={c.key} className="hover:bg-surface-muted/40">
                      <td className="w-num border-r border-separator px-2.5 py-1.5 text-right text-fg-muted">{idx + 1}</td>
                      <td className="border-r border-separator px-3 py-1.5 font-medium text-fg">{c.name}</td>
                      <td className="border-r border-separator px-3 py-1.5 text-accent">{c.sqlType}</td>
                      <td className="border-r border-separator px-3 py-1.5 text-fg-secondary">{idx === 0 ? "NO" : "YES"}</td>
                      <td className="px-3 py-1.5 text-fg-muted">{idx === 0 ? "PRIMARY KEY" : idx === preset.columns.length - 1 ? "BTREE" : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
              <SplitPane
                className="h-full"
                orientation="vertical"
                defaultLeftPercent={mode === "data" ? 0 : isThumb ? 42 : 38}
                minLeftPercent={mode === "data" ? 0 : 22}
                maxLeftPercent={65}
                left={
                  mode === "data" ? null : (
                    <div className="flex h-full flex-col bg-surface">
                      <div className="flex h-8 shrink-0 items-center justify-between border-b border-separator bg-surface-muted/35 px-2.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={executeQuery}
                            className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-[var(--w-radius-xs)] bg-accent px-2.5 text-[11.5px] font-medium text-accent-fg hover:bg-accent-hover"
                          >
                            <Play className="size-3" />
                            <span>Run</span>
                          </button>
                          <span className="font-mono text-[10.5px] text-fg-muted">⌘↵</span>
                        </div>
                        <CopyButton value={currentSql} showLabel label="复制 SQL" />
                      </div>

                      {/* Real Editable Line-Numbered Monospace SQL Editor */}
                      <div className="flex min-h-0 flex-1 overflow-hidden bg-surface">
                        <div className="w-num flex w-9 shrink-0 flex-col border-r border-separator bg-surface-muted/30 py-2 pr-2 text-right font-mono text-[11px] leading-[20px] text-fg-muted select-none">
                          {currentSql.split("\n").map((_, idx) => (
                            <span key={idx}>{idx + 1}</span>
                          ))}
                        </div>
                        <textarea
                          value={currentSql}
                          onChange={(e) =>
                            setSqlDrafts((prev) => ({ ...prev, [activeTabId]: e.target.value }))
                          }
                          spellCheck={false}
                          className="min-h-0 flex-1 resize-none bg-surface px-3 py-2 font-mono text-[12px] leading-[20px] text-fg focus:outline-none"
                        />
                      </div>
                    </div>
                  )
                }
                right={
                  <div className="flex h-full flex-col bg-surface">
                    {/* Native Result Grid Toolbar */}
                    <div className="flex h-7 shrink-0 items-center justify-between border-b border-separator bg-surface-muted/45 px-2.5 text-[11px]">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setBottomTab("grid")}
                          className={cn(
                            "h-7 cursor-pointer border-b-2 font-mono text-[11px] font-medium",
                            bottomTab === "grid"
                              ? "border-accent text-fg"
                              : "border-transparent text-fg-muted hover:text-fg"
                          )}
                        >
                          Result ({preset.rows.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setBottomTab("console")}
                          className={cn(
                            "inline-flex h-7 cursor-pointer items-center gap-1 border-b-2 font-mono text-[11px] font-medium",
                            bottomTab === "console"
                              ? "border-accent text-fg"
                              : "border-transparent text-fg-muted hover:text-fg"
                          )}
                        >
                          <Terminal className="size-3" />
                          <span>Console ({consoleLogs.length})</span>
                        </button>
                      </div>
                      <span className="w-num font-mono text-[10.5px] text-fg-muted">
                        {preset.elapsedMs} ms · LIMIT 50
                      </span>
                    </div>

                    {/* High-Density Spreadsheet Result Grid (26px rows, crisp 1px cell gridlines) */}
                    {bottomTab === "grid" ? (
                      <div className="min-h-0 flex-1 overflow-auto">
                        <table className="w-full border-collapse text-left font-mono text-[12px]">
                          <thead className="sticky top-0 z-10 bg-surface-muted">
                            <tr className="border-b border-border">
                              <th className="w-9 border-r border-separator px-2 py-1.5 text-right text-[10.5px] font-normal text-fg-muted">
                                #
                              </th>
                              {preset.columns.map((c) => (
                                <th
                                  key={c.key}
                                  className={cn(
                                    "border-r border-separator px-2.5 py-1.5 font-medium text-fg",
                                    c.align === "right" && "text-right"
                                  )}
                                >
                                  <div className="leading-[15px]">{c.name}</div>
                                  <div className="text-[10px] font-normal text-fg-muted">
                                    {c.sqlType}
                                  </div>
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-separator">
                            {preset.rows.map((row, rIdx) => {
                              const active = rIdx === selectedRowIdx;
                              return (
                                <tr
                                  key={row.id}
                                  onClick={() => setSelectedRowIdx(rIdx)}
                                  className={cn(
                                    "cursor-pointer transition-colors",
                                    active
                                      ? "bg-accent-soft/80 text-fg"
                                      : rIdx % 2 === 1
                                        ? "bg-surface-muted/25 hover:bg-surface-muted/60"
                                        : "bg-surface hover:bg-surface-muted/60"
                                  )}
                                >
                                  <td className="w-num border-r border-separator px-2 py-1 text-right text-[11px] text-fg-muted">
                                    {rIdx + 1}
                                  </td>
                                  {preset.columns.map((c) => (
                                    <td
                                      key={c.key}
                                      className={cn(
                                        "w-num border-r border-separator px-2.5 py-1 whitespace-nowrap",
                                        c.align === "right" && "text-right"
                                      )}
                                    >
                                      {row[c.key]}
                                    </td>
                                  ))}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="min-h-0 flex-1 overflow-auto p-3 font-mono text-[11.5px] leading-[19px] text-fg-secondary">
                        {consoleLogs.map((l, idx) => (
                          <div key={idx}>{l}</div>
                        ))}
                      </div>
                    )}
                  </div>
                }
              />
            </div>
          )}
        </div>

        {/* Right TablePlus-Signature Row Inspector Pane */}
        {showInspector && !isThumb && selectedRow && (
          <aside className="hidden w-[236px] shrink-0 flex-col border-l border-border bg-surface-muted/35 xl:flex">
            <div className="flex h-8 shrink-0 items-center justify-between border-b border-separator px-3">
              <span className="font-mono text-[10.5px] font-semibold tracking-[0.06em] text-fg-muted uppercase">
                ROW #{selectedRowIdx + 1} INSPECTOR
              </span>
              <CopyButton value={JSON.stringify(selectedRow, null, 2)} label="复制 JSON" />
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto p-3">
              {preset.columns.map((c) => (
                <div key={c.key} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between font-mono text-[10.5px]">
                    <span className="font-medium text-fg-secondary">{c.name}</span>
                    <span className="text-fg-muted">{c.sqlType}</span>
                  </div>
                  <div className="w-num rounded-[var(--w-radius-xs)] border border-border bg-surface px-2 py-1 font-mono text-[11.5px] text-fg">
                    {selectedRow[c.key]}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        )}
      </div>

      {/* Native 22px Telemetry StatusBar */}
      <StatusBar
        statusTone="success"
        statusLabel="pg-prod-east:5432 · TLS 1.3"
        leftItems={[
          <span key="tbl">public.{preset.table}</span>,
          <span key="rows">{preset.rows.length} rows · {preset.elapsedMs} ms</span>,
        ]}
        rightItems={[
          <span key="env">Tauri 2 Native</span>,
          <ShortcutBadge key="run" keys={["⌘", "↵"]} />,
        ]}
      />
    </div>
  );
}
