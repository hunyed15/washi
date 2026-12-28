import { useState } from "react";
import {
  Bell,
  ChartColumn,
  Check,
  ChevronDown,
  ChevronRight,
  CircleQuestion,
  Cloud,
  Database,
  Display,
  FileText,
  Folder,
  Globe,
  House,
  Layers,
  Magnifier,
  Plus,
  Server,
  ShieldCheck,
  Sliders,
  Thunderbolt,
} from "@gravity-ui/icons";
import {
  Avatar,
  Button,
  Chip,
  ComboChartCard,
  Dialog,
  DonutChartCard,
  Input,
  Pagination,
  Segment,
  cn,
  toast,
} from "@washi/web";

/* ============================================================================
 * 数枢中台 · 政务与政企数据中台 (gov-data-hub)
 * 融合「数据资产全景监控看板」与「政务云数据源/计算节点管理台」双视图
 * ========================================================================== */

interface CloudDataNode {
  id: string;
  name: string;
  dept: string;
  spec: string;
  engine: "ClickHouse" | "Apache Doris" | "PostgreSQL" | "Kafka" | "Flink";
  status: "运行中" | "已停止" | "异常告警";
  qps: string;
}

const INITIAL_NODES: CloudDataNode[] = [
  { id: "n1", name: "政务主库实时集群-01", dept: "数据管理处", spec: "16 核 64 GB / 4 TB", engine: "Apache Doris", status: "运行中", qps: "18.4k/s" },
  { id: "n2", name: "人口法人主题数仓-01", dept: "基础库专班", spec: "32 核 128 GB / 12 TB", engine: "ClickHouse", status: "运行中", qps: "24.2k/s" },
  { id: "n3", name: "一网通办流式总线-02", dept: "业务应用处", spec: "8 核 32 GB / 2 TB", engine: "Kafka", status: "运行中", qps: "41.8k/s" },
  { id: "n4", name: "电子证照归集节点-01", dept: "应用支撑处", spec: "8 核 16 GB / 1 TB", engine: "PostgreSQL", status: "运行中", qps: "6.9k/s" },
  { id: "n5", name: "实时指标计算引擎-03", dept: "数据管理处", spec: "16 核 64 GB / 2 TB", engine: "Flink", status: "运行中", qps: "15.1k/s" },
  { id: "n6", name: "离线沙箱测试节点-01", dept: "综合保障处", spec: "4 核 16 GB / 500 GB", engine: "PostgreSQL", status: "已停止", qps: "0/s" },
  { id: "n7", name: "历史档案冷备集群-01", dept: "综合保障处", spec: "8 核 32 GB / 8 TB", engine: "ClickHouse", status: "运行中", qps: "3.2k/s" },
  { id: "n8", name: "跨委办同步前置机-04", dept: "业务应用处", spec: "4 核 16 GB / 500 GB", engine: "Kafka", status: "异常告警", qps: "0.4k/s" },
];

const MONTHLY_INGEST_TREND = [
  { month: "06月", volume: 420, governed: 382 },
  { month: "07月", volume: 510, governed: 468 },
  { month: "08月", volume: 580, governed: 536 },
  { month: "09月", volume: 660, governed: 618 },
  { month: "10月", volume: 740, governed: 694 },
  { month: "11月", volume: 820, governed: 778 },
  { month: "12月", volume: 890, governed: 846 },
  { month: "01月", volume: 960, governed: 912 },
  { month: "02月", volume: 1046, governed: 998 },
  { month: "03月", volume: 1120, governed: 1072 },
  { month: "04月", volume: 1195, governed: 1148 },
  { month: "05月", volume: 1268, governed: 1214 },
];

const REGION_NODES = [
  { id: "huabei", name: "华北枢纽", count: 8, tb: "264 TB", latency: "14ms", x: 56, y: 31 },
  { id: "dongbei", name: "东北节点", count: 4, tb: "96 TB", latency: "22ms", x: 78, y: 21 },
  { id: "xibei", name: "西北灾备", count: 5, tb: "148 TB", latency: "26ms", x: 32, y: 45 },
  { id: "huazhong", name: "华中汇聚", count: 7, tb: "212 TB", latency: "16ms", x: 55, y: 55 },
  { id: "huadong", name: "华东主中心", count: 11, tb: "386 TB", latency: "9ms", x: 75, y: 54 },
  { id: "xinan", name: "西南分中心", count: 5, tb: "132 TB", latency: "21ms", x: 35, y: 69 },
  { id: "huanan", name: "华南节点", count: 9, tb: "294 TB", latency: "12ms", x: 60, y: 79 },
];

const DOMAIN_RANKING = [
  { rank: 1, name: "人口与民生基础库", value: "238 TB", pct: 94 },
  { rank: 2, name: "法人与市场监管主题库", value: "184 TB", pct: 76 },
  { rank: 3, name: "电子证照与一网通办库", value: "126 TB", pct: 58 },
  { rank: 4, name: "城市运行与空间地理库", value: "98 TB", pct: 46 },
  { rank: 5, name: "信用联合奖惩专题库", value: "76 TB", pct: 35 },
];

const GOVERNANCE_MILESTONES = [
  { stage: "全域数据接入", desc: "已完成 42 家委办局前置机与实时总线接入", date: "2026-01-10", status: "done" as const },
  { stage: "标准建模清洗", desc: "完成 836 张核心主题表血缘标注与脱敏规则", date: "2026-02-28", status: "done" as const },
  { stage: "资产编目治理", desc: "正在推进质量稽核闭环，当前达标率 87.2%", date: "进行中", status: "active" as const },
  { stage: "API 集市开放", desc: "计划 2026-06-30 完成全域共享目录上线", date: "未开始", status: "pending" as const },
];

const INITIAL_APPROVALS = [
  { id: "ap1", type: "脱敏共享申请", target: "人社参保主题表", time: "05-20", status: "审批中" as const },
  { id: "ap2", type: "API 限流扩容", target: "法人证照核验接口", time: "05-19", status: "待补充" as const },
  { id: "ap3", type: "跨库订阅审核", target: "空间网格基础表", time: "05-18", status: "已通过" as const },
];

export function GovDataHubView() {
  const [activeView, setActiveView] = useState<"overview" | "resources">("overview");
  const [sidebarGroupOpen, setSidebarGroupOpen] = useState(true);
  const [selectedRegion, setSelectedRegion] = useState(REGION_NODES[4]);
  const [globalSearch, setGlobalSearch] = useState("");

  // Resource table state (Image 1)
  const [nodes, setNodes] = useState<CloudDataNode[]>(INITIAL_NODES);
  const [nameQuery, setNameQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("全部");
  const [statusFilter, setStatusFilter] = useState("全部");
  const [engineFilter, setEngineFilter] = useState("全部");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  // Create Data Source Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newNodeName, setNewNodeName] = useState("");
  const [newNodeDept, setNewNodeDept] = useState("数据管理处");
  const [newNodeEngine, setNewNodeEngine] = useState<CloudDataNode["engine"]>("Apache Doris");

  const filteredNodes = nodes.filter((n) => {
    if (nameQuery.trim() && !n.name.toLowerCase().includes(nameQuery.trim().toLowerCase())) return false;
    if (deptFilter !== "全部" && n.dept !== deptFilter) return false;
    if (statusFilter !== "全部" && n.status !== statusFilter) return false;
    if (engineFilter !== "全部" && n.engine !== engineFilter) return false;
    return true;
  });

  const runningCount = nodes.filter((n) => n.status === "运行中").length;
  const stoppedCount = nodes.filter((n) => n.status === "已停止").length;
  const alertCount = nodes.filter((n) => n.status === "异常告警").length;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleAllVisible = () => {
    const allIds = filteredNodes.map((n) => n.id);
    const allSelected = allIds.length > 0 && allIds.every((id) => selectedIds.includes(id));
    setSelectedIds(allSelected ? [] : allIds);
  };

  const handleToggleNodeStatus = (id: string) => {
    setNodes((prev) =>
      prev.map((n) =>
        n.id === id
          ? { ...n, status: n.status === "运行中" ? "已停止" : "运行中" }
          : n
      )
    );
    toast.success("节点运行状态已更新");
  };

  const handleCreateNode = () => {
    const trimmed = newNodeName.trim();
    if (!trimmed) {
      toast.warning("请输入实例或数据源名称");
      return;
    }
    const created: CloudDataNode = {
      id: `n-${Date.now()}`,
      name: trimmed,
      dept: newNodeDept,
      spec: "8 核 32 GB / 2 TB",
      engine: newNodeEngine,
      status: "运行中",
      qps: "4.8k/s",
    };
    setNodes((prev) => [created, ...prev]);
    setNewNodeName("");
    setCreateOpen(false);
    setActiveView("resources");
    toast.success(`已接入数据节点：${trimmed}`);
  };

  const resetFilters = () => {
    setNameQuery("");
    setDeptFilter("全部");
    setStatusFilter("全部");
    setEngineFilter("全部");
  };

  return (
    <div className="w-gov-sky-canvas flex h-full min-h-0 w-full flex-col text-fg">
      {/* Iconic Azure-to-Sky Gradient Topbar (Image 1) */}
      <header className="w-gov-azure-topbar flex h-13 shrink-0 items-center justify-between gap-3 px-4 md:px-5">
        <div className="flex min-w-0 items-center gap-3 text-accent-fg">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-surface/20">
            <Cloud className="size-4.5 text-accent-fg" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[15px] font-semibold tracking-[0.015em]">
              数枢中台 · 政务数据中台与云资源平台
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:block">
            <Segment
              size="xs"
              ariaLabel="切换数据中台视图"
              value={activeView}
              onChange={setActiveView}
              options={[
                { value: "overview", label: "数据全景看板" },
                { value: "resources", label: "数据源与节点" },
              ]}
            />
          </div>

          <label className="relative hidden items-center lg:flex">
            <Magnifier className="pointer-events-none absolute left-2.5 size-3.5 text-fg-muted" />
            <input
              type="search"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="搜索库表、资产、API、节点…"
              className="h-8 w-52 rounded-full border border-border-strong bg-surface/90 pr-3 pl-8 text-[12px] text-fg placeholder:text-fg-muted focus:border-accent focus:bg-surface focus:outline-none"
            />
          </label>

          <span className="relative inline-flex size-8 items-center justify-center rounded-full bg-surface/80 text-fg-secondary">
            <Bell className="size-3.5" />
            <span className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-danger text-[9.5px] font-semibold text-accent-fg">
              12
            </span>
          </span>
          <span className="hidden size-8 items-center justify-center rounded-full bg-surface/80 text-fg-secondary md:inline-flex">
            <CircleQuestion className="size-4" />
          </span>
          <div className="flex items-center gap-1.5 rounded-full bg-surface/85 py-1 pr-2.5 pl-1 text-[12px] text-fg">
            <Avatar name="数据管理员" size="xs" tone="accent" />
            <span className="hidden font-medium sm:inline">系统管理员</span>
          </div>
        </div>
      </header>

      {/* Main Split Shell */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Crisp Sky-White Accordion Left Sidebar (Image 1 + Image 2) */}
        <aside className="w-gov-sky-sidebar hidden w-[212px] shrink-0 flex-col md:flex">
          <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-2.5 py-3">
            <button
              type="button"
              onClick={() => setActiveView("overview")}
              className={cn(
                "flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-3 text-left text-[13px] font-medium transition-colors",
                activeView === "overview"
                  ? "bg-accent text-accent-fg shadow-thumb"
                  : "text-fg-secondary hover:bg-surface hover:text-fg"
              )}
            >
              <House className="size-4" />
              <span>数据全景看板</span>
            </button>

            <div className="mt-1">
              <button
                type="button"
                onClick={() => setSidebarGroupOpen((v) => !v)}
                className="flex h-9 w-full cursor-pointer items-center justify-between rounded-[8px] px-3 text-[13px] font-medium text-fg hover:bg-surface/70"
              >
                <span className="flex items-center gap-2.5">
                  <Database className="size-4 text-accent" />
                  <span>资源与节点</span>
                </span>
                {sidebarGroupOpen ? <ChevronDown className="size-3.5 text-fg-muted" /> : <ChevronRight className="size-3.5 text-fg-muted" />}
              </button>

              {sidebarGroupOpen && (
                <div className="mt-1 flex flex-col gap-0.5 pl-3">
                  {[
                    { id: "resources", label: "数据源与计算节点", icon: <Server className="size-3.5" />, view: "resources" as const },
                    { id: "storage", label: "湖仓存储池", icon: <Folder className="size-3.5" />, view: "resources" as const },
                    { id: "lineage", label: "血缘与元数据", icon: <Layers className="size-3.5" />, view: "overview" as const },
                    { id: "quality", label: "质量稽核规则", icon: <ShieldCheck className="size-3.5" />, view: "overview" as const },
                    { id: "api", label: "API 共享集市", icon: <Globe className="size-3.5" />, view: "overview" as const },
                  ].map((sub) => {
                    const active = sub.id === "resources" && activeView === "resources";
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          setActiveView(sub.view);
                          if (sub.id !== "resources" && sub.id !== "lineage") {
                            toast.info(`已切换至：${sub.label}`);
                          }
                        }}
                        className={cn(
                          "flex h-8 w-full cursor-pointer items-center gap-2 rounded-[7px] px-2.5 text-left text-[12.5px] transition-colors",
                          active
                            ? "bg-accent font-medium text-accent-fg shadow-thumb"
                            : "text-fg-secondary hover:bg-surface hover:text-fg"
                        )}
                      >
                        {sub.icon}
                        <span className="truncate">{sub.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-2 flex flex-col gap-0.5 border-t border-separator pt-2">
              {[
                { label: "实时计算监控", icon: <Thunderbolt className="size-3.5" /> },
                { label: "数据安全脱敏", icon: <ShieldCheck className="size-3.5" /> },
                { label: "统计报表中心", icon: <ChartColumn className="size-3.5" /> },
                { label: "平台参数设置", icon: <Sliders className="size-3.5" /> },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => toast.info(`打开模块：${item.label}`)}
                  className="flex h-8.5 w-full cursor-pointer items-center gap-2.5 rounded-[7px] px-3 text-left text-[12.5px] text-fg-secondary hover:bg-surface hover:text-fg"
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </nav>

          {/* Bottom User Badge (Image 2) */}
          <div className="border-t border-separator p-3">
            <div className="flex items-center gap-2.5 rounded-[10px] bg-surface p-2.5 shadow-paper">
              <Avatar name="林清河" size="sm" tone="accent" />
              <div className="min-w-0">
                <div className="truncate text-[12.5px] font-medium text-fg">林清河</div>
                <div className="truncate text-[11px] text-fg-muted">数据资源管理处</div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Workspace Canvas */}
        <main className="min-w-0 flex-1 overflow-y-auto px-4 py-4 md:px-6">
          {/* Mobile View Switcher */}
          <div className="mb-3 flex sm:hidden">
            <Segment
              size="xs"
              ariaLabel="移动端切换视图"
              value={activeView}
              onChange={setActiveView}
              options={[
                { value: "overview", label: "数据全景看板" },
                { value: "resources", label: "数据源与节点" },
              ]}
            />
          </div>

          {activeView === "overview" ? (
            /* ==================== VIEW A: DATA MID-PLATFORM OVERVIEW (IMAGE 2) ==================== */
            <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-4">
              {/* Sky-Blue Hero Header */}
              <div className="w-gov-sky-banner flex flex-col justify-between gap-3 rounded-[12px] px-5 py-4 sm:flex-row sm:items-center">
                <div>
                  <div className="text-[11.5px] text-fg-muted">首页 / 数据中台 / 全景治理看板</div>
                  <h1 className="mt-1 text-[21px] font-semibold tracking-[-0.02em] text-fg">
                    全域数据资产与治理监管
                  </h1>
                  <p className="mt-1 text-[12.5px] text-fg-secondary">
                    聚焦委办局数据归集全过程监管，强化标准建模、血缘质量稽核与 API 合规开放，提升政务数据要素流通效率。
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button variant="secondary" size="sm" onPress={() => setActiveView("resources")}>
                    <Server className="size-3.5" />
                    <span>节点台账</span>
                  </Button>
                  <Button variant="primary" size="sm" onPress={() => setCreateOpen(true)}>
                    <Plus className="size-3.5" />
                    <span>接入数据源</span>
                  </Button>
                </div>
              </div>

              {/* 5 Clean Icon-Right KPI Cards (Image 2) */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
                {[
                  { label: "纳管数据源", val: "42", unit: "个", delta: "较上月 ↑ 3 个", icon: <Database className="size-4.5" />, tone: "accent" as const },
                  { label: "累计数据资产", val: "1,268", unit: "TB", delta: "较上年 ↑ 6.8%", icon: <Layers className="size-4.5" />, tone: "accent" as const },
                  { label: "已治理标准表", val: "836", unit: "张", delta: "较上年 ↑ 9.4%", icon: <Check className="size-4.5" />, tone: "success" as const },
                  { label: "质量异常任务", val: "5", unit: "项", delta: "较上月 ↑ 1 项", icon: <Bell className="size-4.5" />, tone: "danger" as const },
                  { label: "API 共享达成率", val: "87.2", unit: "%", delta: "较上月 ↑ 2.9%", icon: <Globe className="size-4.5" />, tone: "accent" as const },
                ].map((kpi) => (
                  <div key={kpi.label} className="w-paper flex items-center justify-between gap-2 rounded-[12px] p-4">
                    <div className="min-w-0">
                      <div className="text-[12px] text-fg-secondary">{kpi.label}</div>
                      <div className="mt-1 flex items-baseline gap-1">
                        <span className="w-num text-[21px] font-semibold tracking-[-0.02em] text-fg">{kpi.val}</span>
                        <span className="text-[11.5px] text-fg-muted">{kpi.unit}</span>
                      </div>
                      <div
                        className={cn(
                          "mt-1 text-[11px]",
                          kpi.tone === "danger" ? "text-danger-fg" : "text-success-fg"
                        )}
                      >
                        {kpi.delta}
                      </div>
                    </div>
                    <span
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-full",
                        kpi.tone === "danger"
                          ? "bg-danger-soft text-danger-fg"
                          : kpi.tone === "success"
                            ? "bg-success-soft text-success-fg"
                            : "bg-accent-soft text-accent"
                      )}
                    >
                      {kpi.icon}
                    </span>
                  </div>
                ))}
              </div>

              {/* Middle 3-Column Analytics Row (Combo Chart + Regional Map + Warnings/Ranking) */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                {/* Left: Combo Bar + Line Chart */}
                <div className="lg:col-span-4">
                  <ComboChartCard
                    title="数据归集与治理趋势"
                    subtitle="近 12 个月归集总量与已完成治理量 (TB)"
                    metric="1,268 TB"
                    trend={{ value: "+6.8%", direction: "up" }}
                    data={MONTHLY_INGEST_TREND}
                    indexKey="month"
                    barSeries={{ key: "volume", label: "累计归集量 (TB)", colorIndex: 1 }}
                    lineSeries={{ key: "governed", label: "已清洗治理 (TB)", colorIndex: 2 }}
                    height={230}
                  />
                </div>

                {/* Center: Interactive Regional Data Hub Distribution Map (Image 2) */}
                <div className="w-paper flex flex-col justify-between gap-3 rounded-[12px] p-4 lg:col-span-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[14px] font-semibold text-fg">全域数据节点分布</h2>
                    <Chip tone="accent" size="xs">点击片区查看吞吐</Chip>
                  </div>

                  <div className="w-gov-map-stage relative h-[214px] w-full overflow-hidden rounded-[10px]">
                    {/* Stylized Regional Network Topology Silhouette */}
                    <svg
                      viewBox="0 0 100 100"
                      className="h-full w-full opacity-80"
                      aria-hidden="true"
                    >
                      <path
                        d="M16 44 L28 28 L46 25 L66 18 L86 22 L84 40 L82 58 L70 78 L52 84 L32 76 L20 62 Z"
                        fill="var(--w-accent-soft)"
                        stroke="var(--w-border-strong)"
                        strokeWidth="0.8"
                      />
                      {/* Topology mesh lines to Huadong primary hub */}
                      {REGION_NODES.filter((r) => r.id !== "huadong").map((r) => (
                        <line
                          key={r.id}
                          x1={r.x}
                          y1={r.y}
                          x2={75}
                          y2={54}
                          stroke="var(--w-accent)"
                          strokeOpacity="0.24"
                          strokeWidth="0.6"
                          strokeDasharray="2 2"
                        />
                      ))}
                    </svg>

                    {REGION_NODES.map((r) => {
                      const active = selectedRegion.id === r.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setSelectedRegion(r)}
                          style={{ left: `${r.x}%`, top: `${r.y}%` }}
                          className={cn(
                            "absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full px-2 py-0.5 text-[10.5px] font-medium whitespace-nowrap transition-[background-color,box-shadow] duration-[var(--w-dur-fast)]",
                            active
                              ? "z-10 bg-accent text-accent-fg shadow-raised"
                              : "bg-surface/95 text-fg shadow-field hover:shadow-raised"
                          )}
                        >
                          {r.name.slice(0, 2)} {r.count}个
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between rounded-[8px] border border-separator bg-canvas px-3 py-2 text-[12px]">
                    <span className="font-medium text-fg">{selectedRegion.name}</span>
                    <span className="w-num text-fg-secondary">
                      资产 <strong className="text-fg">{selectedRegion.tb}</strong> · 延迟{" "}
                      <strong className="text-success-fg">{selectedRegion.latency}</strong>
                    </span>
                  </div>
                </div>

                {/* Right: Stacked Quality Warnings + Domain Ranking Top 5 (Image 2) */}
                <div className="flex flex-col gap-4 lg:col-span-4">
                  <div className="w-paper flex flex-col gap-2 rounded-[12px] p-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-[14px] font-semibold text-fg">数据质量预警</h2>
                      <button
                        type="button"
                        onClick={() => setActiveView("resources")}
                        className="cursor-pointer text-[11.5px] text-accent hover:underline"
                      >
                        查看全部
                      </button>
                    </div>
                    <div className="flex flex-col gap-1.5 text-[12px]">
                      {[
                        { lv: "高风险", tone: "danger" as const, msg: "跨委办同步前置机-04 延迟超 15 分钟", time: "14:30" },
                        { lv: "中风险", tone: "warning" as const, msg: "法人主题表主键空值率波动至 0.8%", time: "11:20" },
                        { lv: "低风险", tone: "accent" as const, msg: "电子证照增量任务 T+1 调度滞后", time: "昨日 16:00" },
                      ].map((w) => (
                        <button
                          key={w.msg}
                          type="button"
                          onClick={() => toast.info(`已定位告警：${w.msg}`)}
                          className="flex cursor-pointer items-center justify-between gap-2 rounded-[7px] px-1.5 py-1 text-left hover:bg-surface-muted"
                        >
                          <span className="flex min-w-0 items-center gap-1.5">
                            <Chip tone={w.tone} size="xs">{w.lv}</Chip>
                            <span className="truncate text-fg">{w.msg}</span>
                          </span>
                          <span className="w-num shrink-0 text-[11px] text-fg-muted">{w.time}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="w-paper flex flex-col gap-2.5 rounded-[12px] p-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-[14px] font-semibold text-fg">核心数据域排行</h2>
                      <span className="text-[11px] text-fg-muted">按累计体量</span>
                    </div>
                    <div className="flex flex-col gap-2">
                      {DOMAIN_RANKING.map((item) => (
                        <div key={item.rank} className="grid grid-cols-12 items-center gap-2 text-[11.5px]">
                          <span className="col-span-6 flex min-w-0 items-center gap-1.5">
                            <span
                              className={cn(
                                "w-num flex size-4.5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-semibold",
                                item.rank <= 3 ? "bg-accent-soft text-accent" : "bg-fill text-fg-muted"
                              )}
                            >
                              {item.rank}
                            </span>
                            <span className="truncate text-fg">{item.name}</span>
                          </span>
                          <span className="col-span-3 h-1.5 overflow-hidden rounded-full bg-fill">
                            <span className="block h-full rounded-full bg-accent" style={{ width: `${item.pct}%` }} />
                          </span>
                          <span className="w-num col-span-3 text-right font-mono text-fg-secondary">
                            {item.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom 3-Column Row: Asset Structure Donut + Governance Milestones + Sharing Approvals */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <DonutChartCard
                    title="数据资产结构占比"
                    centerValue="1,268 TB"
                    centerLabel="全域资产"
                    slices={[
                      { name: "基础库", value: 489, tone: "accent" },
                      { name: "主题库", value: 306, tone: "success" },
                      { name: "专题库", value: 213, tone: "warning" },
                      { name: "贴源汇聚", value: 156, tone: "neutral" },
                      { name: "外部交换", value: 104, tone: "danger" },
                    ]}
                  />
                </div>

                {/* Milestones */}
                <div className="w-paper flex flex-col gap-3 rounded-[12px] p-4 lg:col-span-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[14px] font-semibold text-fg">数据治理里程碑进展</h2>
                    <span className="text-[11.5px] text-accent">年度规划</span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {GOVERNANCE_MILESTONES.map((m) => (
                      <div
                        key={m.stage}
                        className={cn(
                          "flex items-center justify-between gap-2 rounded-[9px] px-3 py-2 text-[12px]",
                          m.status === "active" ? "bg-accent-soft/75" : "bg-canvas"
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={cn(
                              "flex size-5 shrink-0 items-center justify-center rounded-full",
                              m.status === "done"
                                ? "bg-success text-accent-fg"
                                : m.status === "active"
                                  ? "bg-accent text-accent-fg"
                                  : "bg-fill text-fg-muted"
                            )}
                          >
                            {m.status === "done" ? <Check className="size-3" /> : <span className="size-1.5 rounded-full bg-current" />}
                          </span>
                          <div className="min-w-0">
                            <div className="font-medium text-fg">{m.stage}</div>
                            <div className="truncate text-[11px] text-fg-muted">{m.desc}</div>
                          </div>
                        </div>
                        <span className="w-num shrink-0 font-mono text-[11px] text-fg-secondary">{m.date}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sharing Approval Compact Table */}
                <div className="w-paper flex flex-col gap-3 rounded-[12px] p-4 lg:col-span-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[14px] font-semibold text-fg">数据共享审批事项</h2>
                    <button
                      type="button"
                      onClick={() => toast.info("已打开数据共享工单中心")}
                      className="cursor-pointer text-[11.5px] text-accent hover:underline"
                    >
                      查看全部
                    </button>
                  </div>
                  <div className="overflow-hidden rounded-[9px] border border-separator">
                    <div className="w-gov-table-head grid grid-cols-12 px-3 py-2 text-[11px] font-medium text-fg-secondary">
                      <span className="col-span-4">事项名称</span>
                      <span className="col-span-4">目标资产</span>
                      <span className="col-span-2">日期</span>
                      <span className="col-span-2 text-right">状态</span>
                    </div>
                    <div className="divide-y divide-separator bg-surface">
                      {INITIAL_APPROVALS.map((ap) => (
                        <div key={ap.id} className="grid grid-cols-12 items-center px-3 py-2.5 text-[11.5px]">
                          <span className="col-span-4 truncate font-medium text-fg">{ap.type}</span>
                          <span className="col-span-4 truncate text-fg-secondary">{ap.target}</span>
                          <span className="w-num col-span-2 font-mono text-fg-muted">{ap.time}</span>
                          <span className="col-span-2 flex justify-end">
                            <Chip
                              size="xs"
                              tone={ap.status === "已通过" ? "success" : ap.status === "审批中" ? "accent" : "warning"}
                            >
                              {ap.status}
                            </Chip>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* ==================== VIEW B: CLOUD DATA NODES & RESOURCES (IMAGE 1) ==================== */
            <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-4">
              {/* Breadcrumb + Title */}
              <div>
                <div className="text-[12px] text-fg-muted">首页 &gt; 资源与节点 &gt; 数据源与计算节点管理</div>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-3">
                  <h1 className="flex items-center gap-2 text-[19px] font-semibold text-fg">
                    <span className="flex size-7 items-center justify-center rounded-[7px] bg-accent text-accent-fg">
                      <Server className="size-4" />
                    </span>
                    <span>数据源与计算节点管理</span>
                  </h1>
                  <span className="text-[12.5px] text-fg-secondary">
                    对政务数据中台的湖仓集群、实时总线与前置同步节点进行统一纳管、变更与运维调度。
                  </span>
                </div>
              </div>

              {/* 4 Soft-Tinted Glow KPI Cards (Image 1) */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                  { label: "节点集群总数", val: nodes.length + 278, unit: "台", cls: "w-gov-kpi-blue", iconCls: "bg-accent-soft text-accent", icon: <Server className="size-5" /> },
                  { label: "运行中", val: runningCount + 242, unit: "台", cls: "w-gov-kpi-green", iconCls: "bg-success-soft text-success-fg", icon: <Check className="size-5" /> },
                  { label: "已停止", val: stoppedCount + 25, unit: "台", cls: "w-gov-kpi-amber", iconCls: "bg-warning-soft text-warning-fg", icon: <Display className="size-5" /> },
                  { label: "异常告警", val: alertCount + 11, unit: "台", cls: "w-gov-kpi-red", iconCls: "bg-danger-soft text-danger-fg", icon: <Bell className="size-5" /> },
                ].map((card) => (
                  <div key={card.label} className={cn("flex items-center gap-3.5 rounded-[12px] px-4 py-4", card.cls)}>
                    <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full", card.iconCls)}>
                      {card.icon}
                    </span>
                    <div>
                      <div className="text-[12px] text-fg-secondary">{card.label}</div>
                      <div className="mt-0.5 flex items-baseline gap-1">
                        <span className="w-num text-[24px] font-semibold tracking-[-0.02em] text-fg">{card.val}</span>
                        <span className="text-[12px] text-fg-muted">{card.unit}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Enterprise Multi-Filter Query Bar (Image 1) */}
              <div className="w-paper flex flex-wrap items-center justify-between gap-3 rounded-[12px] px-4 py-3">
                <div className="flex flex-wrap items-center gap-2.5 text-[12.5px]">
                  <label className="flex items-center gap-1.5">
                    <span className="shrink-0 text-fg-secondary">节点名称</span>
                    <input
                      type="text"
                      value={nameQuery}
                      onChange={(e) => setNameQuery(e.target.value)}
                      placeholder="请输入关键词"
                      className="h-8 w-36 rounded-[6px] border border-border-strong bg-canvas px-2.5 text-[12px] text-fg placeholder:text-fg-muted focus:border-accent focus:bg-surface focus:outline-none"
                    />
                  </label>

                  <label className="flex items-center gap-1.5">
                    <span className="shrink-0 text-fg-secondary">所属处室</span>
                    <select
                      value={deptFilter}
                      onChange={(e) => setDeptFilter(e.target.value)}
                      className="h-8 rounded-[6px] border border-border-strong bg-canvas px-2 text-[12px] text-fg focus:border-accent focus:outline-none"
                    >
                      {["全部", "数据管理处", "基础库专班", "业务应用处", "应用支撑处", "综合保障处"].map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </label>

                  <label className="flex items-center gap-1.5">
                    <span className="shrink-0 text-fg-secondary">运行状态</span>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="h-8 rounded-[6px] border border-border-strong bg-canvas px-2 text-[12px] text-fg focus:border-accent focus:outline-none"
                    >
                      {["全部", "运行中", "已停止", "异常告警"].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </label>

                  <label className="flex items-center gap-1.5">
                    <span className="shrink-0 text-fg-secondary">引擎类型</span>
                    <select
                      value={engineFilter}
                      onChange={(e) => setEngineFilter(e.target.value)}
                      className="h-8 rounded-[6px] border border-border-strong bg-canvas px-2 text-[12px] text-fg focus:border-accent focus:outline-none"
                    >
                      {["全部", "Apache Doris", "ClickHouse", "PostgreSQL", "Kafka", "Flink"].map((eng) => (
                        <option key={eng} value={eng}>{eng}</option>
                      ))}
                    </select>
                  </label>

                  <Button variant="primary" size="xs" onPress={() => toast.info(`筛选到 ${filteredNodes.length} 个匹配节点`)}>
                    <Magnifier className="size-3.5" />
                    <span>查询</span>
                  </Button>
                  <Button variant="secondary" size="xs" onPress={resetFilters}>
                    重置
                  </Button>
                </div>

                <Button variant="primary" size="sm" onPress={() => setCreateOpen(true)}>
                  <Plus className="size-3.5" />
                  <span>新建节点</span>
                </Button>
              </div>

              {/* Ice-Blue Header Enterprise Data Table (Image 1) */}
              <div className="w-paper overflow-hidden rounded-[12px]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] border-collapse text-left text-[12.5px]">
                    <thead>
                      <tr className="w-gov-table-head border-b border-separator text-fg-secondary">
                        <th className="w-10 px-4 py-3">
                          <input
                            type="checkbox"
                            aria-label="全选当前页节点"
                            checked={filteredNodes.length > 0 && filteredNodes.every((n) => selectedIds.includes(n.id))}
                            onChange={toggleAllVisible}
                            className="size-3.5 accent-[var(--w-accent)]"
                          />
                        </th>
                        <th className="px-3 py-3 font-medium">实例名称</th>
                        <th className="px-3 py-3 font-medium">所属单位</th>
                        <th className="px-3 py-3 font-medium">规格配置</th>
                        <th className="px-3 py-3 font-medium">数据引擎</th>
                        <th className="px-3 py-3 font-medium">运行状态</th>
                        <th className="px-4 py-3 text-right font-medium">操作</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-separator bg-surface">
                      {filteredNodes.map((row) => (
                        <tr key={row.id} className="transition-colors hover:bg-canvas/70">
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              aria-label={`选择 ${row.name}`}
                              checked={selectedIds.includes(row.id)}
                              onChange={() => toggleSelect(row.id)}
                              className="size-3.5 accent-[var(--w-accent)]"
                            />
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-2 font-medium text-fg">
                              <Database className="size-3.5 shrink-0 text-accent" />
                              <span>{row.name}</span>
                            </div>
                          </td>
                          <td className="px-3 py-3 text-fg-secondary">{row.dept}</td>
                          <td className="w-num px-3 py-3 font-mono text-[12px] text-fg-secondary">{row.spec}</td>
                          <td className="px-3 py-3">
                            <Chip tone="neutral" size="xs">{row.engine}</Chip>
                          </td>
                          <td className="px-3 py-3">
                            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium">
                              <span
                                className={cn(
                                  "size-2 rounded-full",
                                  row.status === "运行中"
                                    ? "bg-success"
                                    : row.status === "异常告警"
                                      ? "bg-danger"
                                      : "bg-fg-muted"
                                )}
                              />
                              <span
                                className={cn(
                                  row.status === "运行中"
                                    ? "text-success-fg"
                                    : row.status === "异常告警"
                                      ? "text-danger-fg"
                                      : "text-fg-muted"
                                )}
                              >
                                {row.status}
                              </span>
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-3 text-[12px] font-medium text-accent">
                              <button
                                type="button"
                                onClick={() => toast.info(`打开血缘与监控：${row.name}（吞吐 ${row.qps}）`)}
                                className="cursor-pointer hover:underline"
                              >
                                血缘监控
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleNodeStatus(row.id)}
                                className="cursor-pointer hover:underline"
                              >
                                {row.status === "运行中" ? "停用" : "启动"}
                              </button>
                              <button
                                type="button"
                                onClick={() => toast.info(`打开配置变更：${row.name}`)}
                                className="cursor-pointer text-fg-secondary hover:text-fg"
                              >
                                更多
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-separator bg-surface px-4 py-3 text-[12px] text-fg-muted">
                  <span className="w-num">
                    共 286 条记录{selectedIds.length > 0 ? ` · 已勾选 ${selectedIds.length} 项` : ""}
                  </span>
                  <Pagination page={page} totalPages={29} onChange={setPage} />
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Create Data Source Dialog */}
      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} title="接入新数据源 / 计算节点" size="sm">
        <div className="flex flex-col gap-3">
          <Input
            label="实例名称"
            placeholder="例如：交通出行实时汇聚节点-02"
            value={newNodeName}
            onChange={(e) => setNewNodeName(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-[12px] text-fg-secondary">
              <span>所属处室</span>
              <select
                value={newNodeDept}
                onChange={(e) => setNewNodeDept(e.target.value)}
                className="h-9 rounded-[8px] border border-border-strong bg-surface px-2.5 text-[13px] text-fg focus:border-accent focus:outline-none"
              >
                {["数据管理处", "基础库专班", "业务应用处", "应用支撑处", "综合保障处"].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[12px] text-fg-secondary">
              <span>引擎类型</span>
              <select
                value={newNodeEngine}
                onChange={(e) => setNewNodeEngine(e.target.value as CloudDataNode["engine"])}
                className="h-9 rounded-[8px] border border-border-strong bg-surface px-2.5 text-[13px] text-fg focus:border-accent focus:outline-none"
              >
                {["Apache Doris", "ClickHouse", "PostgreSQL", "Kafka", "Flink"].map((eng) => (
                  <option key={eng} value={eng}>{eng}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-2 flex justify-end gap-2">
            <Button variant="secondary" size="sm" onPress={() => setCreateOpen(false)}>取消</Button>
            <Button variant="primary" size="sm" onPress={handleCreateNode}>
              <FileText className="size-3.5" />
              <span>确认接入</span>
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
