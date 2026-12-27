import { useState } from "react";
import {
  Calendar,
  ChartColumn,
  CodeFork,
  Copy,
  FileCode,
  FileText,
  Folder,
  Gear,
  Magnifier,
  MusicNote,
  Pause,
  Persons,
  Play,
  Plus,
  Sliders,
  Terminal,
  Ticket,
} from "@gravity-ui/icons";
import {
  Alert,
  Avatar,
  AvatarGroup,
  Button,
  Card,
  Checkbox,
  Chip,
  DataTable,
  Dialog,
  Drawer,
  Input,
  KpiCard,
  NumberField,
  Pagination,
  ProgressBar,
  RadioGroup,
  Segment,
  Slider,
  Switch,
  Textarea,
  cn,
  toast,
} from "@washi/web";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BrandTile, EnterpriseShell } from "./TemplateChrome";

/* ==================== 11. vscode: Cinder Workbench ==================== */
const VSCODE_FILES: Record<string, { path: string; code: string[] }> = {
  "main.ts": {
    path: "src/main.ts",
    code: [
      "import { createWorkbench } from './workbench';",
      "import { resolveThemeTokens } from './theme';",
      "",
      "export function bootstrap(workspace: string) {",
      "  const tokens = resolveThemeTokens('enterprise-light');",
      "  return createWorkbench({ workspace, tokens });",
      "}",
    ],
  },
  "theme.ts": {
    path: "src/theme.ts",
    code: [
      "export const enterprisePalette = {",
      "  canvas: 'var(--w-canvas)',",
      "  surface: 'var(--w-surface)',",
      "  accent: 'var(--w-accent)',",
      "};",
    ],
  },
  "workbench.css": {
    path: "styles/workbench.css",
    code: [
      ".cinder-pane {",
      "  border: 1px solid var(--w-border);",
      "  border-radius: 6px;",
      "}",
    ],
  },
};

export function CinderIdeView() {
  const [activity, setActivity] = useState("explorer");
  const [activeFile, setActiveFile] = useState("main.ts");
  const [bottomTab, setBottomTab] = useState<"problems" | "output" | "terminal">("terminal");

  const doc = VSCODE_FILES[activeFile] ?? VSCODE_FILES["main.ts"];

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-canvas text-fg">
      <header className="flex h-9 shrink-0 items-center justify-between border-b border-border bg-surface px-3 text-[12px]">
        <div className="flex items-center gap-3">
          <BrandTile letter="C" tone="accent" />
          <span className="font-semibold text-fg">Cinder Workbench</span>
          <div className="hidden items-center gap-2.5 text-fg-secondary md:flex">
            <span>文件</span><span>编辑</span><span>查看</span><span>转到</span><span>运行</span><span>终端</span>
          </div>
        </div>
        <div className="rounded-[5px] border border-border bg-surface-muted px-3 py-0.5 font-mono text-[11.5px] text-fg-secondary">
          cinder-atlas · ⌘P
        </div>
        <span className="font-mono text-[11px] text-fg-muted">TS 5.9</span>
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* 44px Activity Bar */}
        <nav className="flex w-11 shrink-0 flex-col items-center gap-2 border-r border-border bg-surface py-2.5">
          {[
            { id: "explorer", icon: <Folder /> },
            { id: "search", icon: <Magnifier /> },
            { id: "git", icon: <CodeFork /> },
            { id: "terminal", icon: <Terminal /> },
          ].map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setActivity(b.id)}
              className={cn(
                "flex size-8 cursor-pointer items-center justify-center rounded-[6px] transition-colors [&_svg]:size-4",
                activity === b.id ? "bg-accent-soft text-accent" : "text-fg-muted hover:bg-surface-muted hover:text-fg"
              )}
            >
              {b.icon}
            </button>
          ))}
        </nav>

        {/* File Tree */}
        <aside className="hidden w-52 shrink-0 flex-col border-r border-border bg-surface p-2.5 sm:flex">
          <div className="px-2 pb-2 text-[11px] font-semibold tracking-[0.04em] text-fg-muted uppercase">
            CINDER-ATLAS
          </div>
          {Object.keys(VSCODE_FILES).map((file) => (
            <button
              key={file}
              type="button"
              onClick={() => setActiveFile(file)}
              className={cn(
                "flex h-7.5 cursor-pointer items-center gap-2 rounded-[5px] px-2 text-left font-mono text-[12px]",
                activeFile === file ? "bg-accent-soft font-medium text-accent-soft-fg" : "text-fg-secondary hover:bg-surface-muted"
              )}
            >
              <FileCode className="size-3.5 shrink-0" />
              <span className="truncate">{file}</span>
            </button>
          ))}
        </aside>

        {/* Editor + Bottom Panel */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <div className="flex h-9 shrink-0 items-center gap-1 border-b border-border bg-surface-muted/50 px-2">
            {Object.keys(VSCODE_FILES).map((file) => (
              <button
                key={file}
                type="button"
                onClick={() => setActiveFile(file)}
                className={cn(
                  "flex h-7 cursor-pointer items-center gap-1.5 rounded-[5px] px-2.5 font-mono text-[12px]",
                  activeFile === file ? "border border-border bg-surface font-medium text-fg" : "text-fg-muted hover:text-fg"
                )}
              >
                {file}
              </button>
            ))}
          </div>

          <div className="border-b border-separator bg-surface px-4 py-1.5 font-mono text-[11.5px] text-fg-muted">
            cinder-atlas › {doc.path}
          </div>

          <div className="flex-1 overflow-y-auto bg-surface p-4 font-mono text-[12.5px] leading-[22px]">
            {doc.code.map((line, i) => (
              <div key={i} className="flex gap-4">
                <span className="w-num w-6 shrink-0 text-right text-fg-muted select-none">{i + 1}</span>
                <span className="whitespace-pre text-fg">{line}</span>
              </div>
            ))}
          </div>

          <div className="flex h-36 shrink-0 flex-col border-t border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border px-3 py-1.5">
              <Segment
                size="xs"
                value={bottomTab}
                onChange={setBottomTab}
                options={[
                  { value: "problems", label: "问题", badge: 0 },
                  { value: "output", label: "输出" },
                  { value: "terminal", label: "终端" },
                ]}
              />
              <span className="font-mono text-[11px] text-fg-muted">pwsh · 7.4</span>
            </div>
            <div className="flex-1 overflow-y-auto p-3 font-mono text-[12px] text-fg-secondary">
              {bottomTab === "terminal" && (
                <div>
                  <div>$ pnpm test --run</div>
                  <div className="text-success-fg">✓ 42 tests passed in 680ms</div>
                </div>
              )}
              {bottomTab === "output" && <div>[cinder-ts] Incremental typecheck complete (0 errors).</div>}
              {bottomTab === "problems" && <div>工作区无编译告警或类型错误。</div>}
            </div>
          </div>
        </div>
      </div>

      <footer className="flex h-7 shrink-0 items-center justify-between border-t border-border bg-accent px-3 font-mono text-[11px] text-accent-fg">
        <div className="flex items-center gap-3">
          <span>main*</span>
          <span>0 Errors · 0 Warnings</span>
        </div>
        <div className="flex items-center gap-3">
          <span>Ln 4, Col 18</span>
          <span>UTF-8 · TypeScript</span>
        </div>
      </footer>
    </div>
  );
}

/* ==================== 12. jetbrains: Sable IDE ==================== */
export function SableIdeView() {
  const [branch, setBranch] = useState("main");
  const [tab, setTab] = useState("router.ts");
  const [toolTab, setToolTab] = useState<"run" | "problems" | "terminal">("run");

  return (
    <EnterpriseShell
      brand={<BrandTile letter="S" tone="ink" />}
      brandSub="Sable IDE"
      headerLeft={
        <div className="flex items-center gap-2">
          <Chip tone="neutral" size="xs">estuary</Chip>
          <Chip tone="accent" size="xs">{branch}</Chip>
        </div>
      }
      headerCenter={
        <div className="flex items-center gap-1.5 rounded-[6px] border border-border bg-surface-muted px-2.5 py-1 text-[12px]">
          <span className="font-mono font-medium text-fg">api: dev</span>
          <Button variant="primary" size="xs" iconOnly aria-label="运行" onPress={() => toast.success("正在启动 api: dev 服务")}>
            <Play className="size-3" />
          </Button>
        </div>
      }
      headerRight={
        <Button variant="secondary" size="xs" onPress={() => setBranch((b) => (b === "main" ? "feat/ledger" : "main"))}>
          Search Everywhere ⌘K
        </Button>
      }
      activeNav={tab}
      onNavChange={setTab}
      sidebarWidth="w-[210px]"
      sidebarItems={[
        { id: "router.ts", label: "src/router.ts", group: "estuary", icon: <FileCode /> },
        { id: "ledger.ts", label: "src/ledger.ts", group: "estuary", icon: <FileCode /> },
        { id: "queue.ts", label: "src/queue.ts", group: "estuary", icon: <FileCode />, badge: 1 },
        { id: "package.json", label: "package.json", group: "estuary", icon: <FileText /> },
      ]}
      statusLeft={<span>estuary › src › {tab} › handleRoute()</span>}
      statusRight={<span>LF · UTF-8 · 4 spaces</span>}
    >
      <div className="flex h-full flex-col gap-3 p-3">
        <div className="flex flex-1 flex-col overflow-hidden rounded-[8px] border border-border bg-surface">
          <div className="flex items-center gap-1 border-b border-border bg-surface-muted/50 px-3 py-1.5">
            {["router.ts", "ledger.ts", "queue.ts"].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={cn(
                  "cursor-pointer rounded-[5px] px-2.5 py-1 font-mono text-[12px]",
                  tab === t ? "border border-border bg-surface font-medium text-fg" : "text-fg-muted"
                )}
              >
                {t}
              </button>
            ))}
          </div>
          <pre className="flex-1 overflow-y-auto p-4 font-mono text-[12.5px] leading-[22px] text-fg">
{`export async function handleRoute(req: Request): Promise<Response> {
  const start = performance.now();
  const payload = await dispatchLedgerEntry(req);
  return Response.json({ ok: true, elapsedMs: Math.round(performance.now() - start), payload });
}`}
          </pre>
        </div>

        <div className="flex h-36 flex-col overflow-hidden rounded-[8px] border border-border bg-surface">
          <div className="flex items-center justify-between border-b border-border px-3 py-1.5">
            <Segment
              size="xs"
              value={toolTab}
              onChange={setToolTab}
              options={[
                { value: "run", label: "Run" },
                { value: "problems", label: "Problems", badge: 1 },
                { value: "terminal", label: "Terminal" },
              ]}
            />
            <span className="font-mono text-[11px] text-success-fg">Listening on :4100</span>
          </div>
          <div className="p-3 font-mono text-[12px] text-fg-secondary">
            {toolTab === "run" && <div>[estuary] HTTP server listening on http://127.0.0.1:4100 · 14 routes mounted.</div>}
            {toolTab === "problems" && <div className="text-warning-fg">src/queue.ts:10 — legacyRetryHook() is marked deprecated.</div>}
            {toolTab === "terminal" && <div>$ npm test — 18 specs passed (0 failed).</div>}
          </div>
        </div>
      </div>
    </EnterpriseShell>
  );
}

/* ==================== 13. adwaita: Ginkgo Local Workspace ==================== */
export function GinkgoFilesView() {
  const [nav, setNav] = useState("notes");
  const [query, setQuery] = useState("");
  const [syncLocal, setSyncLocal] = useState(true);
  const [autoBackup, setAutoBackup] = useState(false);

  const items = [
    { id: "g1", group: "notes", title: "2026-12-27 架构例会纪要", meta: "1.4 KB · 修改于 10 分钟前" },
    { id: "g2", group: "notes", title: "桌面离线同步校验方案", meta: "3.2 KB · 修改于 昨天" },
    { id: "g3", group: "files", title: "washi-tokens-export.json", meta: "24 KB · /Documents" },
    { id: "g4", group: "devices", title: "ThinkPad X1 Carbon (Fedora 42)", meta: "已配对 · 在线" },
  ].filter(
    (x) =>
      (nav === "prefs" || x.group === nav) &&
      (!query.trim() || x.title.toLowerCase().includes(query.trim().toLowerCase()))
  );

  return (
    <EnterpriseShell
      brand={<BrandTile letter="G" tone="accent" />}
      brandSub="Ginkgo"
      headerCenter={<span className="text-[13px] font-semibold text-fg">Ginkgo · Local Workspace</span>}
      searchValue={query}
      onSearchChange={setQuery}
      searchPlaceholder="搜索笔记、文件或设备…"
      activeNav={nav}
      onNavChange={setNav}
      sidebarItems={[
        { id: "notes", label: "Notes", group: "Workspace", icon: <FileText />, badge: 5 },
        { id: "files", label: "Files", group: "Workspace", icon: <Folder />, badge: 6 },
        { id: "devices", label: "Devices", group: "Workspace", icon: <Sliders />, badge: 3 },
        { id: "prefs", label: "Preferences", group: "System", icon: <Gear /> },
      ]}
    >
      <div className="mx-auto flex w-full max-w-[780px] flex-col gap-4 p-5">
        <Card elevation="paper" padding="none">
          <div className="border-b border-border px-4 py-2.5 text-[12.5px] font-semibold text-fg">
            {nav === "notes" ? "本地笔记" : nav === "files" ? "受管文件" : nav === "devices" ? "已连接设备" : "工作区偏好"}
          </div>
          <div className="divide-y divide-separator">
            {items.map((it) => (
              <div key={it.id} className="flex items-center justify-between px-4 py-3">
                <div>
                  <div className="text-[13.5px] font-medium text-fg">{it.title}</div>
                  <div className="text-[12px] text-fg-muted">{it.meta}</div>
                </div>
                <Button variant="secondary" size="xs" onPress={() => toast.info(`已打开 ${it.title}`)}>打开</Button>
              </div>
            ))}
          </div>
        </Card>

        <Card elevation="paper">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-fg">局域网点对点同步</span>
              <Switch checked={syncLocal} onChange={setSyncLocal} />
            </div>
            <div className="flex items-center justify-between border-t border-separator pt-3">
              <span className="text-[13px] font-medium text-fg">每日加密快照</span>
              <Switch checked={autoBackup} onChange={setAutoBackup} />
            </div>
          </div>
        </Card>
      </div>
    </EnterpriseShell>
  );
}

/* ==================== 14. media-player: Overtone Desktop Music Player ==================== */
const OVERTONE_LIST = [
  { id: "o1", title: "Analog Sunrise", artist: "Mira Vale", album: "Stillness", dur: "03:54" },
  { id: "o2", title: "Concrete Echo", artist: "Kuroda", album: "Shibuya Dub", dur: "04:22" },
  { id: "o3", title: "Tape Loop 09", artist: "Linn & Co", album: "Cassette Works", dur: "02:48" },
  { id: "o4", title: "Subway Rain", artist: "Haruka", album: "Night Commute", dur: "05:11" },
];

export function OvertonePlayerView() {
  const [nav, setNav] = useState("home");
  const [trackId, setTrackId] = useState("o1");
  const [playing, setPlaying] = useState(true);
  const [query, setQuery] = useState("");
  const current = OVERTONE_LIST.find((t) => t.id === trackId) ?? OVERTONE_LIST[0];

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-canvas text-fg">
      <EnterpriseShell
        brand={<BrandTile letter="O" tone="success" />}
        brandSub="Overtone"
        userName="Mira Vale"
        searchValue={query}
        onSearchChange={setQuery}
        searchPlaceholder="搜索曲目、专辑…"
        activeNav={nav}
        onNavChange={setNav}
        sidebarItems={[
          { id: "home", label: "Home", group: "Discover", icon: <MusicNote /> },
          { id: "library", label: "Your Library", group: "Discover", icon: <Folder />, badge: 6 },
          { id: "p1", label: "Late Night Focus", group: "Playlists" },
          { id: "p2", label: "Studio Monitors", group: "Playlists" },
        ]}
        statusLeft={<span>Playing: {current.title} — {current.artist}</span>}
        statusRight={
          <Button variant="primary" size="xs" onPress={() => setPlaying((p) => !p)}>
            {playing ? <Pause className="size-3" /> : <Play className="size-3" />}
            <span>{playing ? "暂停" : "播放"}</span>
          </Button>
        }
      >
        <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-3">
          <div className="flex flex-col gap-4 lg:col-span-2">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {["Daily Mix 01", "Ambient Coding", "Acoustic Vinyl"].map((mix, idx) => (
                <button
                  key={mix}
                  type="button"
                  onClick={() => {
                    setTrackId(OVERTONE_LIST[idx % OVERTONE_LIST.length].id);
                    setPlaying(true);
                  }}
                  className="flex cursor-pointer flex-col rounded-[8px] border border-border bg-surface p-3 text-left hover:border-border-strong"
                >
                  <div className="text-[13px] font-semibold text-fg">{mix}</div>
                  <div className="mt-1 text-[11.5px] text-fg-muted">12 tracks · 46 min</div>
                </button>
              ))}
            </div>

            <Card elevation="paper" padding="none">
              <div className="border-b border-border px-4 py-2.5 text-[13px] font-semibold text-fg">Trending Now</div>
              <div className="divide-y divide-separator">
                {OVERTONE_LIST.filter((t) => !query.trim() || t.title.toLowerCase().includes(query.trim().toLowerCase())).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTrackId(t.id);
                      setPlaying(true);
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left",
                      t.id === trackId ? "bg-accent-soft/60" : "hover:bg-surface-muted/50"
                    )}
                  >
                    <div>
                      <div className="text-[13px] font-medium text-fg">{t.title}</div>
                      <div className="text-[11.5px] text-fg-muted">{t.artist} · {t.album}</div>
                    </div>
                    <span className="w-num font-mono text-[12px] text-fg-muted">{t.dur}</span>
                  </button>
                ))}
              </div>
            </Card>
          </div>

          <Card elevation="paper" className="h-fit">
            <Card.Title>Up Next Queue</Card.Title>
            <div className="mt-2 flex flex-col gap-2 text-[12.5px]">
              {OVERTONE_LIST.map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-[6px] border border-border bg-surface-muted/40 px-2.5 py-2">
                  <span className="truncate font-medium text-fg">{t.title}</span>
                  <span className="w-num font-mono text-[11px] text-fg-muted">{t.dur}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </EnterpriseShell>
    </div>
  );
}

/* ==================== 15. obsidian: Tessera Notes Vault ==================== */
const VAULT_NOTES: Record<string, { title: string; content: string; links: string[] }> = {
  "Home.md": {
    title: "Meridian Vault · Home",
    content: "# Meridian Knowledge Base\n\nWelcome to **Tessera**. Linked notes: [[Architecture/Design Tokens]], [[Daily/2026-12-27]].\n\n- [x] Finalize enterprise 6px corner tokens\n- [ ] Review 39 template specs",
    links: ["Architecture/Design Tokens", "Daily/2026-12-27"],
  },
  "2026-12-27.md": {
    title: "2026-12-27 Daily Note",
    content: "# Daily Log · 2026-12-27\n\nShifted Washi aesthetic toward crisp hairline enterprise console density (Cobalt Blue + Deep Ink).",
    links: ["Home", "Specs/Lanyard"],
  },
};

export function TesseraNotesView() {
  const [noteKey, setNoteKey] = useState("Home.md");
  const [splitPreview, setSplitPreview] = useState(true);
  const [source, setSource] = useState(VAULT_NOTES["Home.md"].content);

  const selectNote = (k: string) => {
    setNoteKey(k);
    setSource(VAULT_NOTES[k]?.content ?? "");
  };

  return (
    <EnterpriseShell
      brand={<BrandTile letter="T" tone="ink" />}
      brandSub="Tessera · Meridian"
      headerRight={
        <Button variant="secondary" size="xs" onPress={() => setSplitPreview((s) => !s)}>
          {splitPreview ? "仅编辑" : "分栏预览"}
        </Button>
      }
      activeNav={noteKey}
      onNavChange={selectNote}
      sidebarItems={[
        { id: "Home.md", label: "Home.md", group: "Root", icon: <FileText /> },
        { id: "2026-12-27.md", label: "Daily/2026-12-27.md", group: "Daily", icon: <Calendar /> },
      ]}
      statusLeft={<span>Vault: Meridian · 12 notes</span>}
      statusRight={<span className="w-num font-mono">{source.length} chars · Reading</span>}
    >
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-3">
        <div className={cn("grid min-h-0 gap-3 lg:col-span-2", splitPreview ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1")}>
          <Card elevation="paper" className="flex flex-col">
            <div className="border-b border-border pb-2 font-mono text-[12px] text-fg-muted">Markdown Source · {noteKey}</div>
            <textarea
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="mt-2 min-h-[260px] w-full flex-1 resize-none bg-transparent font-mono text-[12.5px] leading-[20px] text-fg focus:outline-none"
            />
          </Card>

          {splitPreview && (
            <Card elevation="paper">
              <div className="border-b border-border pb-2 text-[12px] font-medium text-fg-muted">Reading Preview</div>
              <div className="mt-3 whitespace-pre-wrap text-[13.5px] leading-[22px] text-fg">
                {source}
              </div>
            </Card>
          )}
        </div>

        <Card elevation="paper" className="h-fit">
          <Card.Title>Backlinks & Outline</Card.Title>
          <div className="mt-2 flex flex-col gap-2">
            {(VAULT_NOTES[noteKey]?.links ?? ["Home"]).map((link) => (
              <div key={link} className="rounded-[6px] border border-border bg-surface-muted/50 px-3 py-2 font-mono text-[12px] text-accent">
                [[{link}]]
              </div>
            ))}
          </div>
        </Card>
      </div>
    </EnterpriseShell>
  );
}

/* ==================== 16. mantine: Rivet 工作台 ==================== */
const RIVET_CHART = [
  { d: "Mon", done: 18 },
  { d: "Tue", done: 24 },
  { d: "Wed", done: 21 },
  { d: "Thu", done: 32 },
  { d: "Fri", done: 28 },
  { d: "Sat", done: 14 },
  { d: "Sun", done: 19 },
];

const RIVET_TICKETS = [
  { id: "RV-104", title: "网关 TLS 证书自动续期", owner: "周予安", priority: "高", status: "处理中", updated: "12 分钟前" },
  { id: "RV-103", title: "客户账单 CSV 导出时区偏移修复", owner: "林知遥", priority: "中", status: "待复核", updated: "1 小时前" },
  { id: "RV-102", title: "华北集群磁盘容量预警规则调整", owner: "陈思远", priority: "低", status: "已完成", updated: "昨天" },
];

export function RivetWorkspaceView() {
  const [nav, setNav] = useState<"overview" | "tickets" | "team" | "settings">("overview");
  const [drawerTicket, setDrawerTicket] = useState<typeof RIVET_TICKETS[number] | null>(null);
  const [compactDensity, setCompactDensity] = useState<"comfortable" | "compact">("comfortable");

  return (
    <EnterpriseShell
      brand={<BrandTile letter="R" tone="accent" />}
      brandSub="Rivet 工作台"
      headerLeft={<span className="text-[12.5px] text-fg-secondary">工作台 / {nav}</span>}
      searchPlaceholder="搜索工单或成员 (/)…"
      onSearchChange={() => {}}
      notificationCount={4}
      activeNav={nav}
      onNavChange={(id) => setNav(id as typeof nav)}
      sidebarItems={[
        { id: "overview", label: "概览", group: "工作", icon: <ChartColumn /> },
        { id: "tickets", label: "工单", group: "工作", icon: <Ticket />, badge: 12 },
        { id: "team", label: "团队", group: "工作", icon: <Persons /> },
        { id: "settings", label: "偏好设置", group: "系统", icon: <Gear /> },
      ]}
      statusLeft={<span>利维特团队 · 本地演示工作区</span>}
      statusRight={<span className="font-mono">v9.9.2</span>}
    >
      <div className="flex flex-col gap-4 p-5">
        {nav === "overview" && (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <KpiCard compact label="本周完成工单" value="156" trend={{ value: "11%", direction: "up" }} tone="accent" />
              <KpiCard compact label="待处理队列" value="12" tone="warning" />
              <KpiCard compact label="首次响应耗时" value="9.4m" tone="success" />
              <KpiCard compact label="团队负载" value="74%" />
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <Card elevation="paper" className="lg:col-span-2">
                <Card.Title>7 天工单交付趋势</Card.Title>
                <div className="mt-2 h-44 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={RIVET_CHART}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--w-separator)" vertical={false} />
                      <XAxis dataKey="d" tick={{ fontSize: 11, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Bar dataKey="done" fill="var(--w-chart-1)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card elevation="paper">
                <Card.Title>本周目标进度</Card.Title>
                <div className="mt-3 flex flex-col gap-3">
                  <ProgressBar label="缺陷清零" value={82} />
                  <ProgressBar label="文档补齐" value={64} tone="success" />
                  <ProgressBar label="压测回归" value={91} />
                </div>
              </Card>
            </div>
          </>
        )}

        {nav === "tickets" && (
          <DataTable
            rows={RIVET_TICKETS}
            getRowId={(r) => r.id}
            columns={[
              { key: "id", header: "编号", render: (r) => <span className="font-mono text-[12px]">{r.id}</span> },
              { key: "title", header: "工单标题", render: (r) => <span className="font-medium">{r.title}</span> },
              { key: "owner", header: "负责人", render: (r) => <span>{r.owner}</span> },
              { key: "status", header: "状态", render: (r) => <Chip tone={r.status === "已完成" ? "success" : "accent"} size="xs">{r.status}</Chip> },
              { key: "op", header: "详情", align: "right", render: (r) => <Button variant="secondary" size="xs" onPress={() => setDrawerTicket(r)}>查看</Button> },
            ]}
          />
        )}

        {nav === "team" && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {[
              { name: "周予安", role: "基础设施负责人", load: 78 },
              { name: "林知遥", role: "全栈研发", load: 64 },
              { name: "陈思远", role: "SRE 工程师", load: 85 },
            ].map((m) => (
              <Card key={m.name} elevation="paper">
                <div className="flex items-center gap-3">
                  <Avatar name={m.name} tone="accent" />
                  <div>
                    <div className="text-[13.5px] font-semibold text-fg">{m.name}</div>
                    <div className="text-[12px] text-fg-muted">{m.role}</div>
                  </div>
                </div>
                <ProgressBar label="当前负载" value={m.load} className="mt-3" />
              </Card>
            ))}
          </div>
        )}

        {nav === "settings" && (
          <Card elevation="paper">
            <Card.Title>工作台外观与密度</Card.Title>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-[13px] text-fg">表格与控件密度</span>
              <Segment
                size="xs"
                value={compactDensity}
                onChange={setCompactDensity}
                options={[
                  { value: "comfortable", label: "舒适" },
                  { value: "compact", label: "紧凑" },
                ]}
              />
            </div>
          </Card>
        )}
      </div>

      <Drawer
        open={Boolean(drawerTicket)}
        onClose={() => setDrawerTicket(null)}
        title={drawerTicket?.title ?? ""}
        description={drawerTicket ? `${drawerTicket.id} · ${drawerTicket.owner}` : undefined}
        footer={<Button variant="primary" size="sm" onPress={() => { setDrawerTicket(null); toast.success("工单状态已更新"); }}>标记完成</Button>}
      >
        <p className="text-[13px] text-fg-secondary">更新时间：{drawerTicket?.updated}</p>
      </Drawer>
    </EnterpriseShell>
  );
}

/* ==================== 17. radix-themes: Trellis 偏好设置 ==================== */
export function TrellisSettingsView() {
  const [cat, setCat] = useState("general");
  const [query, setQuery] = useState("");
  const [fontSize, setFontSize] = useState(14);
  const [workspaceDir, setWorkspaceDir] = useState("~/Trellis/Workspace");
  const [telemetry, setTelemetry] = useState(false);
  const [accentMode, setAccentMode] = useState<"cobalt" | "slate" | "emerald">("cobalt");

  return (
    <EnterpriseShell
      brand={<BrandTile letter="T" tone="ink" />}
      brandSub="Trellis · 偏好设置"
      searchValue={query}
      onSearchChange={setQuery}
      searchPlaceholder="搜索设置项…"
      activeNav={cat}
      onNavChange={setCat}
      sidebarItems={[
        { id: "general", label: "常规", group: "偏好设置", icon: <Gear /> },
        { id: "appearance", label: "外观", group: "偏好设置", icon: <Sliders /> },
        { id: "editor", label: "编辑器", group: "偏好设置", icon: <FileCode /> },
        { id: "sync", label: "同步与备份", group: "偏好设置", icon: <Folder /> },
      ]}
      statusLeft={<span>未保存的改动将实时提示</span>}
      statusRight={
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="xs" onPress={() => toast.info("已恢复默认配置")}>恢复默认</Button>
          <Button variant="primary" size="xs" onPress={() => toast.success("偏好设置已保存")}>保存更改</Button>
        </div>
      }
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4 p-5">
        <div>
          <h2 className="text-[18px] font-semibold text-fg">
            {cat === "general" ? "常规" : cat === "appearance" ? "外观" : cat === "editor" ? "编辑器" : "同步与备份"}
          </h2>
          <p className="text-[12.5px] text-fg-secondary">管理本地优先工作区的默认路径、字体与隐私项</p>
        </div>

        <Card elevation="paper">
          <div className="flex flex-col gap-4">
            <Input label="默认工作区目录" value={workspaceDir} onChange={(e) => setWorkspaceDir(e.target.value)} />
            <div>
              <div className="mb-1.5 flex justify-between text-[13px] font-medium">
                <span>正文编辑字号</span>
                <span className="w-num font-mono text-fg-muted">{fontSize} px</span>
              </div>
              <Slider minValue={12} maxValue={20} value={fontSize} onChange={(v) => setFontSize(Number(v))} />
            </div>
            <RadioGroup
              label="主题强调色"
              orientation="horizontal"
              layout="card"
              value={accentMode}
              onChange={setAccentMode}
              options={[
                { value: "cobalt", label: "Cobalt 蓝" },
                { value: "slate", label: "Graphite 灰" },
                { value: "emerald", label: "Pine 绿" },
              ]}
            />
            <div className="flex items-center justify-between border-t border-separator pt-3">
              <div>
                <div className="text-[13.5px] font-medium text-fg">发送匿名诊断统计</div>
                <div className="text-[12px] text-fg-muted">仅包含崩溃堆栈，绝不上传文档正文</div>
              </div>
              <Switch checked={telemetry} onChange={setTelemetry} />
            </div>
          </div>
        </Card>
      </div>
    </EnterpriseShell>
  );
}

/* ==================== 18. shoelace: Halyard 资产台 ==================== */
const HALYARD_ASSETS = [
  { id: "AST-901", name: "Edge Gateway Node A", status: "在线", owner: "周予安", rack: "Zone-B · Rack 04", cpu: "32 vCPU" },
  { id: "AST-902", name: "NVMe Cold Archive 02", status: "维护中", owner: "陈思远", rack: "Zone-A · Rack 11", cpu: "64 TB" },
  { id: "AST-903", name: "GPU Worker Pool #7", status: "在线", owner: "林知遥", rack: "Zone-C · Rack 02", cpu: "8x A800" },
  { id: "AST-904", name: "Staging Auth Proxy", status: "待部署", owner: "王浩然", rack: "Zone-B · Rack 09", cpu: "8 vCPU" },
];

export function HalyardMasterDetailView() {
  const [selectedId, setSelectedId] = useState("AST-901");
  const [query, setQuery] = useState("");
  const [inspectorTab, setInspectorTab] = useState<"activity" | "history">("activity");

  const list = HALYARD_ASSETS.filter(
    (a) => !query.trim() || a.name.toLowerCase().includes(query.trim().toLowerCase()) || a.id.toLowerCase().includes(query.trim().toLowerCase())
  );
  const current = HALYARD_ASSETS.find((a) => a.id === selectedId) ?? HALYARD_ASSETS[0];

  return (
    <EnterpriseShell
      brand={<BrandTile letter="H" tone="accent" />}
      brandSub="Halyard 资产台"
      searchValue={query}
      onSearchChange={setQuery}
      searchPlaceholder="过滤资产名称或编号…"
      headerRight={
        <Button variant="primary" size="xs" onPress={() => toast.info("已打开新建资产弹窗")}>
          <Plus className="size-3.5" />
          <span>新建资产</span>
        </Button>
      }
      statusLeft={<span>共 {list.length} 项资产</span>}
      statusRight={<span>当前选中: {current.id}</span>}
    >
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 p-4 lg:grid-cols-12">
        {/* Master List */}
        <div className="overflow-hidden rounded-[8px] border border-border bg-surface lg:col-span-5">
          <div className="border-b border-border bg-surface-muted/50 px-4 py-2.5 text-[12px] font-semibold text-fg-secondary">
            资产列表 ({list.length})
          </div>
          <div className="divide-y divide-separator">
            {list.map((asset) => {
              const active = asset.id === current.id;
              return (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => setSelectedId(asset.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left transition-colors",
                    active ? "border-l-[3px] border-l-accent bg-accent-soft/50" : "hover:bg-surface-muted/50"
                  )}
                >
                  <div>
                    <div className="text-[13px] font-medium text-fg">{asset.name}</div>
                    <div className="mt-0.5 font-mono text-[11.5px] text-fg-muted">{asset.id} · {asset.rack}</div>
                  </div>
                  <Chip tone={asset.status === "在线" ? "success" : asset.status === "维护中" ? "warning" : "neutral"} size="xs">
                    {asset.status}
                  </Chip>
                </button>
              );
            })}
          </div>
        </div>

        {/* Detail Inspector */}
        <Card elevation="paper" className="lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
            <div>
              <div className="font-mono text-[11.5px] text-fg-muted">{current.id} · 硬件资产</div>
              <h2 className="mt-0.5 text-[17px] font-semibold text-fg">{current.name}</h2>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="xs" onPress={() => toast.success(`已复制 ${current.id}`)}>
                <Copy className="size-3.5" />
                <span>复制编号</span>
              </Button>
              <Button variant="danger-soft" size="xs" onPress={() => toast.info("已切换维护状态")}>停用</Button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 text-[12.5px]">
            <div className="rounded-[6px] border border-border bg-surface-muted/40 p-3">
              <div className="text-fg-muted">所在机位</div>
              <div className="mt-0.5 font-mono font-medium text-fg">{current.rack}</div>
            </div>
            <div className="rounded-[6px] border border-border bg-surface-muted/40 p-3">
              <div className="text-fg-muted">配置规格</div>
              <div className="mt-0.5 font-mono font-medium text-fg">{current.cpu}</div>
            </div>
          </div>

          <div className="mt-4">
            <Segment
              size="xs"
              value={inspectorTab}
              onChange={setInspectorTab}
              options={[
                { value: "activity", label: "实时活动" },
                { value: "history", label: "变更历史" },
              ]}
            />
            <div className="mt-3 rounded-[6px] border border-border bg-surface-muted/30 p-3 text-[12.5px] text-fg-secondary">
              {inspectorTab === "activity"
                ? `负责人 ${current.owner} · 心跳探测正常 (RTT 1.8ms)`
                : "2026-12-26 完成固件升级至 v4.1.9，通过冗余电源切换测试。"}
            </div>
          </div>
        </Card>
      </div>
    </EnterpriseShell>
  );
}

/* ==================== 19. cmdk: Keyway Command Launcher ==================== */
const KEYWAY_ITEMS = [
  { id: "kw1", scope: "actions", label: "Create Deployment Snapshot", path: "~/keyway/actions/snapshot", shortcut: "⌘ S" },
  { id: "kw2", scope: "actions", label: "Flush Edge Cache (All Regions)", path: "~/keyway/actions/cache-flush", shortcut: "⌘ ⇧ F" },
  { id: "kw3", scope: "pages", label: "Gateway Billing & Quotas", path: "/console/billing", shortcut: "G B" },
  { id: "kw4", scope: "files", label: "packages/tokens/src/tokens.ts", path: "~/keyway/workspace/tokens.ts", shortcut: "⌘ O" },
  { id: "kw5", scope: "settings", label: "Switch Console Color Theme", path: "Preferences › Theme", shortcut: "⌘ D" },
];

export function KeywayLauncherView() {
  const [scope, setScope] = useState<"all" | "actions" | "pages" | "files" | "settings">("all");
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState("kw1");

  const filtered = KEYWAY_ITEMS.filter((item) => {
    if (scope !== "all" && item.scope !== scope) return false;
    if (!query.trim()) return true;
    return item.label.toLowerCase().includes(query.trim().toLowerCase());
  });
  const active = KEYWAY_ITEMS.find((i) => i.id === activeId) ?? KEYWAY_ITEMS[0];

  return (
    <div className="flex h-full min-h-0 w-full flex-col items-center justify-center bg-canvas p-5">
      <div className="mb-3 flex w-full max-w-[820px] items-center justify-between text-[12px] text-fg-muted">
        <span className="font-semibold text-fg">Keyway / Quick Launcher</span>
        <span>Fictional workspace · local command demo</span>
      </div>

      <div className="flex w-full max-w-[820px] flex-col overflow-hidden rounded-[12px] border border-border-strong bg-surface shadow-studio">
        <div className="border-b border-border p-3">
          <div className="flex items-center gap-2.5">
            <Magnifier className="size-4 text-fg-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="输入命令、页面路径或文件…"
              className="w-full bg-transparent text-[14px] text-fg placeholder:text-fg-muted focus:outline-none"
            />
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {(["all", "actions", "pages", "files", "settings"] as const).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => setScope(sc)}
                className={cn(
                  "cursor-pointer rounded-[5px] border px-2 py-0.5 text-[11.5px] font-medium transition-colors",
                  scope === sc ? "border-accent bg-accent-soft text-accent-soft-fg" : "border-border bg-surface-muted text-fg-secondary hover:text-fg"
                )}
              >
                {sc === "all" ? "All" : sc}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="divide-y divide-separator border-b border-border md:col-span-7 md:border-r md:border-b-0">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left text-[13px]",
                  item.id === active.id ? "bg-accent-soft font-medium text-accent-soft-fg" : "hover:bg-surface-muted/60"
                )}
              >
                <span className="truncate">{item.label}</span>
                <kbd className="rounded-[4px] border border-border bg-surface px-1.5 py-0.5 font-mono text-[10.5px] text-fg-muted">
                  {item.shortcut}
                </kbd>
              </button>
            ))}
          </div>

          <div className="flex flex-col justify-between gap-4 bg-surface-muted/30 p-4 md:col-span-5">
            <div>
              <Chip tone="accent" size="xs">{active.scope}</Chip>
              <h3 className="mt-2 text-[14.5px] font-semibold text-fg">{active.label}</h3>
              <p className="mt-1 font-mono text-[11.5px] text-fg-muted">{active.path}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="primary" size="xs" onPress={() => toast.success(`已执行: ${active.label}`)}>
                运行命令 ↵
              </Button>
              <Button variant="secondary" size="xs" onPress={() => toast.success(`已复制 ${active.path}`)}>
                复制路径
              </Button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-border bg-surface-muted/50 px-4 py-2 font-mono text-[11px] text-fg-muted">
          <span>↑↓ Navigate · ↵ Run · Esc Back</span>
          <span>⌘K Toggle</span>
        </div>
      </div>
    </div>
  );
}

/* ==================== 20. chakra: Tallymark 记录台 ==================== */
const TALLY_RECORDS = [
  { id: "REC-01", name: "华东金融云年度框架合同", category: "合同", owner: "周予安", status: "生效中", updated: "2026-12-26" },
  { id: "REC-02", name: "核心交换机备件入库验收", category: "资产", owner: "陈思远", status: "待核对", updated: "2026-12-25" },
  { id: "REC-03", name: "星辰科技 VIP SLA 响应单", category: "工单", owner: "林知遥", status: "处理中", updated: "2026-12-24" },
  { id: "REC-04", name: "北屿数据中心客户档案", category: "客户", owner: "王浩然", status: "生效中", updated: "2026-12-22" },
];

export function TallymarkRecordsView() {
  const [nav, setNav] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const filtered = TALLY_RECORDS.filter(
    (r) =>
      (nav === "all" || r.category === nav) &&
      (!query.trim() || r.name.toLowerCase().includes(query.trim().toLowerCase()))
  );

  return (
    <EnterpriseShell
      brand={<BrandTile letter="T" tone="success" />}
      brandSub="Tallymark 记录台"
      headerLeft={<span className="text-[12.5px] text-fg-secondary">工作区 / {nav === "all" ? "全部记录" : nav}</span>}
      searchValue={query}
      onSearchChange={setQuery}
      searchPlaceholder="搜索记录名称…"
      headerRight={
        <Button variant="primary" size="xs" onPress={() => setDrawerOpen(true)}>
          <Plus className="size-3.5" />
          <span>新建记录</span>
        </Button>
      }
      notificationCount={1}
      activeNav={nav}
      onNavChange={setNav}
      sidebarItems={[
        { id: "all", label: "全部记录", group: "记录", badge: TALLY_RECORDS.length },
        { id: "客户", label: "客户", group: "记录", badge: 1 },
        { id: "工单", label: "工单", group: "记录", badge: 1 },
        { id: "资产", label: "资产", group: "记录", badge: 1 },
        { id: "合同", label: "合同", group: "记录", badge: 1 },
      ]}
      statusLeft={<span>本地持久化存储 · 版本 2.4</span>}
    >
      <div className="flex flex-col gap-4 p-5">
        <DataTable
          rows={filtered}
          getRowId={(r) => r.id}
          columns={[
            { key: "id", header: "编号", render: (r) => <span className="font-mono text-[12px]">{r.id}</span> },
            { key: "name", header: "记录名称", render: (r) => <span className="font-medium">{r.name}</span> },
            { key: "category", header: "分类", render: (r) => <Chip tone="neutral" size="xs">{r.category}</Chip> },
            { key: "owner", header: "负责人", render: (r) => <span>{r.owner}</span> },
            { key: "status", header: "状态", render: (r) => <Chip tone={r.status === "生效中" ? "success" : "warning"} size="xs">{r.status}</Chip> },
            { key: "updated", header: "更新日期", align: "right", render: (r) => <span className="w-num font-mono text-[12px] text-fg-muted">{r.updated}</span> },
          ]}
        />
        <Pagination page={page} totalPages={2} totalItems={filtered.length} onChange={setPage} size="sm" />
      </div>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="新建记录"
        footer={
          <>
            <Button variant="secondary" size="sm" onPress={() => setDrawerOpen(false)}>取消</Button>
            <Button variant="primary" size="sm" onPress={() => { setDrawerOpen(false); toast.success("记录已保存"); }}>保存</Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <Input label="记录名称" placeholder="输入名称…" />
          <Textarea label="备注说明" placeholder="填写业务背景…" />
        </div>
      </Drawer>
    </EnterpriseShell>
  );
}

/* ==================== 21. heroui: Lanyard 活动策划台（河岸开源周 2026） ==================== */
const LANYARD_SESSIONS = [
  { id: "ls1", day: "Day 1", time: "09:30", title: "主题演讲：下一代多端设计系统工程化", speaker: "周予安", room: "主会场 A", cap: "320/350" },
  { id: "ls2", day: "Day 1", time: "14:00", title: "React Aria 无障碍交互实战", speaker: "林知遥", room: "工程厅 B", cap: "110/120" },
  { id: "ls3", day: "Day 2", time: "10:30", title: "Agent 工作台流式渲染与权限审批流", speaker: "陈思远", room: "AI 实验室", cap: "95/100" },
  { id: "ls4", day: "Day 3", time: "15:00", title: "开源维护者圆桌：包体与冷启动优化", speaker: "王浩然", room: "主会场 A", cap: "210/350" },
];

const LANYARD_GUESTS = [
  { id: "lg1", name: "周予安", org: "Washi Core", track: "设计系统", status: "已确认" },
  { id: "lg2", name: "林知遥", org: "Relay Cloud", track: "前端架构", status: "已确认" },
  { id: "lg3", name: "陈思远", org: "Aster AI", track: "Agent UI", status: "待回执" },
  { id: "lg4", name: "王浩然", org: "Sentriq", track: "可观测性", status: "已确认" },
];

const LANYARD_EXPENSES = [
  { id: "le1", item: "主会场场地与视听设备租赁", cat: "场地", amount: "¥68,000", status: "已结清" },
  { id: "le2", item: "开源周纪念徽章与工作牌制作", cat: "物料", amount: "¥14,200", status: "已结清" },
  { id: "le3", item: "讲师差旅及酒店预订", cat: "差旅", amount: "¥22,400", status: "审批中" },
];

export function LanyardEventView() {
  const [nav, setNav] = useState<"overview" | "schedule" | "guests" | "budget">("overview");
  const [dayFilter, setDayFilter] = useState<"Day 1" | "Day 2" | "Day 3">("Day 1");
  const [tasks, setTasks] = useState({ stage: true, badges: true, live: false });
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <EnterpriseShell
      brand={<BrandTile letter="L" tone="accent" />}
      brandSub="Lanyard 活动策划台"
      headerLeft={<span className="text-[12.5px] font-medium text-fg">河岸开源周 2026</span>}
      headerRight={
        <Button variant="primary" size="xs" onPress={() => setModalOpen(true)}>
          <Plus className="size-3.5" />
          <span>{nav === "guests" ? "邀请嘉宾" : nav === "budget" ? "登记支出" : "添加日程"}</span>
        </Button>
      }
      notificationCount={4}
      activeNav={nav}
      onNavChange={(id) => setNav(id as typeof nav)}
      sidebarItems={[
        { id: "overview", label: "概览", group: "活动工作台", icon: <ChartColumn /> },
        { id: "schedule", label: "日程排期", group: "活动工作台", icon: <Calendar />, badge: LANYARD_SESSIONS.length },
        { id: "guests", label: "嘉宾名录", group: "活动工作台", icon: <Persons />, badge: 14 },
        { id: "budget", label: "预算台账", group: "活动工作台", icon: <Ticket /> },
      ]}
      sidebarFooter={
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-[11.5px] text-fg-secondary">
            <span>筹备进度</span>
            <span className="w-num font-mono font-semibold text-fg">67%</span>
          </div>
          <ProgressBar value={67} size="sm" showValue={false} />
        </div>
      }
    >
      <div className="flex flex-col gap-4 p-5">
        {nav === "overview" && (
          <>
            <Alert
              tone="info"
              title="距「河岸开源周 2026」开幕还有 10 天"
              description="当前已完成讲师议题终审与主会场搭建排期。"
              action={<Button variant="secondary" size="xs" onPress={() => setNav("schedule")}>查看日程</Button>}
            />

            <Card elevation="paper">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Chip tone="accent" size="xs">筹备中</Chip>
                    <Chip tone="neutral" size="xs">第 3 届</Chip>
                  </div>
                  <h2 className="mt-2 text-[19px] font-semibold text-fg">河岸开源周 2026 · 城市数字枢纽</h2>
                  <p className="mt-1 text-[12.5px] text-fg-secondary">2026 年 11 月 6 日 – 8 日 · 预计参会开发者 850 人</p>
                </div>
                <div className="flex items-center gap-4">
                  <AvatarGroup maxLabel="+9">
                    <Avatar name="周予安" size="sm" tone="accent" />
                    <Avatar name="林知遥" size="sm" tone="success" />
                    <Avatar name="陈思远" size="sm" tone="warning" />
                  </AvatarGroup>
                  <div className="flex flex-col items-end gap-1">
                    <span className="w-num font-mono text-[13px] font-semibold text-fg">67%</span>
                    <ProgressBar value={67} size="sm" showValue={false} className="w-24" />
                  </div>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <KpiCard compact label="已确认议程" value="18 场" tone="accent" />
              <KpiCard compact label="受邀嘉宾" value="14 位" tone="success" />
              <KpiCard compact label="已报名参会" value="742" trend={{ value: "18%", direction: "up" }} />
              <KpiCard compact label="预算执行率" value="62.4%" footnote="总额 ¥180,000" />
            </div>

            <Card elevation="paper">
              <Card.Title>开闭幕关键检查清单</Card.Title>
              <div className="mt-2.5 flex flex-col gap-2.5">
                <Checkbox checked={tasks.stage} onChange={(v) => setTasks((t) => ({ ...t, stage: v }))} label="主会场 LED 调试与双机位推流确认" />
                <Checkbox checked={tasks.badges} onChange={(v) => setTasks((t) => ({ ...t, badges: v }))} label="NFC 参会挂牌印刷并完成分拣" />
                <Checkbox checked={tasks.live} onChange={(v) => setTasks((t) => ({ ...t, live: v }))} label="线上英文同传字幕流压测" />
              </div>
            </Card>
          </>
        )}

        {nav === "schedule" && (
          <div className="flex flex-col gap-3">
            <Segment
              size="xs"
              value={dayFilter}
              onChange={setDayFilter}
              options={[
                { value: "Day 1", label: "Day 1 · 开幕" },
                { value: "Day 2", label: "Day 2 · 工程专场" },
                { value: "Day 3", label: "Day 3 · 开源圆桌" },
              ]}
            />
            <div className="flex flex-col gap-2.5">
              {LANYARD_SESSIONS.filter((s) => s.day === dayFilter).map((s) => (
                <Card key={s.id} elevation="paper">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[12px] font-semibold text-accent">{s.time}</span>
                        <Chip tone="neutral" size="xs">{s.room}</Chip>
                      </div>
                      <div className="mt-1 text-[14px] font-semibold text-fg">{s.title}</div>
                      <div className="mt-0.5 text-[12px] text-fg-muted">讲师：{s.speaker} · 预约 {s.cap}</div>
                    </div>
                    <Button variant="secondary" size="xs" onPress={() => toast.info(`已打开议程 ${s.title}`)}>编辑</Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {nav === "guests" && (
          <DataTable
            rows={LANYARD_GUESTS}
            getRowId={(g) => g.id}
            columns={[
              { key: "name", header: "嘉宾", render: (g) => <span className="font-medium">{g.name}</span> },
              { key: "org", header: "机构/项目", render: (g) => <span className="text-fg-secondary">{g.org}</span> },
              { key: "track", header: "专场方向", render: (g) => <Chip tone="accent" size="xs">{g.track}</Chip> },
              { key: "status", header: "回执状态", align: "right", render: (g) => <Chip tone={g.status === "已确认" ? "success" : "warning"} size="xs">{g.status}</Chip> },
            ]}
          />
        )}

        {nav === "budget" && (
          <DataTable
            rows={LANYARD_EXPENSES}
            getRowId={(e) => e.id}
            columns={[
              { key: "item", header: "支出项", render: (e) => <span className="font-medium">{e.item}</span> },
              { key: "cat", header: "分类", render: (e) => <Chip tone="neutral" size="xs">{e.cat}</Chip> },
              { key: "amount", header: "金额", align: "right", render: (e) => <span className="w-num font-mono font-semibold">{e.amount}</span> },
              { key: "status", header: "结算状态", align: "right", render: (e) => <Chip tone={e.status === "已结清" ? "success" : "warning"} size="xs">{e.status}</Chip> },
            ]}
          />
        )}
      </div>

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="新增活动条目"
        footer={
          <>
            <Button variant="secondary" onPress={() => setModalOpen(false)}>取消</Button>
            <Button variant="primary" onPress={() => { setModalOpen(false); toast.success("已加入活动策划台"); }}>确认添加</Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <Input label="条目名称" placeholder="输入议程标题或嘉宾姓名…" />
          <NumberField label="预计席位 / 金额" defaultValue={120} />
        </div>
      </Dialog>
    </EnterpriseShell>
  );
}
