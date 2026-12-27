import { useState } from "react";
import {
  ArrowDownToLine,
  ArrowRotateRight,
  Bell,
  ChartColumn,
  Cloud,
  CloudCheck,
  Code,
  Copy,
  Cpu,
  CreditCard,
  Database,
  Display,
  FileText,
  Folder,
  Gear,
  Globe,
  Lock,
  MusicNote,
  Pause,
  Person,
  Play,
  Plus,
  Server,
  ShieldCheck,
  Sliders,
  Star,
  Terminal,
  Thunderbolt,
  TrashBin,
} from "@gravity-ui/icons";
import {
  Button,
  Card,
  Chip,
  DataTable,
  Dialog,
  Drawer,
  Input,
  KpiCard,
  ProgressBar,
  RadioGroup,
  SearchField,
  Segment,
  Select,
  Slider,
  Switch,
  Textarea,
  cn,
  toast,
} from "@washi/web";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BrandTile, EnterpriseShell, MetricTile } from "./TemplateChrome";

/* ==================== 01. macos-light: Kestrel Library Sync ==================== */
interface SyncItem {
  id: string;
  folder: string;
  path: string;
  status: "synced" | "syncing" | "paused" | "conflict";
  files: number;
  size: string;
  updated: string;
}

const INITIAL_SYNC_ITEMS: SyncItem[] = [
  { id: "s1", folder: "Design Tokens", path: "~/Kestrel/design-tokens", status: "synced", files: 142, size: "18.4 MB", updated: "2 分钟前" },
  { id: "s2", folder: "Brand Assets 2026", path: "~/Kestrel/brand-2026", status: "syncing", files: 68, size: "412 MB", updated: "正在上传 64%" },
  { id: "s3", folder: "Release Archive", path: "~/Kestrel/releases", status: "paused", files: 310, size: "1.8 GB", updated: "已暂停" },
  { id: "s4", folder: "Client Spec v4.md", path: "~/Kestrel/docs/spec-v4.md", status: "conflict", files: 1, size: "248 KB", updated: "存在 2 个版本冲突" },
];

export function KestrelSyncView() {
  const [nav, setNav] = useState("all");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState(INITIAL_SYNC_ITEMS);
  const [autoSync, setAutoSync] = useState(true);
  const [bwLimit, setBwLimit] = useState(false);

  const visible = items.filter((item) => {
    if (nav !== "all" && item.status !== nav) return false;
    if (!query.trim()) return true;
    return item.folder.toLowerCase().includes(query.trim().toLowerCase());
  });

  const resolveConflict = (id: string) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: "synced", updated: "已保留本地版本 · 刚刚" } : i))
    );
    toast.success("已解决文件冲突并恢复同步");
  };

  const togglePause = (id: string) => {
    setItems((prev) =>
      prev.map((i) =>
        i.id === id
          ? {
              ...i,
              status: i.status === "paused" ? "synced" : "paused",
              updated: i.status === "paused" ? "已恢复 · 刚刚" : "已暂停",
            }
          : i
      )
    );
  };

  return (
    <EnterpriseShell
      brand={<BrandTile letter="K" tone="accent" />}
      brandSub="Kestrel Sync"
      searchValue={query}
      onSearchChange={setQuery}
      searchPlaceholder="搜索同步目录…"
      headerRight={
        <Button
          variant="primary"
          size="xs"
          onPress={() => {
            setItems((prev) =>
              prev.map((i) => (i.status === "syncing" ? { ...i, status: "synced", updated: "刚刚完成" } : i))
            );
            toast.success("已完成全库增量校验");
          }}
        >
          <ArrowRotateRight className="size-3.5" />
          <span>立即同步</span>
        </Button>
      }
      activeNav={nav}
      onNavChange={setNav}
      sidebarItems={[
        { id: "all", label: "全部目录", group: "同步队列", icon: <Folder />, badge: items.length },
        { id: "synced", label: "已同步", group: "同步队列", icon: <CloudCheck />, badge: items.filter((i) => i.status === "synced").length },
        { id: "syncing", label: "传输中", group: "同步队列", icon: <Cloud />, badge: items.filter((i) => i.status === "syncing").length },
        { id: "conflict", label: "冲突待处理", group: "同步队列", icon: <Sliders />, badge: items.filter((i) => i.status === "conflict").length },
      ]}
      sidebarFooter={
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11.5px] text-fg-secondary">
            <span>已用云空间</span>
            <span className="w-num font-mono">14.2 / 50 GB</span>
          </div>
          <ProgressBar value={28} size="sm" showValue={false} />
        </div>
      }
      statusLeft={<span>桌面客户端 v3.8.2 · 在线</span>}
      statusRight={<span>上行 4.2 MB/s · 延迟 18ms</span>}
    >
      <div className="flex flex-col gap-5 p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <MetricTile label="托管文件数" value="521" delta="+12 今日" tone="accent" />
          <MetricTile label="同步健康度" value="99.4%" delta="1 项冲突" tone="warning" />
          <MetricTile label="最近快照" value="14:20" delta="加密校验通过" tone="success" />
        </div>

        <Card elevation="paper" padding="none">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div>
              <h2 className="text-[14px] font-semibold text-fg">受管同步目录</h2>
              <p className="text-[12px] text-fg-muted">点击暂停或快速解决版本分叉</p>
            </div>
            <Chip tone="accent" size="xs">macOS 分组列表</Chip>
          </div>
          <div className="divide-y divide-separator">
            {visible.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-surface-muted/40">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-[6px] border border-border bg-surface-muted text-fg-secondary">
                    <Folder className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[13.5px] font-medium text-fg">{item.folder}</div>
                    <div className="truncate font-mono text-[11.5px] text-fg-muted">
                      {item.path} · {item.files} 项 · {item.size}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Chip
                    tone={
                      item.status === "synced"
                        ? "success"
                        : item.status === "conflict"
                          ? "danger"
                          : item.status === "syncing"
                            ? "accent"
                            : "neutral"
                    }
                    size="xs"
                  >
                    {item.updated}
                  </Chip>
                  {item.status === "conflict" ? (
                    <Button variant="primary" size="xs" onPress={() => resolveConflict(item.id)}>
                      解决冲突
                    </Button>
                  ) : (
                    <Button variant="secondary" size="xs" onPress={() => togglePause(item.id)}>
                      {item.status === "paused" ? "恢复" : "暂停"}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card elevation="paper" padding="md">
          <div className="text-[13px] font-semibold text-fg">后台策略</div>
          <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-[8px] border border-border bg-surface-muted/40 px-3.5 py-2.5">
              <div>
                <div className="text-[13px] font-medium text-fg">文件变更实时增量推送</div>
                <div className="text-[11.5px] text-fg-muted">FSEvents 监听，耗时小于 200ms</div>
              </div>
              <Switch checked={autoSync} onChange={setAutoSync} />
            </div>
            <div className="flex items-center justify-between rounded-[8px] border border-border bg-surface-muted/40 px-3.5 py-2.5">
              <div>
                <div className="text-[13px] font-medium text-fg">会议模式上行限速</div>
                <div className="text-[11.5px] text-fg-muted">上限 2 MB/s，避免占用视频带宽</div>
              </div>
              <Switch checked={bwLimit} onChange={setBwLimit} />
            </div>
          </div>
        </Card>
      </div>
    </EnterpriseShell>
  );
}

/* ==================== 02. dark-dev: Relay Deploy Console ==================== */
interface DeploymentRow {
  id: string;
  build: string;
  branch: string;
  commit: string;
  status: "ready" | "building" | "failed";
  duration: string;
  author: string;
  time: string;
  logs: string[];
}

const DEPLOYMENTS: DeploymentRow[] = [
  {
    id: "d-4821",
    build: "B-4821",
    branch: "main",
    commit: "feat(gateway): add edge rate limiter",
    status: "ready",
    duration: "42s",
    author: "林知遥",
    time: "4 分钟前",
    logs: [
      "[14:18:02] Cloning acme/web-app@8f2c19a",
      "[14:18:14] pnpm build --filter web-app",
      "[14:18:38] Verified 124 static chunks (gzip 92 KB)",
      "[14:18:44] Promoted to production · edge-ap-east",
    ],
  },
  {
    id: "d-4820",
    build: "B-4820",
    branch: "release/v2.14",
    commit: "chore(tokens): tighten console borders",
    status: "building",
    duration: "29s",
    author: "周予安",
    time: "正在构建",
    logs: [
      "[14:21:10] Installing dependencies (cached)",
      "[14:21:19] Running typecheck + vitest (84/90)",
      "[14:21:31] Bundling worker routes...",
    ],
  },
  {
    id: "d-4819",
    build: "B-4819",
    branch: "fix/auth-cookie",
    commit: "fix: enforce samesite lax on subdomain",
    status: "failed",
    duration: "18s",
    author: "陈思远",
    time: "2 小时前",
    logs: [
      "[12:04:01] Running integration suite",
      "[12:04:15] ERR: cookie domain mismatch on staging",
      "[12:04:18] Build aborted with exit code 1",
    ],
  },
  {
    id: "d-4818",
    build: "B-4818",
    branch: "main",
    commit: "perf(table): virtualize 10k metrics rows",
    status: "ready",
    duration: "39s",
    author: "林知遥",
    time: "昨天",
    logs: ["[18:40:12] Build succeeded in 39s", "[18:40:14] Health check HTTP 200 OK"],
  },
];

const BUILD_SPARK = [
  { b: "B-4814", sec: 48 },
  { b: "B-4815", sec: 44 },
  { b: "B-4816", sec: 51 },
  { b: "B-4817", sec: 41 },
  { b: "B-4818", sec: 39 },
  { b: "B-4821", sec: 42 },
];

export function RelayDeployView() {
  const [nav, setNav] = useState("deployments");
  const [filter, setFilter] = useState<"all" | "ready" | "building" | "failed">("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState("d-4821");

  const filtered = DEPLOYMENTS.filter((d) => {
    if (filter !== "all" && d.status !== filter) return false;
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return d.commit.toLowerCase().includes(q) || d.branch.toLowerCase().includes(q) || d.build.includes(q);
  });

  const active = DEPLOYMENTS.find((d) => d.id === selectedId) ?? DEPLOYMENTS[0];

  return (
    <EnterpriseShell
      brand={<BrandTile letter="R" tone="ink" />}
      brandSub="Relay"
      headerLeft={
        <div className="flex items-center gap-2 text-[12.5px]">
          <span className="text-fg-muted">acme /</span>
          <span className="font-medium text-fg">web-app</span>
          <Chip tone="success" size="xs">production</Chip>
        </div>
      }
      searchValue={query}
      onSearchChange={setQuery}
      searchPlaceholder="过滤分支、构建号…"
      headerRight={
        <Button variant="primary" size="xs" onPress={() => toast.info("已触发手动生产发布")}>
          <Plus className="size-3.5" />
          <span>新建部署</span>
        </Button>
      }
      notificationCount={3}
      activeNav={nav}
      onNavChange={setNav}
      sidebarItems={[
        { id: "overview", label: "服务概览", group: "工作区", icon: <ChartColumn /> },
        { id: "deployments", label: "部署记录", group: "工作区", icon: <Thunderbolt />, badge: 4 },
        { id: "issues", label: "告警事件", group: "工作区", icon: <ShieldCheck />, badge: 3 },
        { id: "logs", label: "实时日志", group: "工作区", icon: <Terminal /> },
        { id: "p-web", label: "web-app", group: "项目", icon: <Code /> },
        { id: "p-api", label: "edge-gateway", group: "项目", icon: <Server /> },
      ]}
      sidebarFooter={<div className="font-mono text-[11px] text-success-fg">● All systems operational · v2.14.0</div>}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-4 p-5 lg:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Segment
              size="xs"
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "全部", badge: DEPLOYMENTS.length },
                { value: "ready", label: "已上线", badge: 2 },
                { value: "building", label: "构建中", badge: 1 },
                { value: "failed", label: "失败", badge: 1 },
              ]}
            />
            <span className="font-mono text-[11.5px] text-fg-muted">4 条近期发布</span>
          </div>

          <div className="overflow-hidden rounded-[10px] border border-border bg-surface divide-y divide-separator">
            {filtered.map((row) => {
              const selected = row.id === active.id;
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => setSelectedId(row.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors",
                    selected ? "bg-accent-soft/60" : "hover:bg-surface-muted/60"
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[12.5px] font-semibold text-fg">{row.build}</span>
                      <span className="truncate text-[13px] font-medium text-fg">{row.commit}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-[11.5px] text-fg-muted">
                      <span className="rounded-[4px] border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-[10.5px]">
                        {row.branch}
                      </span>
                      <span>{row.author}</span>
                      <span>· {row.time}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="w-num font-mono text-[11.5px] text-fg-secondary">{row.duration}</span>
                    <Chip
                      tone={row.status === "ready" ? "success" : row.status === "building" ? "accent" : "danger"}
                      size="xs"
                    >
                      {row.status === "ready" ? "Ready" : row.status === "building" ? "Building" : "Failed"}
                    </Chip>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Build Inspector */}
        <aside className="flex w-full shrink-0 flex-col gap-3 rounded-[10px] border border-border bg-surface p-4 lg:w-[320px]">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <div className="font-mono text-[14px] font-semibold text-fg">Build {active.build}</div>
              <div className="text-[12px] text-fg-muted">{active.branch} · {active.author}</div>
            </div>
            <Chip tone={active.status === "ready" ? "success" : active.status === "building" ? "accent" : "danger"} size="xs">
              {active.status}
            </Chip>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[12px]">
            <div className="rounded-[6px] border border-border bg-surface-muted/50 p-2.5">
              <div className="text-fg-muted">构建耗时</div>
              <div className="w-num mt-0.5 font-mono font-semibold text-fg">{active.duration}</div>
            </div>
            <div className="rounded-[6px] border border-border bg-surface-muted/50 p-2.5">
              <div className="text-fg-muted">边缘节点</div>
              <div className="mt-0.5 font-mono font-semibold text-fg">ap-east-1</div>
            </div>
          </div>

          <div className="rounded-[6px] border border-border p-2.5">
            <div className="mb-1 text-[11px] font-medium text-fg-muted">近期耗时走势 (s)</div>
            <div className="h-16 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={BUILD_SPARK}>
                  <Area type="monotone" dataKey="sec" stroke="var(--w-chart-1)" fill="var(--w-accent-soft)" strokeWidth={1.75} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-[6px] border border-border bg-fg p-3 font-mono text-[11px] leading-[17px] text-surface">
            {active.logs.map((line, i) => (
              <div key={i} className="truncate">{line}</div>
            ))}
          </div>

          <div className="flex items-center gap-2 pt-1">
            <Button variant="secondary" size="xs" className="flex-1" onPress={() => toast.success("已复制 Commit SHA")}>
              <Copy className="size-3.5" />
              <span>Copy SHA</span>
            </Button>
            <Button variant="danger-soft" size="xs" className="flex-1" onPress={() => toast.info("已发起一键回滚确认")}>
              <span>Roll back</span>
            </Button>
          </div>
        </aside>
      </div>
    </EnterpriseShell>
  );
}

/* ==================== 03. shadcn: Kestrel AI Gateway ==================== */
const GATEWAY_CHART = [
  { day: "Mon", requests: 340, errors: 12 },
  { day: "Tue", requests: 412, errors: 9 },
  { day: "Wed", requests: 388, errors: 14 },
  { day: "Thu", requests: 495, errors: 8 },
  { day: "Fri", requests: 520, errors: 11 },
  { day: "Sat", requests: 310, errors: 5 },
  { day: "Sun", requests: 375, errors: 7 },
];

const RECENT_REQUESTS = [
  { id: "req_9a12", model: "claude-4.5-sonnet", route: "/v1/messages", tokens: "4,820", latency: "312 ms", status: "200 OK" },
  { id: "req_9a11", model: "gpt-5-mini", route: "/v1/chat/completions", tokens: "1,290", latency: "148 ms", status: "200 OK" },
  { id: "req_9a10", model: "gemini-3-flash", route: "/v1/generate", tokens: "8,140", latency: "224 ms", status: "200 OK" },
  { id: "req_9a09", model: "deepseek-r1", route: "/v1/chat/completions", tokens: "3,410", latency: "890 ms", status: "429 Rate" },
];

export function GatewayConsoleView() {
  const [nav, setNav] = useState("overview");
  const [chartTab, setChartTab] = useState<"traffic" | "spend" | "errors">("traffic");
  const [range, setRange] = useState("7d");
  const [keyOpen, setKeyOpen] = useState(false);
  const [newKeyName, setNewKeyName] = useState("prod-agent-router");

  return (
    <EnterpriseShell
      brand={<BrandTile letter="K" tone="ink" />}
      brandSub="AI Gateway"
      headerLeft={<span className="text-[12.5px] text-fg-secondary">Overview</span>}
      headerRight={
        <div className="flex items-center gap-2">
          <div className="w-28">
            <Select
              size="sm"
              value={range}
              onChange={setRange}
              options={[
                { value: "24h", label: "最近 24h" },
                { value: "7d", label: "最近 7 天" },
                { value: "30d", label: "最近 30 天" },
              ]}
            />
          </div>
          <Button variant="ink" size="xs" onPress={() => setKeyOpen(true)}>
            <Plus className="size-3.5" />
            <span>Create API Key</span>
          </Button>
        </div>
      }
      activeNav={nav}
      onNavChange={setNav}
      sidebarItems={[
        { id: "overview", label: "Overview", group: "Gateway", icon: <ChartColumn /> },
        { id: "keys", label: "API Keys", group: "Gateway", icon: <Lock />, badge: 6 },
        { id: "models", label: "Model Routing", group: "Gateway", icon: <Sliders /> },
        { id: "logs", label: "Request Logs", group: "Telemetry", icon: <Terminal /> },
        { id: "billing", label: "Quota & Spend", group: "Telemetry", icon: <CreditCard /> },
      ]}
      sidebarFooter={
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between text-[11px] text-fg-muted">
            <span>Monthly Quota</span>
            <span className="w-num font-mono">68%</span>
          </div>
          <ProgressBar value={68} size="sm" showValue={false} />
        </div>
      }
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard compact label="Total Requests" value="2.84M" trend={{ value: "12.4%", direction: "up" }} sparkline={[20, 24, 23, 29, 34, 31, 38]} />
          <KpiCard compact label="P95 Latency" value="142 ms" trend={{ value: "-8.1%", direction: "down", positive: true }} tone="success" sparkline={[190, 175, 168, 155, 150, 146, 142]} />
          <KpiCard compact label="Error Rate" value="0.08%" trend={{ value: "0.02%", direction: "flat" }} tone="warning" />
          <KpiCard compact label="Estimated Spend" value="$1,248" trend={{ value: "4.6%", direction: "up" }} footnote="预算上限 $2,000" />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card elevation="paper" className="lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Card.Title>Gateway Throughput</Card.Title>
                <Card.Description>按模型聚合请求与响应延迟</Card.Description>
              </div>
              <Segment
                size="xs"
                value={chartTab}
                onChange={setChartTab}
                options={[
                  { value: "traffic", label: "Traffic" },
                  { value: "spend", label: "Spend" },
                  { value: "errors", label: "Errors" },
                ]}
              />
            </div>
            <div className="mt-2 h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={GATEWAY_CHART}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--w-separator)" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey={chartTab === "errors" ? "errors" : "requests"} fill="var(--w-chart-1)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card elevation="paper">
            <Card.Title>Top Models</Card.Title>
            <Card.Description>按 Token 消耗排序</Card.Description>
            <div className="mt-2 flex flex-col gap-3">
              {[
                { name: "claude-4.5-sonnet", pct: 46, req: "1.31M" },
                { name: "gpt-5-mini", pct: 32, req: "910K" },
                { name: "gemini-3-flash", pct: 22, req: "620K" },
              ].map((m) => (
                <div key={m.name} className="flex flex-col gap-1">
                  <div className="flex justify-between text-[12px]">
                    <span className="font-mono font-medium text-fg">{m.name}</span>
                    <span className="w-num text-fg-muted">{m.req}</span>
                  </div>
                  <ProgressBar value={m.pct} size="sm" showValue={false} />
                </div>
              ))}
            </div>
            <div className="mt-3 rounded-[6px] border border-border bg-surface-muted/50 p-2.5 text-[11.5px] text-fg-secondary">
              活跃边缘区域：<span className="font-mono text-fg">hnd · sin · iad · fra</span>
            </div>
          </Card>
        </div>

        <DataTable
          rows={RECENT_REQUESTS}
          getRowId={(r) => r.id}
          columns={[
            { key: "id", header: "Request ID", render: (r) => <span className="font-mono text-[12px]">{r.id}</span> },
            { key: "model", header: "Model", render: (r) => <span className="font-mono text-[12px] font-medium">{r.model}</span> },
            { key: "route", header: "Endpoint", render: (r) => <span className="font-mono text-[12px] text-fg-secondary">{r.route}</span> },
            { key: "tokens", header: "Tokens", align: "right", render: (r) => <span className="w-num font-mono">{r.tokens}</span> },
            { key: "latency", header: "Latency", align: "right", render: (r) => <span className="w-num font-mono">{r.latency}</span> },
            {
              key: "status",
              header: "Status",
              align: "right",
              render: (r) => <Chip tone={r.status.startsWith("200") ? "success" : "warning"} size="xs">{r.status}</Chip>,
            },
          ]}
        />
      </div>

      <Dialog
        open={keyOpen}
        onClose={() => setKeyOpen(false)}
        title="Create Gateway API Key"
        description="密钥仅显示一次，支持按模型与 RPM 限流"
        footer={
          <>
            <Button variant="secondary" onPress={() => setKeyOpen(false)}>取消</Button>
            <Button
              variant="ink"
              onPress={() => {
                setKeyOpen(false);
                toast.success(`已签发密钥 ${newKeyName}`);
              }}
            >
              签发密钥
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <Input label="密钥名称" value={newKeyName} onChange={(e) => setNewKeyName(e.target.value)} />
          <Input label="月度预算上限 (USD)" defaultValue="500" />
        </div>
      </Dialog>
    </EnterpriseShell>
  );
}

/* ==================== 04. fluent2: Lumen Settings (Lumen Book 14) ==================== */
export function LumenSystemView() {
  const [nav, setNav] = useState("system");
  const [brightness, setBrightness] = useState(76);
  const [nightLight, setNightLight] = useState(true);
  const [powerMode, setPowerMode] = useState<"eco" | "balanced" | "perf">("balanced");
  const [audioOut, setAudioOut] = useState("studio");

  return (
    <EnterpriseShell
      brand={<BrandTile letter="L" tone="accent" />}
      brandSub="Lumen Settings"
      searchPlaceholder="查找设置项…"
      onSearchChange={() => {}}
      activeNav={nav}
      onNavChange={setNav}
      sidebarItems={[
        { id: "system", label: "系统", group: "Lumen OS", icon: <Display /> },
        { id: "devices", label: "蓝牙与其他设备", group: "Lumen OS", icon: <Sliders /> },
        { id: "network", label: "网络与代理", group: "Lumen OS", icon: <Globe /> },
        { id: "accounts", label: "账户与密钥", group: "Lumen OS", icon: <Person /> },
        { id: "privacy", label: "隐私与安全", group: "Lumen OS", icon: <ShieldCheck /> },
      ]}
    >
      <div className="grid grid-cols-1 gap-5 p-5 xl:grid-cols-3">
        <div className="flex flex-col gap-4 xl:col-span-2">
          <div>
            <div className="text-[12px] text-fg-muted">系统 &gt; 显示与电源</div>
            <h2 className="mt-1 text-[20px] font-semibold text-fg">显示、亮度与电源策略</h2>
          </div>

          <Card elevation="paper">
            <div className="flex flex-col gap-4">
              <div>
                <div className="mb-1.5 flex justify-between text-[13px] font-medium text-fg">
                  <span>屏幕亮度</span>
                  <span className="w-num font-mono text-fg-secondary">{brightness}%</span>
                </div>
                <Slider minValue={10} maxValue={100} value={brightness} onChange={(v) => setBrightness(Number(v))} />
              </div>
              <div className="flex items-center justify-between border-t border-separator pt-3">
                <div>
                  <div className="text-[13.5px] font-medium text-fg">护眼夜间色温</div>
                  <div className="text-[12px] text-fg-muted">日落后自动降至 4800K 暖色温</div>
                </div>
                <Switch checked={nightLight} onChange={setNightLight} />
              </div>
            </div>
          </Card>

          <Card elevation="paper">
            <RadioGroup
              label="电源性能模式"
              orientation="horizontal"
              layout="card"
              value={powerMode}
              onChange={setPowerMode}
              options={[
                { value: "eco", label: "最佳能效", description: "延长续航" },
                { value: "balanced", label: "平衡", description: "自动调度" },
                { value: "perf", label: "最佳性能", description: "全速编译" },
              ]}
            />
          </Card>

          <Card elevation="paper">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[13.5px] font-medium text-fg">默认音频输出设备</div>
                <div className="text-[12px] text-fg-muted">切换外接声卡或阵列麦克风</div>
              </div>
              <div className="w-52">
                <Select
                  size="sm"
                  value={audioOut}
                  onChange={setAudioOut}
                  options={[
                    { value: "studio", label: "Studio Display 扬声器" },
                    { value: "headphone", label: "USB-C DAC 耳机" },
                  ]}
                />
              </div>
            </div>
          </Card>
        </div>

        <Card elevation="paper" className="h-fit">
          <div className="flex items-center gap-3 border-b border-border pb-3">
            <span className="flex size-10 items-center justify-center rounded-[8px] border border-border bg-surface-muted text-accent">
              <Display className="size-5" />
            </span>
            <div>
              <div className="text-[14px] font-semibold text-fg">Lumen Book 14</div>
              <div className="text-[12px] text-fg-muted">Ultra 7 · 64 GB · LumenOS 26.2</div>
            </div>
          </div>
          <div className="mt-3 flex flex-col gap-2 text-[12.5px]">
            <div className="flex justify-between">
              <span className="text-fg-muted">电池健康度</span>
              <span className="w-num font-medium text-success-fg">92% · 正常</span>
            </div>
            <div className="flex justify-between">
              <span className="text-fg-muted">系统盘余量</span>
              <span className="w-num font-mono text-fg">412 GB / 1 TB</span>
            </div>
            <div className="flex justify-between">
              <span className="text-fg-muted">上次校验更新</span>
              <span className="text-fg">今天 08:15</span>
            </div>
          </div>
        </Card>
      </div>
    </EnterpriseShell>
  );
}

/* ==================== 05. material3: Morrow Notes ==================== */
interface NoteCardItem {
  id: string;
  title: string;
  body: string;
  label: "设计" | "研发" | "阅读";
  starred: boolean;
  archived: boolean;
  updated: string;
}

const INITIAL_NOTES: NoteCardItem[] = [
  { id: "n1", title: "组件圆角与发丝边框收敛原则", body: "控件统一 6px，卡片统一 10px，边框采用冷灰发丝描边提升专业后台辨识度。", label: "设计", starred: true, archived: false, updated: "10 分钟前" },
  { id: "n2", title: "Vite 7 构建分包策略备忘", body: "将 React Aria、Recharts 与 Gravity Icons 拆为独立 vendor chunk，首屏冷启动降至 1.5s。", label: "研发", starred: true, archived: false, updated: "1 小时前" },
  { id: "n3", title: "Edward Tufte 边注排版摘录", body: "正文栏控制在 55% 宽度，右侧边栏承载图注与参考文献编号，避免弹窗打断阅读。", label: "阅读", starred: false, archived: false, updated: "昨天" },
  { id: "n4", title: "Tauri IPC 权限最小化清单", body: "仅暴露窗口拖拽、剪贴板与本地主题存储命令，关闭任意 shell 执行入口。", label: "研发", starred: false, archived: false, updated: "3 天前" },
];

export function MorrowNotesView() {
  const [rail, setRail] = useState<"home" | "starred" | "archive">("home");
  const [labelFilter, setLabelFilter] = useState<"全部" | "设计" | "研发" | "阅读">("全部");
  const [query, setQuery] = useState("");
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [createOpen, setCreateOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftBody, setDraftBody] = useState("");

  const visible = notes.filter((n) => {
    if (rail === "starred" && !n.starred) return false;
    if (rail === "archive" && !n.archived) return false;
    if (rail === "home" && n.archived) return false;
    if (labelFilter !== "全部" && n.label !== labelFilter) return false;
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q);
  });

  const toggleStar = (id: string) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, starred: !n.starred } : n)));
  };

  return (
    <EnterpriseShell
      brand={<BrandTile letter="M" tone="accent" />}
      brandSub="Morrow Notes"
      searchValue={query}
      onSearchChange={setQuery}
      searchPlaceholder="搜索笔记标题或正文…"
      headerRight={
        <Button variant="primary" size="xs" onPress={() => setCreateOpen(true)}>
          <Plus className="size-3.5" />
          <span>新建笔记</span>
        </Button>
      }
      activeNav={rail}
      onNavChange={(id) => setRail(id as "home" | "starred" | "archive")}
      sidebarWidth="w-[180px]"
      sidebarItems={[
        { id: "home", label: "全部笔记", group: "笔记空间", icon: <FileText />, badge: notes.filter((n) => !n.archived).length },
        { id: "starred", label: "星标收藏", group: "笔记空间", icon: <Star />, badge: notes.filter((n) => n.starred).length },
        { id: "archive", label: "已归档", group: "笔记空间", icon: <TrashBin />, badge: notes.filter((n) => n.archived).length },
      ]}
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Segment
            size="xs"
            value={labelFilter}
            onChange={setLabelFilter}
            options={[
              { value: "全部", label: "全部" },
              { value: "设计", label: "设计" },
              { value: "研发", label: "研发" },
              { value: "阅读", label: "阅读" },
            ]}
          />
          <span className="text-[12px] text-fg-muted">共 {visible.length} 条记录</span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {visible.map((note) => (
            <Card key={note.id} elevation="paper" className="justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <Chip tone={note.label === "设计" ? "accent" : note.label === "研发" ? "success" : "warning"} size="xs">
                    {note.label}
                  </Chip>
                  <Button variant="ghost" size="xs" iconOnly aria-label="收藏" onPress={() => toggleStar(note.id)}>
                    <Star className={cn("size-3.5", note.starred && "text-warning-fg")} />
                  </Button>
                </div>
                <h3 className="mt-2.5 text-[14.5px] font-semibold text-fg">{note.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-[19px] text-fg-secondary">{note.body}</p>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-separator pt-2.5 text-[11.5px] text-fg-muted">
                <span>更新于 {note.updated}</span>
                <span>Markdown</span>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="新建笔记"
        footer={
          <>
            <Button variant="secondary" onPress={() => setCreateOpen(false)}>取消</Button>
            <Button
              variant="primary"
              onPress={() => {
                if (!draftTitle.trim()) return;
                setNotes((prev) => [
                  {
                    id: `n-${Date.now()}`,
                    title: draftTitle.trim(),
                    body: draftBody.trim() || "新建内容草稿。",
                    label: "研发",
                    starred: false,
                    archived: false,
                    updated: "刚刚",
                  },
                  ...prev,
                ]);
                setDraftTitle("");
                setDraftBody("");
                setCreateOpen(false);
                toast.success("笔记已保存");
              }}
            >
              保存笔记
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <Input label="标题" placeholder="输入笔记标题…" value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)} />
          <Textarea label="正文" placeholder="记录要点…" value={draftBody} onChange={(e) => setDraftBody(e.target.value)} />
        </div>
      </Dialog>
    </EnterpriseShell>
  );
}

/* ==================== 06. ios: Tempo Music ==================== */
const TEMPO_TRACKS = [
  { id: "t1", title: "Midnight Harbor", artist: "Kaito Tanaka", album: "Tokyo Nocturne", duration: "03:42", bpm: "96 BPM" },
  { id: "t2", title: "Glass Pavilion", artist: "Sora & Co.", album: "Studio Sessions", duration: "04:15", bpm: "112 BPM" },
  { id: "t3", title: "Rain on Concrete", artist: "Mina Park", album: "Greyscale EP", duration: "03:18", bpm: "88 BPM" },
  { id: "t4", title: "Signal Drift", artist: "Paper Circuit", album: "Telemetry II", duration: "05:04", bpm: "120 BPM" },
];

export function TempoMusicView() {
  const [tab, setTab] = useState<"home" | "library" | "search" | "radio">("home");
  const [playingId, setPlayingId] = useState("t1");
  const [isPlaying, setIsPlaying] = useState(true);
  const [lossless, setLossless] = useState(true);
  const [query, setQuery] = useState("");

  const current = TEMPO_TRACKS.find((t) => t.id === playingId) ?? TEMPO_TRACKS[0];
  const filtered = TEMPO_TRACKS.filter(
    (t) => !query.trim() || t.title.toLowerCase().includes(query.trim().toLowerCase()) || t.artist.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-canvas text-fg">
      <header className="flex h-[52px] shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-4">
        <div className="flex items-center gap-2.5">
          <BrandTile letter="T" tone="accent" />
          <span className="text-[14.5px] font-semibold text-fg">Tempo Music</span>
        </div>
        <Segment
          size="xs"
          value={tab}
          onChange={setTab}
          options={[
            { value: "home", label: "Home" },
            { value: "library", label: "Library" },
            { value: "search", label: "Search" },
            { value: "radio", label: "Radio" },
          ]}
        />
        <Button variant="primary" size="xs" onPress={() => toast.success("已新建播放列表")}>
          <Plus className="size-3.5" />
          <span>新建歌单</span>
        </Button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto p-5">
        <div className="mx-auto flex max-w-[900px] flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-fg">
                {tab === "home" ? "Listen Now" : tab === "library" ? "Your Library" : tab === "search" ? "Search Catalog" : "Live Radio"}
              </h2>
              <p className="text-[12.5px] text-fg-secondary">Apple HIG 分组列表与无损音频控制台</p>
            </div>
            <div className="w-56">
              <SearchField size="sm" value={query} onChange={setQuery} placeholder="搜索曲目或音乐人…" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {["Focus Flow", "Late Night Synth", "Ambient Lab", "Acoustic Desk"].map((title, idx) => (
              <button
                key={title}
                type="button"
                onClick={() => {
                  setPlayingId(TEMPO_TRACKS[idx % TEMPO_TRACKS.length].id);
                  setIsPlaying(true);
                }}
                className="flex cursor-pointer flex-col rounded-[10px] border border-border bg-surface p-3 text-left transition-colors hover:border-border-strong"
              >
                <div className="flex h-20 items-center justify-center rounded-[6px] border border-border bg-surface-muted text-accent">
                  <MusicNote className="size-6" />
                </div>
                <div className="mt-2.5 text-[13px] font-semibold text-fg">{title}</div>
                <div className="text-[11.5px] text-fg-muted">Spatial · 24-bit</div>
              </button>
            ))}
          </div>

          <Card elevation="paper" padding="none">
            <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
              <span className="text-[12.5px] font-semibold text-fg">近期播放曲目</span>
              <Switch size="sm" checked={lossless} onChange={setLossless} label="ALAC 无损输出" />
            </div>
            <div className="divide-y divide-separator">
              {filtered.map((track) => {
                const active = track.id === current.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => {
                      setPlayingId(track.id);
                      setIsPlaying(true);
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left transition-colors",
                      active ? "bg-accent-soft/50" : "hover:bg-surface-muted/60"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span className={cn("flex size-7 items-center justify-center rounded-[6px] border", active ? "border-accent bg-accent text-accent-fg" : "border-border bg-surface-muted text-fg-secondary")}>
                        {active && isPlaying ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
                      </span>
                      <div>
                        <div className="text-[13px] font-medium text-fg">{track.title}</div>
                        <div className="text-[11.5px] text-fg-muted">{track.artist} · {track.album}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-[12px] text-fg-muted">
                      <span className="hidden font-mono sm:inline">{track.bpm}</span>
                      <span className="w-num font-mono">{track.duration}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      {/* Mini Player Bar */}
      <footer className="flex h-14 shrink-0 items-center justify-between gap-4 border-t border-border bg-surface px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-[6px] bg-accent-soft text-accent">
            <MusicNote className="size-4" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold text-fg">{current.title}</div>
            <div className="truncate text-[11.5px] text-fg-muted">{current.artist} · {lossless ? "24-bit/96kHz" : "AAC 256"}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ink" size="xs" iconOnly aria-label="播放暂停" onPress={() => setIsPlaying((p) => !p)}>
            {isPlaying ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
          </Button>
          <span className="w-num hidden font-mono text-[11.5px] text-fg-muted sm:inline">01:28 / {current.duration}</span>
        </div>
      </footer>
    </div>
  );
}

/* ==================== 07. carbon: Vela Cloud Resource Inventory ==================== */
interface CloudResource {
  id: string;
  name: string;
  type: "compute" | "storage" | "network";
  region: string;
  tier: string;
  status: "active" | "degraded" | "stopped";
  cost: string;
}

const VELA_RESOURCES: CloudResource[] = [
  { id: "r1", name: "k8s-prod-ingress-01", type: "compute", region: "ap-east-1", tier: "16 vCPU · 64G", status: "active", cost: "$420/mo" },
  { id: "r2", name: "obj-archive-ledger", type: "storage", region: "ap-east-1", tier: "12.4 TB NVMe", status: "active", cost: "$285/mo" },
  { id: "r3", name: "vpc-transit-gw-eu", type: "network", region: "eu-central", tier: "10 Gbps", status: "degraded", cost: "$160/mo" },
  { id: "r4", name: "gpu-infer-node-04", type: "compute", region: "us-west-2", tier: "4x H100", status: "active", cost: "$2,840/mo" },
  { id: "r5", name: "redis-session-b", type: "storage", region: "ap-south-1", tier: "32 GB HA", status: "stopped", cost: "$64/mo" },
];

export function VelaCloudView() {
  const [nav, setNav] = useState("inventory");
  const [typeTab, setTypeTab] = useState<"all" | "compute" | "storage" | "network">("all");
  const [query, setQuery] = useState("");
  const [drawerItem, setDrawerItem] = useState<CloudResource | null>(null);

  const rows = VELA_RESOURCES.filter((r) => {
    if (typeTab !== "all" && r.type !== typeTab) return false;
    if (!query.trim()) return true;
    return r.name.toLowerCase().includes(query.trim().toLowerCase()) || r.region.includes(query.trim().toLowerCase());
  });

  return (
    <EnterpriseShell
      brand={<BrandTile letter="V" tone="ink" />}
      brandSub="Vela Cloud"
      searchValue={query}
      onSearchChange={setQuery}
      searchPlaceholder="过滤实例名或区域…"
      headerRight={
        <Button variant="primary" size="xs" onPress={() => toast.info("正在拉起资源配置向导")}>
          <Plus className="size-3.5" />
          <span>创建实例</span>
        </Button>
      }
      activeNav={nav}
      onNavChange={setNav}
      sidebarItems={[
        { id: "inventory", label: "Resource Inventory", group: "Infrastructure", icon: <Server />, badge: VELA_RESOURCES.length },
        { id: "clusters", label: "Kubernetes", group: "Infrastructure", icon: <Cpu /> },
        { id: "storage", label: "Object Buckets", group: "Infrastructure", icon: <Database /> },
        { id: "iam", label: "IAM & Policies", group: "Governance", icon: <Lock /> },
      ]}
      statusLeft={<span>Vela Console · Region: ap-east-1</span>}
      statusRight={<span>API Latency 22ms</span>}
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-semibold text-fg">Resource Inventory</h2>
            <p className="text-[12.5px] text-fg-secondary">跨可用区计算、存储与网络资产台账</p>
          </div>
          <Segment
            size="xs"
            value={typeTab}
            onChange={setTypeTab}
            options={[
              { value: "all", label: "全部" },
              { value: "compute", label: "计算" },
              { value: "storage", label: "存储" },
              { value: "network", label: "网络" },
            ]}
          />
        </div>

        <DataTable
          rows={rows}
          getRowId={(r) => r.id}
          columns={[
            { key: "name", header: "资源名称", sortValue: (r) => r.name, render: (r) => <span className="font-mono text-[12.5px] font-medium">{r.name}</span> },
            { key: "region", header: "可用区", render: (r) => <span className="font-mono text-[12px] text-fg-secondary">{r.region}</span> },
            { key: "tier", header: "规格", render: (r) => <span className="text-[12.5px]">{r.tier}</span> },
            {
              key: "status",
              header: "运行态",
              render: (r) => (
                <Chip tone={r.status === "active" ? "success" : r.status === "degraded" ? "warning" : "neutral"} size="xs">
                  {r.status === "active" ? "Active" : r.status === "degraded" ? "Degraded" : "Stopped"}
                </Chip>
              ),
            },
            { key: "cost", header: "月估算", align: "right", render: (r) => <span className="w-num font-mono">{r.cost}</span> },
            {
              key: "op",
              header: "操作",
              align: "right",
              render: (r) => (
                <Button variant="secondary" size="xs" onPress={() => setDrawerItem(r)}>
                  详情
                </Button>
              ),
            },
          ]}
        />
      </div>

      <Drawer
        open={Boolean(drawerItem)}
        onClose={() => setDrawerItem(null)}
        title={drawerItem?.name ?? ""}
        description={drawerItem ? `${drawerItem.region} · ${drawerItem.tier}` : undefined}
        footer={<Button variant="primary" size="sm" onPress={() => setDrawerItem(null)}>关闭</Button>}
      >
        {drawerItem && (
          <div className="flex flex-col gap-3 text-[13px]">
            <div className="rounded-[8px] border border-border bg-surface-muted/50 p-3">
              <div className="text-fg-muted">资源 ID</div>
              <div className="mt-1 font-mono text-fg">{drawerItem.id}</div>
            </div>
            <div className="rounded-[8px] border border-border bg-surface-muted/50 p-3">
              <div className="text-fg-muted">月度计费</div>
              <div className="mt-1 font-mono font-semibold text-fg">{drawerItem.cost}</div>
            </div>
          </div>
        )}
      </Drawer>
    </EnterpriseShell>
  );
}

/* ==================== 08. antd: 云枢工作台审批中心 ==================== */
interface ApprovalRow {
  id: string;
  code: string;
  title: string;
  type: "预算申请" | "权限变更" | "发布审批";
  applicant: string;
  amount: string;
  urgent: boolean;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

const INITIAL_APPROVALS: ApprovalRow[] = [
  { id: "ap1", code: "YS-2026-084", title: "华东推理集群 H100 节点扩容采购", type: "预算申请", applicant: "周予安", amount: "¥148,000", urgent: true, status: "pending", createdAt: "今天 10:12" },
  { id: "ap2", code: "YS-2026-083", title: "生产网关 2.14.0 灰度切流工单", type: "发布审批", applicant: "林知遥", amount: "—", urgent: true, status: "pending", createdAt: "今天 09:40" },
  { id: "ap3", code: "YS-2026-082", title: "第三方审计只读 KMS 密钥授权", type: "权限变更", applicant: "陈思远", amount: "—", urgent: false, status: "approved", createdAt: "昨天 17:30" },
  { id: "ap4", code: "YS-2026-081", title: "华南边缘 CDN 带宽包季度续费", type: "预算申请", applicant: "王浩然", amount: "¥36,500", urgent: false, status: "pending", createdAt: "昨天 14:05" },
];

export function YunshuAdminView() {
  const [nav, setNav] = useState("approvals");
  const [seg, setSeg] = useState<"all" | "urgent">("all");
  const [query, setQuery] = useState("");
  const [rows, setRows] = useState(INITIAL_APPROVALS);
  const [detail, setDetail] = useState<ApprovalRow | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  const filtered = rows.filter((r) => {
    if (seg === "urgent" && !r.urgent) return false;
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return r.title.toLowerCase().includes(q) || r.code.toLowerCase().includes(q);
  });

  const decide = (id: string, status: "approved" | "rejected") => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    setDetail(null);
    toast.success(status === "approved" ? "审批已通过" : "已驳回申请");
  };

  return (
    <EnterpriseShell
      brand={<BrandTile letter="云" tone="accent" />}
      brandSub="云枢工作台"
      headerLeft={<span className="text-[12.5px] text-fg-secondary">审批中心</span>}
      searchValue={query}
      onSearchChange={setQuery}
      searchPlaceholder="搜索工单编号或标题…"
      headerRight={
        <Button variant="primary" size="xs" onPress={() => setCreateOpen(true)}>
          <Plus className="size-3.5" />
          <span>新建审批</span>
        </Button>
      }
      notificationCount={2}
      activeNav={nav}
      onNavChange={setNav}
      sidebarItems={[
        { id: "home", label: "工作台", group: "控制台", icon: <Display /> },
        { id: "approvals", label: "审批中心", group: "控制台", icon: <Thunderbolt />, badge: rows.filter((r) => r.status === "pending").length },
        { id: "orders", label: "订单管理", group: "控制台", icon: <FileText /> },
        { id: "customers", label: "客户管理", group: "控制台", icon: <Person /> },
        { id: "settings", label: "系统设置", group: "配置", icon: <Gear /> },
      ]}
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <KpiCard compact label="待我审批" value={String(rows.filter((r) => r.status === "pending").length)} tone="accent" />
          <KpiCard compact label="今日已办" value="19" trend={{ value: "14%", direction: "up" }} tone="success" />
          <KpiCard compact label="加急工单" value={String(rows.filter((r) => r.urgent).length)} tone="warning" />
          <KpiCard compact label="平均审批耗时" value="18 分钟" footnote="SLA 达标率 98.2%" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Segment
            size="xs"
            value={seg}
            onChange={setSeg}
            options={[
              { value: "all", label: "全部", badge: rows.length },
              { value: "urgent", label: "加急", badge: rows.filter((r) => r.urgent).length },
            ]}
          />
          <Button variant="secondary" size="xs" onPress={() => toast.info("已导出当前审批明细 CSV")}>
            <ArrowDownToLine className="size-3.5" />
            <span>导出表格</span>
          </Button>
        </div>

        <DataTable
          rows={filtered}
          getRowId={(r) => r.id}
          columns={[
            { key: "code", header: "编号", render: (r) => <span className="font-mono text-[12px]">{r.code}</span> },
            {
              key: "title",
              header: "审批事项",
              render: (r) => (
                <div className="flex items-center gap-2">
                  <span className="font-medium text-fg">{r.title}</span>
                  {r.urgent && <Chip tone="danger" size="xs">加急</Chip>}
                </div>
              ),
            },
            { key: "type", header: "类别", render: (r) => <span className="text-[12.5px] text-fg-secondary">{r.type}</span> },
            { key: "applicant", header: "发起人", render: (r) => <span>{r.applicant}</span> },
            { key: "amount", header: "金额", align: "right", render: (r) => <span className="w-num font-mono">{r.amount}</span> },
            {
              key: "status",
              header: "状态",
              render: (r) => (
                <Chip tone={r.status === "approved" ? "success" : r.status === "rejected" ? "danger" : "warning"} size="xs">
                  {r.status === "approved" ? "已通过" : r.status === "rejected" ? "已驳回" : "待审批"}
                </Chip>
              ),
            },
            {
              key: "op",
              header: "操作",
              align: "right",
              render: (r) => (
                <div className="flex justify-end gap-1.5">
                  <Button variant="secondary" size="xs" onPress={() => setDetail(r)}>详情</Button>
                  {r.status === "pending" && (
                    <Button variant="primary" size="xs" onPress={() => decide(r.id, "approved")}>通过</Button>
                  )}
                </div>
              ),
            },
          ]}
        />
      </div>

      <Drawer
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.title ?? ""}
        description={detail ? `${detail.code} · 发起人 ${detail.applicant}` : undefined}
        footer={
          detail?.status === "pending" ? (
            <>
              <Button variant="danger-soft" size="sm" onPress={() => decide(detail.id, "rejected")}>驳回</Button>
              <Button variant="primary" size="sm" onPress={() => decide(detail.id, "approved")}>通过审批</Button>
            </>
          ) : (
            <Button variant="secondary" size="sm" onPress={() => setDetail(null)}>关闭</Button>
          )
        }
      >
        {detail && (
          <div className="flex flex-col gap-3 text-[13px]">
            <div className="rounded-[8px] border border-border bg-surface-muted/40 p-3">
              <div>类别：{detail.type}</div>
              <div className="mt-1">预算金额：<span className="font-mono">{detail.amount}</span></div>
              <div className="mt-1">提交时间：{detail.createdAt}</div>
            </div>
          </div>
        )}
      </Drawer>

      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="新建审批单"
        footer={
          <>
            <Button variant="secondary" onPress={() => setCreateOpen(false)}>取消</Button>
            <Button
              variant="primary"
              onPress={() => {
                if (!newTitle.trim()) return;
                setRows((prev) => [
                  {
                    id: `ap-${Date.now()}`,
                    code: `YS-2026-0${85 + prev.length}`,
                    title: newTitle.trim(),
                    type: "预算申请",
                    applicant: "周予安",
                    amount: "¥24,000",
                    urgent: false,
                    status: "pending",
                    createdAt: "刚刚",
                  },
                  ...prev,
                ]);
                setNewTitle("");
                setCreateOpen(false);
                toast.success("已提交至审批队列");
              }}
            >
              提交审批
            </Button>
          </>
        }
      >
        <Input label="审批事项标题" placeholder="例：申请测试集群 GPU 扩容" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
      </Dialog>
    </EnterpriseShell>
  );
}

/* ==================== 09. data-dense: Sentriq Production Observability ==================== */
const SENTRIQ_SERIES = [
  { t: "14:00", rps: 14200, p95: 42 },
  { t: "14:05", rps: 15800, p95: 46 },
  { t: "14:10", rps: 18400, p95: 58 },
  { t: "14:15", rps: 17100, p95: 49 },
  { t: "14:20", rps: 19200, p95: 54 },
  { t: "14:25", rps: 18900, p95: 47 },
];

const SENTRIQ_SERVICES = [
  { id: "sv1", service: "api-gateway", cluster: "prod-east", rps: "6,840", err: "0.02%", p95: "34 ms", state: "UP" },
  { id: "sv2", service: "auth-token-svc", cluster: "prod-east", rps: "3,210", err: "0.01%", p95: "19 ms", state: "UP" },
  { id: "sv3", service: "billing-ledger", cluster: "prod-west", rps: "1,120", err: "0.48%", p95: "142 ms", state: "WARN" },
  { id: "sv4", service: "vector-index", cluster: "prod-east", rps: "4,490", err: "0.04%", p95: "61 ms", state: "UP" },
];

export function SentriqMonitorView() {
  const [nav, setNav] = useState("overview");
  const [windowRange, setWindowRange] = useState<"15m" | "1h" | "6h" | "24h">("1h");
  const [live, setLive] = useState(true);
  const [query, setQuery] = useState("");

  const services = SENTRIQ_SERVICES.filter(
    (s) => !query.trim() || s.service.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <EnterpriseShell
      brand={<BrandTile letter="S" tone="success" />}
      brandSub="Sentriq"
      headerLeft={<Chip tone="success" size="xs">prod-us-east</Chip>}
      headerCenter={
        <Segment
          size="xs"
          value={windowRange}
          onChange={setWindowRange}
          options={[
            { value: "15m", label: "15m" },
            { value: "1h", label: "1h" },
            { value: "6h", label: "6h" },
            { value: "24h", label: "24h" },
          ]}
        />
      }
      searchValue={query}
      onSearchChange={setQuery}
      searchPlaceholder="过滤微服务…"
      headerRight={
        <Button variant={live ? "primary" : "secondary"} size="xs" onPress={() => setLive((v) => !v)}>
          {live ? <Pause className="size-3" /> : <Play className="size-3" />}
          <span>{live ? "Live" : "Paused"}</span>
        </Button>
      }
      activeNav={nav}
      onNavChange={setNav}
      sidebarItems={[
        { id: "overview", label: "Production Overview", group: "Monitor", icon: <ChartColumn /> },
        { id: "alerts", label: "Active Alerts", group: "Monitor", icon: <Bell />, badge: 1 },
        { id: "traces", label: "Trace Waterfall", group: "Analyze", icon: <Terminal /> },
        { id: "slo", label: "SLO Budget", group: "Configure", icon: <ShieldCheck /> },
      ]}
    >
      <div className="flex flex-col gap-3.5 p-4">
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-6">
          <KpiCard compact label="Req / min" value="18.9k" trend={{ value: "6.2%", direction: "up" }} />
          <KpiCard compact label="p95 Latency" value="47 ms" tone="success" trend={{ value: "-4ms", direction: "down", positive: true }} />
          <KpiCard compact label="5xx Rate" value="0.06%" tone="warning" />
          <KpiCard compact label="Cluster CPU" value="62.4%" />
          <KpiCard compact label="Memory" value="71.8%" />
          <KpiCard compact label="Active Conns" value="4,218" tone="accent" />
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <Card elevation="paper" padding="sm">
            <div className="text-[12.5px] font-semibold text-fg">Throughput (req/s)</div>
            <div className="mt-2 h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={SENTRIQ_SERIES}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--w-separator)" vertical={false} />
                  <XAxis dataKey="t" tick={{ fontSize: 10.5, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10.5, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="rps" stroke="var(--w-chart-1)" fill="var(--w-accent-soft)" strokeWidth={1.8} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card elevation="paper" padding="sm">
            <div className="text-[12.5px] font-semibold text-fg">Latency p95 (ms)</div>
            <div className="mt-2 h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={SENTRIQ_SERIES}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--w-separator)" vertical={false} />
                  <XAxis dataKey="t" tick={{ fontSize: 10.5, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10.5, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="p95" fill="var(--w-chart-3)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        <DataTable
          rows={services}
          getRowId={(r) => r.id}
          columns={[
            { key: "service", header: "SERVICE", render: (r) => <span className="font-mono text-[12px] font-semibold">{r.service}</span> },
            { key: "cluster", header: "CLUSTER", render: (r) => <span className="font-mono text-[12px] text-fg-secondary">{r.cluster}</span> },
            { key: "rps", header: "REQ/S", align: "right", render: (r) => <span className="w-num font-mono">{r.rps}</span> },
            { key: "err", header: "ERR%", align: "right", render: (r) => <span className="w-num font-mono">{r.err}</span> },
            { key: "p95", header: "P95", align: "right", render: (r) => <span className="w-num font-mono">{r.p95}</span> },
            {
              key: "state",
              header: "STATE",
              align: "right",
              render: (r) => <Chip tone={r.state === "UP" ? "success" : "warning"} size="xs">{r.state}</Chip>,
            },
          ]}
        />
      </div>
    </EnterpriseShell>
  );
}
