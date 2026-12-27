import { useState } from "react";
import {
  Bookmark,
  MusicNote,
  Pause,
  Play,
  Sparkles,
} from "@gravity-ui/icons";
import {
  Avatar,
  AvatarGroup,
  Button,
  Card,
  Checkbox,
  Chip,
  DataTable,
  Dialog,
  Input,
  ProgressBar,
  Segment,
  Slider,
  Switch,
  cn,
  toast,
} from "@washi/web";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { BrandTile, MetricTile } from "./TemplateChrome";

/* ==================== 11. swiss: Büro Raster ==================== */
const SWISS_WORKS = [
  { id: "w1", num: "01", title: "Kunsthalle Basel Monograph", disc: "Editorial", year: "2026", client: "Kunsthalle" },
  { id: "w2", num: "02", title: "SBB Wayfinding System v4", disc: "Wayfinding", year: "2025", client: "Swiss Rail" },
  { id: "w3", num: "03", title: "Zürich Triennale Identity", disc: "Identity", year: "2026", client: "Triennale" },
  { id: "w4", num: "04", title: "Helvetia Modular Exhibition", disc: "Exhibition", year: "2025", client: "Museum CH" },
];

export function SwissGridView() {
  const [disc, setDisc] = useState<"All" | "Identity" | "Editorial" | "Exhibition" | "Wayfinding">("All");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const items = SWISS_WORKS.filter((w) => disc === "All" || w.disc === disc);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas text-fg">
      <div className="flex items-center justify-between border-b border-border bg-surface px-6 py-2 font-mono text-[11px] text-fg-muted">
        <span>BÜRO RASTER · ZÜRICH (47.3769° N, 8.5417° E)</span>
        <span>EST. 2014</span>
      </div>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface px-6 py-4">
        <div className="flex items-center gap-2.5">
          <span className="size-3.5 bg-danger" />
          <span className="text-[16px] font-bold tracking-[-0.02em] text-fg">Büro Raster</span>
        </div>
        <div className="flex items-center gap-2">
          <Segment
            size="xs"
            value={viewMode}
            onChange={setViewMode}
            options={[
              { value: "grid", label: "Grid" },
              { value: "list", label: "Index" },
            ]}
          />
          <Button variant="ink" size="xs" onPress={() => toast.info("已开启项目合作表单")}>
            Start a project
          </Button>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1040px] flex-col gap-6 p-6">
        <div className="border-b border-border pb-6">
          <h2 className="text-[28px] font-bold leading-[1.12] tracking-[-0.03em] text-fg sm:text-[36px]">
            SYSTEMATIC TYPOGRAPHY &amp; EDITORIAL ARCHITECTURE.
          </h2>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {(["All", "Identity", "Editorial", "Exhibition", "Wayfinding"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDisc(d)}
                className={cn(
                  "cursor-pointer rounded-[4px] border px-2.5 py-1 text-[12px] font-medium transition-colors",
                  disc === d ? "border-fg bg-fg text-surface" : "border-border bg-surface text-fg-secondary hover:text-fg"
                )}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {items.map((w) => (
              <Card key={w.id} elevation="paper">
                <div className="flex items-center justify-between font-mono text-[11px] text-fg-muted">
                  <span>{w.num} / {w.disc}</span>
                  <span>{w.year}</span>
                </div>
                <div className="my-2 flex h-28 items-end border border-border bg-fg p-4 text-surface">
                  <span className="text-[18px] font-bold tracking-[-0.02em]">{w.title}</span>
                </div>
                <div className="flex justify-between text-[12.5px] text-fg-secondary">
                  <span>Client: {w.client}</span>
                  <span className="font-medium text-fg">Case Study →</span>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <DataTable
            rows={items}
            getRowId={(r) => r.id}
            columns={[
              { key: "num", header: "NO.", render: (r) => <span className="font-mono">{r.num}</span> },
              { key: "title", header: "PROJECT", render: (r) => <span className="font-semibold">{r.title}</span> },
              { key: "client", header: "CLIENT", render: (r) => <span>{r.client}</span> },
              { key: "disc", header: "DISCIPLINE", render: (r) => <Chip tone="neutral" size="xs">{r.disc}</Chip> },
              { key: "year", header: "YEAR", align: "right", render: (r) => <span className="font-mono">{r.year}</span> },
            ]}
          />
        )}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <MetricTile label="Archive Works" value="142" />
          <MetricTile label="Monographs" value="28" tone="danger" delta="Red Dot" />
          <MetricTile label="Public Systems" value="19" />
          <MetricTile label="Years Active" value="12" />
        </div>
      </div>
    </div>
  );
}

/* ==================== 12. bento: Cove AI Workspace ==================== */
const COVE_VELOCITY = [
  { w: "W1", v: 24 },
  { w: "W2", v: 32 },
  { w: "W3", v: 29 },
  { w: "W4", v: 46 },
  { w: "W5", v: 58 },
];

export function BentoShowcaseView() {
  const [tasks, setTasks] = useState({ spec: true, sync: false, qa: true });

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas text-fg">
      <header className="flex h-[52px] items-center justify-between border-b border-border bg-surface px-6">
        <div className="flex items-center gap-2">
          <BrandTile letter="C" tone="accent" />
          <span className="font-semibold text-fg">Cove</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="xs" onPress={() => toast.info("已切换团队演示模式")}>Live Demo</Button>
          <Button variant="ink" size="xs" onPress={() => toast.success("欢迎进入 Cove 工作台")}>Start Workspace</Button>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1060px] flex-col gap-6 p-6">
        <div className="max-w-[600px]">
          <Chip tone="accent" size="xs">Cove · AI Workspace</Chip>
          <h2 className="mt-2 text-[28px] font-semibold leading-[1.16] tracking-[-0.024em] text-fg">
            Notes, docs, tasks &amp; team memory in one structured grid.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {/* AI Tile */}
          <Card elevation="paper" className="bg-fg text-surface md:col-span-7">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium opacity-80">
                <Sparkles className="size-3.5" /> Cove Memory Synthesis
              </span>
              <span className="font-mono text-[11px] opacity-70">⌘J</span>
            </div>
            <h3 className="mt-3 text-[19px] font-semibold">自动串联周报、设计评审与研发工单</h3>
            <p className="mt-1.5 text-[13px] opacity-80">
              从 42 份关联文档中实时提炼阻塞项，直接同步到对应项目任务列表。
            </p>
            <div className="mt-4 rounded-[8px] border border-border/20 bg-surface/10 p-3 font-mono text-[12px]">
              &gt; Found 3 dependency changes affecting Q4 token release.
            </div>
          </Card>

          {/* Chart Tile */}
          <Card elevation="paper" className="md:col-span-5">
            <Card.Title>知识库活跃度</Card.Title>
            <Card.Description>本周协作编辑频次 +38%</Card.Description>
            <div className="mt-2 h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={COVE_VELOCITY}>
                  <XAxis dataKey="w" tick={{ fontSize: 11, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="v" fill="var(--w-chart-1)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Tasks Tile */}
          <Card elevation="paper" className="md:col-span-5">
            <Card.Title>今日协同清单</Card.Title>
            <div className="mt-2 flex flex-col gap-2.5">
              <Checkbox checked={tasks.spec} onChange={(v) => setTasks((s) => ({ ...s, spec: v }))} label="同步组件库设计令牌规范" />
              <Checkbox checked={tasks.sync} onChange={(v) => setTasks((s) => ({ ...s, sync: v }))} label="审核桌面客户端发版日志" />
              <Checkbox checked={tasks.qa} onChange={(v) => setTasks((s) => ({ ...s, qa: v }))} label="确认移动端折叠导航交互" />
            </div>
          </Card>

          {/* Team Avatars Tile */}
          <Card elevation="paper" className="md:col-span-4">
            <Card.Title>在线协作成员</Card.Title>
            <Card.Description>实时多人文档编辑零冲突</Card.Description>
            <div className="mt-4">
              <AvatarGroup maxLabel="+14">
                <Avatar name="周予安" tone="accent" />
                <Avatar name="林知遥" tone="success" />
                <Avatar name="陈思远" tone="warning" />
                <Avatar name="王浩然" tone="neutral" />
              </AvatarGroup>
            </div>
          </Card>

          {/* Stat Tile */}
          <Card elevation="paper" className="justify-between md:col-span-3">
            <div className="text-[12px] text-fg-muted">搜索召回准确率</div>
            <div className="w-num text-[32px] font-semibold tracking-[-0.03em] text-fg">99.4%</div>
            <Chip tone="success" size="xs">P99 &lt; 45ms</Chip>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ==================== 13. aurora: Lumen AI Observability ==================== */
const LUMEN_BARS = [
  { s: "01", v: 34 }, { s: "02", v: 42 }, { s: "03", v: 39 }, { s: "04", v: 58 },
  { s: "05", v: 51 }, { s: "06", v: 64 }, { s: "07", v: 49 }, { s: "08", v: 72 },
];

export function AuroraLandingView() {
  const [consoleTab, setConsoleTab] = useState<"overview" | "traces" | "spend">("overview");
  const [guardrail, setGuardrail] = useState(true);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas text-fg">
      <header className="flex h-[52px] items-center justify-between border-b border-border bg-surface px-6">
        <div className="flex items-center gap-2">
          <BrandTile letter="L" tone="accent" />
          <span className="font-semibold text-fg">Lumen</span>
          <Chip tone="accent" size="xs">AI Observability</Chip>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="xs" onPress={() => toast.info("登录演示工作区")}>Sign in</Button>
          <Button variant="primary" size="xs" onPress={() => toast.success("已接入实时 Trace 流")}>Start Monitoring</Button>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1060px] flex-col gap-6 p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[560px]">
            <h2 className="text-[28px] font-semibold tracking-[-0.025em] text-fg">
              Real-time AI tracing, spend control &amp; latency guardrails.
            </h2>
            <p className="mt-1.5 text-[13.5px] text-fg-secondary">
              端到端追踪每一次 Prompt 调用、Token 成本与合规护栏触发状态。
            </p>
          </div>
          <Switch checked={guardrail} onChange={setGuardrail} label="PII 自动脱敏护栏" />
        </div>

        {/* Framed Console Window */}
        <Card elevation="raised" padding="none">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-muted/50 px-4 py-2.5">
            <span className="font-mono text-[12px] font-semibold text-fg">Lumen Live Console · prod-router</span>
            <Segment
              size="xs"
              value={consoleTab}
              onChange={setConsoleTab}
              options={[
                { value: "overview", label: "Overview" },
                { value: "traces", label: "Traces" },
                { value: "spend", label: "Spend" },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-3">
            <div className="grid grid-cols-3 gap-3 lg:col-span-3">
              <MetricTile label="Traces / min" value="12,480" delta="+14%" tone="accent" />
              <MetricTile label="TTFT P95" value="218 ms" delta="-19ms" tone="success" />
              <MetricTile label="Guardrail Blocks" value={guardrail ? "14" : "0"} delta={guardrail ? "Active" : "Paused"} tone="warning" />
            </div>

            <div className="rounded-[8px] border border-border p-3.5 lg:col-span-2">
              <div className="mb-2 text-[12.5px] font-semibold text-fg">
                {consoleTab === "overview" ? "Model Call Throughput" : consoleTab === "traces" ? "Span Duration Waterfall" : "Hourly Token Spend"}
              </div>
              <div className="h-36 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={LUMEN_BARS}>
                    <XAxis dataKey="s" tick={{ fontSize: 11, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="v" fill="var(--w-chart-1)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="flex flex-col gap-2 rounded-[8px] border border-border bg-surface-muted/40 p-3.5">
              <div className="text-[12.5px] font-semibold text-fg">Active Models</div>
              {[
                { m: "claude-4.5-sonnet", ok: "99.9%" },
                { m: "gpt-5-mini", ok: "99.7%" },
                { m: "gemini-3-flash", ok: "99.8%" },
              ].map((item) => (
                <div key={item.m} className="flex items-center justify-between rounded-[6px] border border-border bg-surface px-2.5 py-2 text-[12px]">
                  <span className="font-mono">{item.m}</span>
                  <Chip tone="success" size="xs">{item.ok}</Chip>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ==================== 14. glass: Prism Music Streaming ==================== */
const PRISM_CHARTS = [
  { id: "pc1", title: "Refraction (Club Edit)", artist: "Solstice", cat: "Electronic", dur: "03:48" },
  { id: "pc2", title: "Paper Lanterns", artist: "Yuna Mori", cat: "Indie", dur: "04:05" },
  { id: "pc3", title: "Nightfall Terminal", artist: "Kestrel Audio", cat: "Global", dur: "03:21" },
];

export function PrismControlView() {
  const [chartCat, setChartCat] = useState<"Global" | "Indie" | "Electronic">("Global");
  const [playing, setPlaying] = useState(true);
  const [vol, setVol] = useState(72);
  const [trialOpen, setTrialOpen] = useState(false);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas text-fg">
      <header className="flex h-[52px] items-center justify-between border-b border-border bg-surface px-6">
        <div className="flex items-center gap-2">
          <BrandTile letter="P" tone="accent" />
          <span className="font-semibold text-fg">Prism</span>
          <Chip tone="neutral" size="xs">Lossless Streaming</Chip>
        </div>
        <Button variant="primary" size="xs" onPress={() => setTrialOpen(true)}>Start Hi-Res Trial</Button>
      </header>

      <div className="mx-auto grid max-w-[1040px] grid-cols-1 gap-5 p-6 lg:grid-cols-12">
        <Card elevation="paper" className="lg:col-span-5">
          <Chip tone="accent" size="xs">Now Playing</Chip>
          <h2 className="mt-2 text-[22px] font-semibold text-fg">Sound, refracted.</h2>
          <p className="text-[12.5px] text-fg-secondary">Refraction (Club Edit) · Solstice</p>
          <div className="mt-4 rounded-[8px] border border-border bg-surface-muted/50 p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[12px] text-fg-muted">01:42 / 03:48</span>
              <Button variant="ink" size="xs" iconOnly aria-label="播放暂停" onPress={() => setPlaying((p) => !p)}>
                {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
              </Button>
            </div>
            <div className="mt-3">
              <div className="mb-1 flex justify-between text-[11.5px] text-fg-muted">
                <span>Master Output</span>
                <span className="w-num font-mono">{vol}%</span>
              </div>
              <Slider minValue={0} maxValue={100} value={vol} onChange={(v) => setVol(Number(v))} />
            </div>
          </div>
        </Card>

        <Card elevation="paper" className="lg:col-span-7">
          <div className="flex items-center justify-between">
            <Card.Title>Top Charts</Card.Title>
            <Segment
              size="xs"
              value={chartCat}
              onChange={setChartCat}
              options={[
                { value: "Global", label: "Global" },
                { value: "Indie", label: "Indie" },
                { value: "Electronic", label: "Electronic" },
              ]}
            />
          </div>
          <div className="mt-3 divide-y divide-separator rounded-[8px] border border-border">
            {PRISM_CHARTS.map((c) => (
              <div key={c.id} className="flex items-center justify-between px-3.5 py-2.5">
                <div className="flex items-center gap-2.5">
                  <MusicNote className="size-4 text-accent" />
                  <div>
                    <div className="text-[13px] font-medium text-fg">{c.title}</div>
                    <div className="text-[11.5px] text-fg-muted">{c.artist} · {c.cat}</div>
                  </div>
                </div>
                <span className="w-num font-mono text-[12px] text-fg-muted">{c.dur}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Dialog
        open={trialOpen}
        onClose={() => setTrialOpen(false)}
        title="开启 Prism 无损试听"
        footer={<Button variant="primary" onPress={() => { setTrialOpen(false); toast.success("已激活 30 天无损会员"); }}>确认开启</Button>}
      >
        <p className="text-[13px] text-fg-secondary">支持 24-bit / 192kHz FLAC 与多终端同步队列。</p>
      </Dialog>
    </div>
  );
}

/* ==================== 15. liquid-glass: Prism Spatial Player ==================== */
export function SpatialPlayerView() {
  const [wallpaper, setWallpaper] = useState<"Dusk" | "Tide">("Dusk");
  const [frost, setFrost] = useState(65);
  const [reduceTransp, setReduceTransp] = useState(false);
  const [focusMode, setFocusMode] = useState(true);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas p-6 text-fg">
      <div className="mx-auto flex max-w-[1020px] flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-border bg-surface px-4 py-3">
          <div className="flex items-center gap-2">
            <BrandTile letter="P" tone="ink" />
            <span className="font-semibold">Prism · Spatial Player</span>
            <Chip tone="accent" size="xs">{wallpaper} Scene</Chip>
          </div>
          <Segment
            size="xs"
            value={wallpaper}
            onChange={setWallpaper}
            options={[
              { value: "Dusk", label: "Dusk" },
              { value: "Tide", label: "Tide" },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card elevation="paper">
            <Card.Title>Spatial Transport</Card.Title>
            <Card.Description>Depth Layer Controls</Card.Description>
            <div className="mt-3 flex flex-col gap-3 rounded-[8px] border border-border bg-surface-muted/50 p-4">
              <div className="text-[15px] font-semibold">Velvet Horizon</div>
              <div className="text-[12px] text-fg-muted">Prism Ensemble · Spatial Dolby</div>
              <ProgressBar value={48} size="sm" showValue={false} />
            </div>
          </Card>

          <Card elevation="paper">
            <Card.Title>Material Appearance</Card.Title>
            <div className="mt-3 flex flex-col gap-3">
              <div>
                <div className="mb-1 flex justify-between text-[12px]">
                  <span>Frost Intensity</span>
                  <span className="w-num font-mono">{frost}%</span>
                </div>
                <Slider minValue={10} maxValue={100} value={frost} onChange={(v) => setFrost(Number(v))} />
              </div>
              <Switch checked={reduceTransp} onChange={setReduceTransp} label="Reduce Transparency" />
            </div>
          </Card>

          <Card elevation="paper">
            <Card.Title>Control Centre</Card.Title>
            <div className="mt-3 flex flex-col gap-2.5">
              <div className="flex items-center justify-between rounded-[6px] border border-border bg-surface-muted/50 px-3 py-2">
                <span className="text-[12.5px] font-medium">Focus Mode</span>
                <Switch size="sm" checked={focusMode} onChange={setFocusMode} />
              </div>
              <div className="rounded-[6px] border border-border bg-surface-muted/50 px-3 py-2 text-[12px] text-fg-secondary">
                AirPlay Target: Studio Monitors
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ==================== 16. neubrutalism: LOUDMOUTH Print Club ==================== */
export function LoudmouthStoreView() {
  const [issue, setIssue] = useState("issue-14");
  const [clubOpen, setClubOpen] = useState(false);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas text-fg">
      <div className="border-b-2 border-fg bg-fg px-4 py-1.5 font-mono text-[11.5px] font-semibold text-surface">
        ISSUE #14 RISOGRAPH ZINE · PRINT RUN LIMITED TO 500 COPIES · WORKSHOP OPEN
      </div>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-fg bg-surface px-6 py-3.5">
        <span className="rounded-[4px] border-2 border-fg bg-warning-soft px-2.5 py-1 text-[15px] font-black tracking-tight text-fg">
          LOUDMOUTH
        </span>
        <Button variant="ink" size="xs" onPress={() => setClubOpen(true)}>
          Join the Club
        </Button>
      </header>

      <div className="mx-auto flex max-w-[1020px] flex-col gap-5 p-6">
        <div className="rounded-[8px] border-2 border-fg bg-surface p-6 shadow-raised">
          <Chip tone="warning" size="xs">Monthly Risograph + Podcast</Chip>
          <h2 className="mt-2 text-[28px] font-black tracking-[-0.02em] text-fg">
            LOUD PRINT. RAW INK. ZERO ALGORITHMS.
          </h2>
          <p className="mt-1.5 text-[13.5px] text-fg-secondary">
            每期包含 48 页双色孔版印刷杂志、折页海报、贴纸套组与主创播客解锁码。
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { id: "issue-14", title: "48 Riso Pages", desc: "Soy ink on 140gsm stock" },
            { id: "poster", title: "Fold-out Poster", desc: "A2 numbered lithograph" },
            { id: "stickers", title: "Sticker Sheet", desc: "16 die-cut vinyl decals" },
            { id: "podcast", title: "Podcast Feed", desc: "Unabridged studio audio" },
          ].map((feat) => (
            <button
              key={feat.id}
              type="button"
              onClick={() => setIssue(feat.id)}
              className={cn(
                "cursor-pointer rounded-[8px] border-2 border-fg p-4 text-left transition-colors",
                issue === feat.id ? "bg-accent-soft" : "bg-surface hover:bg-surface-muted"
              )}
            >
              <div className="text-[14px] font-bold text-fg">{feat.title}</div>
              <div className="mt-1 text-[12px] text-fg-secondary">{feat.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <Dialog
        open={clubOpen}
        onClose={() => setClubOpen(false)}
        title="加入 LOUDMOUTH Print Club"
        footer={<Button variant="ink" onPress={() => { setClubOpen(false); toast.success("订阅已登记"); }}>确认订阅</Button>}
      >
        <Input label="收件邮箱" placeholder="you@studio.org" />
      </Dialog>
    </div>
  );
}

/* ==================== 17. editorial: The Long Margin ==================== */
const ISSUE_ARTICLES = [
  { id: "a1", cat: "Essays", title: "On the Permanence of Local Ledgers", author: "Eleanor Vance", min: "14 min" },
  { id: "a2", cat: "Reportage", title: "Subsea Cables & Coastal Latency Stations", author: "M. Takahashi", min: "22 min" },
  { id: "a3", cat: "Criticism", title: "Why Density Returned to Enterprise Software", author: "Clara Lind", min: "9 min" },
  { id: "a4", cat: "Interviews", title: "A Conversation with Typographic Archivist H. Meier", author: "J. Park", min: "18 min" },
];

export function EditorialReaderView() {
  const [cat, setCat] = useState<"All" | "Essays" | "Reportage" | "Criticism" | "Interviews">("All");
  const [broadsheet, setBroadsheet] = useState(true);
  const [savedIds, setSavedIds] = useState<string[]>(["a1"]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas text-fg">
      <header className="border-b border-border bg-surface px-6 py-4">
        <div className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[10.5px] tracking-[0.08em] text-fg-muted uppercase">
              Vol. XI · No. 4 · Winter 2026
            </div>
            <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-fg">The Long Margin</h2>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="xs" onPress={() => setBroadsheet((b) => !b)}>
              {broadsheet ? "双栏宽版" : "单栏精读"}
            </Button>
            <Chip tone="accent" size="xs">已收藏 {savedIds.length}</Chip>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1040px] flex-col gap-5 p-6">
        <div className="flex flex-wrap gap-1.5 border-b border-border pb-3">
          {(["All", "Essays", "Reportage", "Criticism", "Interviews"] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={cn(
                "cursor-pointer rounded-[5px] px-2.5 py-1 text-[12px] font-medium",
                cat === c ? "bg-fg text-surface" : "text-fg-secondary hover:bg-surface-muted"
              )}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <article className="rounded-[10px] border border-border bg-surface p-6 lg:col-span-8">
            <div className="font-mono text-[11px] text-fg-muted uppercase">Lead Feature · The Archive Issue</div>
            <h3 className="mt-2 text-[22px] font-semibold leading-[1.25] text-fg">
              Architectures That Outlive Their Frameworks
            </h3>
            <div className={cn("mt-4 gap-6 text-[13.5px] leading-[22px] text-fg-secondary", broadsheet ? "columns-1 md:columns-2" : "max-w-[560px]")}>
              <p>
                Durable software interfaces rely on clear structural grammar: crisp 1px boundaries, disciplined typographic hierarchy, and semantic tokens decoupled from transient surface trends.
              </p>
              <p className="mt-3">
                When console chrome steps back into quiet, predictable rules, dense engineering workflows become effortless to scan across desktops and browsers alike.
              </p>
            </div>
          </article>

          <aside className="flex flex-col gap-3 lg:col-span-4">
            <Card elevation="paper">
              <Card.Title>From the Issue</Card.Title>
              <div className="mt-2 flex flex-col gap-2.5">
                {ISSUE_ARTICLES.filter((a) => cat === "All" || a.cat === cat).map((a) => (
                  <div key={a.id} className="flex items-start justify-between gap-2 border-t border-separator pt-2.5 first:border-t-0 first:pt-0">
                    <div>
                      <div className="text-[12.5px] font-medium text-fg">{a.title}</div>
                      <div className="text-[11px] text-fg-muted">{a.author} · {a.min}</div>
                    </div>
                    <Button variant="ghost" size="xs" iconOnly aria-label="收藏" onPress={() => toggleSave(a.id)}>
                      <Bookmark className={cn("size-3.5", savedIds.includes(a.id) && "text-accent")} />
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}
