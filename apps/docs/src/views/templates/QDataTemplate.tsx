import { useState } from "react";
import {
  ArrowRight,
  ArrowsRotateLeft,
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleExclamation,
  CircleQuestion,
  Clock,
  Code,
  Database,
  Eye,
  FileText,
  Folder,
  Globe,
  Layers,
  Magnifier,
  PencilToSquare,
  Play,
  Plus,
  Server,
  ShieldCheck,
  Sliders,
  Sparkles,
  Thunderbolt,
  Xmark,
} from "@gravity-ui/icons";
import {
  Avatar,
  Button,
  Chip,
  Dialog,
  Drawer,
  Input,
  Pagination,
  Switch,
  cn,
  toast,
} from "@washi/web";

/* ============================================================================
 * 千枢 qData · 开源数据研发与集成中台 (qdata-studio)
 * 深度参考开源数据中台 qData 的经典工作台架构：
 * 顶栏 6 大主域 + 深海蓝左侧导航 + TagsView 多标签栏 + 可关闭业务说明条 +
 * 类目树/高密度任务台账分栏（任务状态 & 调度状态双开关、DolphinScheduler/Quartz 调度、DAG/SQL 配置抽屉）
 * ========================================================================== */

type TopDomain = "base" | "modeling" | "develop" | "governance" | "assets" | "service";
type WorkTab = "integration" | "develop" | "connections";

interface EtlTask {
  id: number;
  kind: "integration" | "develop";
  engine: "DataX" | "Spark" | "Kingbase" | "MySQL" | "Hive" | "Flink";
  name: string;
  category: string;
  desc: string;
  taskEnabled: boolean;
  scheduleEnabled: boolean;
  cronText: string;
  strategy: "并行" | "串行";
  scheduler: "DolphinScheduler" | "Quartz";
  lastStatus: "成功" | "正在执行" | "失败" | "未执行";
  lastTime: string;
  owner: string;
  phone: string;
  sqlOrPipeline: string;
}

const INITIAL_TASKS: EtlTask[] = [
  {
    id: 42,
    kind: "integration",
    engine: "Spark",
    name: "spark_water_rain_sync",
    category: "水雨情监测",
    desc: "水雨情监测站实时雨量与水位全量同步入湖",
    taskEnabled: true,
    scheduleEnabled: false,
    cronText: "在整点后的第 0 到 1 分钟执行",
    strategy: "并行",
    scheduler: "DolphinScheduler",
    lastStatus: "成功",
    lastTime: "2026-07-24 17:00",
    owner: "吴同",
    phone: "15365028814",
    sqlOrPipeline: "Source(PostgreSQL: ods_rain_station) → Transform(字段映射 + 空值过滤 + 时间分区) → Sink(Doris: dwd_water_rain_rt)",
  },
  {
    id: 41,
    kind: "integration",
    engine: "DataX",
    name: "datax_hydro_reservoir",
    category: "水雨情监测",
    desc: "水库闸坝传感器每分钟增量采集同步任务",
    taskEnabled: true,
    scheduleEnabled: true,
    cronText: "每分钟，每隔 10 年，从 2026-07 起",
    strategy: "并行",
    scheduler: "Quartz",
    lastStatus: "正在执行",
    lastTime: "2026-07-24 17:31",
    owner: "吴同",
    phone: "15365028814",
    sqlOrPipeline: "Source(MySQL: t_reservoir_sensor) → DataX Reader/Writer (并发 4 通道, 限速 20MB/s) → Sink(ClickHouse: ods_reservoir_inc)",
  },
  {
    id: 40,
    kind: "integration",
    engine: "Spark",
    name: "spark_gate_dispatch_ods",
    category: "工程工情与调度",
    desc: "闸门启闭与泵站工情调度日志离线抽取",
    taskEnabled: false,
    scheduleEnabled: false,
    cronText: "每 15 分钟执行",
    strategy: "并行",
    scheduler: "DolphinScheduler",
    lastStatus: "未执行",
    lastTime: "-",
    owner: "超级管理员",
    phone: "15888019420",
    sqlOrPipeline: "Source(Oracle: ENG_DISPATCH_LOG) → Spark Batch(去重 + 字典转换) → Sink(Hive: ods_eng_dispatch_df)",
  },
  {
    id: 38,
    kind: "integration",
    engine: "DataX",
    name: "datax_water_usage_quota",
    category: "水资源与取用水",
    desc: "重点取用水户计量监测数据每日 T+1 汇聚",
    taskEnabled: true,
    scheduleEnabled: false,
    cronText: "每日 00:00 执行",
    strategy: "串行",
    scheduler: "Quartz",
    lastStatus: "成功",
    lastTime: "2026-07-24 00:04",
    owner: "吴同",
    phone: "15365028814",
    sqlOrPipeline: "Source(KingbaseES: water_intake_meter) → DataX Incremental → Sink(Doris: ods_water_intake_dd)",
  },
  {
    id: 37,
    kind: "integration",
    engine: "DataX",
    name: "datax_eco_quality_probe",
    category: "水质与生态",
    desc: "国控断面水质自动站指标（溶解氧/氨氮/高锰酸盐）同步",
    taskEnabled: false,
    scheduleEnabled: false,
    cronText: "每小时第 10 分钟执行",
    strategy: "并行",
    scheduler: "Quartz",
    lastStatus: "未执行",
    lastTime: "-",
    owner: "吴同",
    phone: "15365028814",
    sqlOrPipeline: "Source(Kafka: topic_water_quality) → Flink/DataX Bridge → Sink(Doris: dwd_eco_section_hr)",
  },
  {
    id: 23,
    kind: "develop",
    engine: "Kingbase",
    name: "Kingbase_水位日统计",
    category: "水雨情监测",
    desc: "【Kingbase 存储过程】查询水位实时数据，生成全流域逐日极值与均值汇总表",
    taskEnabled: true,
    scheduleEnabled: false,
    cronText: "每日 01:00 执行",
    strategy: "并行",
    scheduler: "DolphinScheduler",
    lastStatus: "未执行",
    lastTime: "-",
    owner: "吴同",
    phone: "15365028814",
    sqlOrPipeline: `INSERT OVERWRITE TABLE dws_water_level_daily\nSELECT station_code, DATE(ts) AS stat_date,\n       MAX(level_m) AS max_level, AVG(level_m) AS avg_level\nFROM dwd_water_rain_rt\nWHERE ts >= CURRENT_DATE - INTERVAL '1 day'\nGROUP BY station_code, DATE(ts);`,
  },
  {
    id: 20,
    kind: "develop",
    engine: "MySQL",
    name: "MySQL_断面水质周报汇总",
    category: "水质与生态",
    desc: "【MySQL 存储过程】计算断面水质达标率与超标告警明细并回写应用库",
    taskEnabled: true,
    scheduleEnabled: true,
    cronText: "每分钟，限每月 1 号执行",
    strategy: "并行",
    scheduler: "DolphinScheduler",
    lastStatus: "失败",
    lastTime: "2026-07-23 16:08",
    owner: "吴同",
    phone: "15365028814",
    sqlOrPipeline: `CALL sp_calc_section_quality_weekly(CURRENT_DATE());\n-- 最近报错：目标表 dm_quality_weekly 字段 cod_mn 长度超限，待修正映射`,
  },
  {
    id: 18,
    kind: "develop",
    engine: "Hive",
    name: "Hive_取用水定额月度报表",
    category: "水资源与取用水",
    desc: "【离线计算】汇总流域取用水定额与实测水量，生成管理决策月度宽表",
    taskEnabled: true,
    scheduleEnabled: false,
    cronText: "在 00:00，限每月 1 号执行",
    strategy: "并行",
    scheduler: "DolphinScheduler",
    lastStatus: "成功",
    lastTime: "2026-07-01 00:12",
    owner: "吴同",
    phone: "15365028814",
    sqlOrPipeline: `INSERT OVERWRITE TABLE ads_water_quota_monthly PARTITION (ym='\${biz_month}')\nSELECT org_id, SUM(actual_m3) AS used_m3, MAX(quota_m3) AS limit_m3\nFROM dwd_water_intake_dd\nGROUP BY org_id;`,
  },
];

const CONNECTIONS = [
  { id: "c1", name: "水雨情业务主库", type: "KingbaseES V8", host: "10.24.18.12:54321", db: "hydro_prod", status: "正常", latency: "8ms" },
  { id: "c2", name: "湖仓分析集群", type: "Apache Doris 2.1", host: "10.24.18.40:9030", db: "qdata_dw", status: "正常", latency: "5ms" },
  { id: "c3", name: "监测站实时总线", type: "Apache Kafka 3.6", host: "10.24.18.61:9092", db: "topic_hydro_*", status: "正常", latency: "3ms" },
  { id: "c4", name: "离线数仓引擎", type: "Apache Hive 3.1", host: "10.24.18.88:10000", db: "dw_ads", status: "正常", latency: "19ms" },
];

const CATEGORY_TREE = [
  "水雨情监测",
  "工程工情与调度",
  "水资源与取用水",
  "水质与生态",
];

function EngineBadge({ engine }: { engine: EtlTask["engine"] }) {
  const map: Record<EtlTask["engine"], { label: string; cls: string }> = {
    Spark: { label: "SP", cls: "bg-warning-soft text-warning-fg" },
    DataX: { label: "DX", cls: "bg-success-soft text-success-fg" },
    Kingbase: { label: "KB", cls: "bg-accent-soft text-accent" },
    MySQL: { label: "MY", cls: "bg-accent-soft text-accent" },
    Hive: { label: "HV", cls: "bg-warning-soft text-warning-fg" },
    Flink: { label: "FL", cls: "bg-danger-soft text-danger-fg" },
  };
  const cfg = map[engine];
  return (
    <span
      className={cn(
        "inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] font-mono text-[9.5px] font-bold",
        cfg.cls
      )}
    >
      {cfg.label}
    </span>
  );
}

export function QDataStudioView() {
  const [topDomain, setTopDomain] = useState<TopDomain>("develop");
  const [project, setProject] = useState("基础数据组");
  const [openTabs, setOpenTabs] = useState<Array<{ id: WorkTab; label: string }>>([
    { id: "connections", label: "数据连接" },
    { id: "integration", label: "数据集成" },
    { id: "develop", label: "数据开发" },
  ]);
  const [activeTab, setActiveTab] = useState<WorkTab>("integration");
  const [taskMenuOpen, setTaskMenuOpen] = useState(true);
  const [showNotice, setShowNotice] = useState(true);
  const [treeCollapsed, setTreeCollapsed] = useState(false);

  // Filters
  const [treeSearch, setTreeSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [taskNameQuery, setTaskNameQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("全部");
  const [ownerFilter, setOwnerFilter] = useState("全部");

  // Tasks & Drawers
  const [tasks, setTasks] = useState<EtlTask[]>(INITIAL_TASKS);
  const [configTask, setConfigTask] = useState<EtlTask | null>(null);
  const [createEngine, setCreateEngine] = useState<EtlTask["engine"] | null>(null);
  const [newTaskName, setNewTaskName] = useState("");
  const [newTaskCat, setNewTaskCat] = useState(CATEGORY_TREE[0]);
  const [page, setPage] = useState(1);

  const openWorkTab = (id: WorkTab, label: string) => {
    setOpenTabs((prev) => (prev.some((t) => t.id === id) ? prev : [...prev, { id, label }]));
    setActiveTab(id);
    setSelectedCategory(null);
  };

  const closeWorkTab = (id: WorkTab) => {
    setOpenTabs((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((t) => t.id !== id);
      if (activeTab === id) setActiveTab(next[next.length - 1].id);
      return next;
    });
  };

  const toggleTaskField = (id: number, field: "taskEnabled" | "scheduleEnabled") => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, [field]: !t[field] } : t))
    );
    toast.success(field === "taskEnabled" ? "任务启停状态已更新" : "调度器状态已更新");
  };

  const handleCreateTask = () => {
    if (!createEngine || !newTaskName.trim()) {
      toast.warning("请输入任务名称");
      return;
    }
    const isDev = activeTab === "develop";
    const nextId = Math.max(...tasks.map((t) => t.id)) + 1;
    const item: EtlTask = {
      id: nextId,
      kind: isDev ? "develop" : "integration",
      engine: createEngine,
      name: newTaskName.trim(),
      category: newTaskCat,
      desc: isDev ? `【${createEngine} 脚本】新建在线开发与加工任务` : `通过 ${createEngine} 通道同步数据入仓`,
      taskEnabled: true,
      scheduleEnabled: false,
      cronText: "每日 02:00 执行",
      strategy: "并行",
      scheduler: createEngine === "DataX" ? "Quartz" : "DolphinScheduler",
      lastStatus: "未执行",
      lastTime: "-",
      owner: "吴同",
      phone: "15365028814",
      sqlOrPipeline: isDev
        ? `SELECT * FROM dwd_demo_table WHERE dt = '\${biz_date}';`
        : `Source(MySQL) → ${createEngine} Channel → Sink(Doris)`,
    };
    setTasks((prev) => [item, ...prev]);
    setNewTaskName("");
    setCreateEngine(null);
    toast.success(`已创建 ${createEngine} 任务：${item.name}`);
  };

  const visibleCategories = CATEGORY_TREE.filter(
    (c) => !treeSearch.trim() || c.includes(treeSearch.trim())
  );

  const visibleTasks = tasks.filter((t) => {
    if (activeTab === "integration" && t.kind !== "integration") return false;
    if (activeTab === "develop" && t.kind !== "develop") return false;
    if (selectedCategory && t.category !== selectedCategory) return false;
    if (taskNameQuery.trim() && !t.name.toLowerCase().includes(taskNameQuery.trim().toLowerCase())) return false;
    if (statusFilter !== "全部" && t.lastStatus !== statusFilter) return false;
    if (ownerFilter !== "全部" && t.owner !== ownerFilter) return false;
    return true;
  });

  const resetFilters = () => {
    setTaskNameQuery("");
    setStatusFilter("全部");
    setOwnerFilter("全部");
    setSelectedCategory(null);
  };

  return (
    <div className="flex h-full min-h-0 w-full overflow-hidden bg-canvas text-fg">
      {/* Left Deep Royal-Blue Navigation Sidebar (qData Signature Rail) */}
      <aside className="w-qdata-sidebar hidden w-[182px] shrink-0 flex-col md:flex">
        {/* Brand Header */}
        <div className="flex h-12 items-center gap-2.5 border-b border-surface/10 px-4">
          <span className="flex size-7 items-center justify-center rounded-[7px] bg-accent font-mono text-[14px] font-bold text-accent-fg">
            q
          </span>
          <span className="text-[16px] font-bold tracking-[-0.02em] text-accent-fg">qData</span>
          <span className="ml-auto rounded bg-surface/10 px-1.5 py-0.5 font-mono text-[9.5px] text-accent-fg/75">
            OSS
          </span>
        </div>

        {/* Left Menu Tree */}
        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto py-2.5 text-[12.5px]">
          <button
            type="button"
            onClick={() => openWorkTab("connections", "数据连接")}
            className={cn(
              "flex h-9 w-full cursor-pointer items-center gap-2.5 px-4 text-left transition-colors",
              activeTab === "connections"
                ? "bg-accent font-medium text-accent-fg"
                : "text-accent-fg/75 hover:bg-surface/10 hover:text-accent-fg"
            )}
          >
            <Database className="size-3.5" />
            <span>数据连接</span>
          </button>

          <button
            type="button"
            onClick={() => toast.info(`查看项目资产：${project}`)}
            className="flex h-9 w-full cursor-pointer items-center gap-2.5 px-4 text-left text-accent-fg/75 transition-colors hover:bg-surface/10 hover:text-accent-fg"
          >
            <Layers className="size-3.5" />
            <span>项目资产</span>
          </button>

          {/* Expandable Task Management Group */}
          <div>
            <button
              type="button"
              onClick={() => setTaskMenuOpen((v) => !v)}
              className="flex h-9 w-full cursor-pointer items-center justify-between px-4 text-left font-medium text-accent-fg hover:bg-surface/10"
            >
              <span className="flex items-center gap-2.5">
                <FileText className="size-3.5" />
                <span>任务管理</span>
              </span>
              {taskMenuOpen ? <ChevronDown className="size-3.5 opacity-75" /> : <ChevronRight className="size-3.5 opacity-75" />}
            </button>

            {taskMenuOpen && (
              <div className="flex flex-col">
                <button
                  type="button"
                  onClick={() => openWorkTab("integration", "数据集成")}
                  className={cn(
                    "flex h-9 w-full cursor-pointer items-center pl-10 pr-4 text-left transition-colors",
                    activeTab === "integration"
                      ? "bg-accent font-medium text-accent-fg"
                      : "text-accent-fg/70 hover:bg-surface/10 hover:text-accent-fg"
                  )}
                >
                  数据集成
                </button>
                <button
                  type="button"
                  onClick={() => openWorkTab("develop", "数据开发")}
                  className={cn(
                    "flex h-9 w-full cursor-pointer items-center pl-10 pr-4 text-left transition-colors",
                    activeTab === "develop"
                      ? "bg-accent font-medium text-accent-fg"
                      : "text-accent-fg/70 hover:bg-surface/10 hover:text-accent-fg"
                  )}
                >
                  数据开发
                </button>
              </div>
            )}
          </div>

          {[
            { label: "运维管理", icon: <Thunderbolt className="size-3.5" /> },
            { label: "项目基础管理", icon: <Sliders className="size-3.5" /> },
          ].map((m) => (
            <button
              key={m.label}
              type="button"
              onClick={() => toast.info(`展开模块：${m.label}`)}
              className="flex h-9 w-full cursor-pointer items-center justify-between px-4 text-left text-accent-fg/75 hover:bg-surface/10 hover:text-accent-fg"
            >
              <span className="flex items-center gap-2.5">
                {m.icon}
                <span>{m.label}</span>
              </span>
              <ChevronDown className="size-3.5 opacity-60" />
            </button>
          ))}
        </nav>
      </aside>

      {/* Right Main Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top White 6-Domain Module Header (qData Signature Topbar) */}
        <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border bg-surface px-3 md:px-4">
          <nav aria-label="中台顶层域" className="flex min-w-0 items-center gap-1 overflow-x-auto">
            {(
              [
                { id: "base", label: "基础管理", icon: <Sliders className="size-3.5" /> },
                { id: "modeling", label: "数据建模", icon: <Layers className="size-3.5" /> },
                { id: "develop", label: "数据研发", icon: <Code className="size-3.5" /> },
                { id: "governance", label: "数据治理", icon: <ShieldCheck className="size-3.5" /> },
                { id: "assets", label: "数据资产", icon: <Database className="size-3.5" /> },
                { id: "service", label: "数据服务", icon: <Globe className="size-3.5" /> },
              ] as const
            ).map((dom) => {
              const active = topDomain === dom.id;
              return (
                <button
                  key={dom.id}
                  type="button"
                  onClick={() => {
                    setTopDomain(dom.id);
                    if (dom.id !== "develop") {
                      toast.info(`切换域：${dom.label}（演示中保留研发任务台视图）`);
                    }
                  }}
                  className={cn(
                    "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-[5px] px-2.5 text-[12.5px] font-medium transition-colors",
                    active
                      ? "bg-accent text-accent-fg shadow-thumb"
                      : "text-fg-secondary hover:bg-surface-muted hover:text-fg"
                  )}
                >
                  {dom.icon}
                  <span>{dom.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Project Picker & Tools */}
          <div className="flex shrink-0 items-center gap-2.5 text-[12px]">
            <label className="hidden items-center gap-1.5 xl:flex">
              <span className="text-danger-fg">*</span>
              <span className="text-fg-secondary">所属项目</span>
              <select
                value={project}
                onChange={(e) => {
                  setProject(e.target.value);
                  toast.info(`已切换工作区项目：${e.target.value}`);
                }}
                className="h-7.5 rounded-[5px] border border-border-strong bg-surface px-2 text-[12px] text-fg focus:border-accent focus:outline-none"
              >
                <option value="基础数据组">基础数据组</option>
                <option value="智慧水利专题">智慧水利专题</option>
                <option value="政务主数据中心">政务主数据中心</option>
              </select>
            </label>

            <span className="hidden text-fg-muted sm:inline-flex items-center gap-2">
              <CircleQuestion className="size-4 cursor-pointer hover:text-fg" />
              <Bell className="size-4 cursor-pointer hover:text-fg" />
            </span>

            <div className="flex items-center gap-1.5">
              <Avatar name="吴同" size="xs" tone="accent" />
              <span className="hidden font-medium text-fg sm:inline">吴同</span>
            </div>
          </div>
        </header>

        {/* Multi-Tab TagsView Strip (qData Signature) */}
        <div className="flex h-9 shrink-0 items-center gap-1.5 border-b border-border bg-surface px-3 text-[12px]">
          <span className="rounded-[4px] border border-border bg-canvas px-2.5 py-0.5 text-fg-secondary">
            首页
          </span>
          {openTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <div
                key={tab.id}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-[4px] border px-2.5 py-0.5 transition-colors",
                  active
                    ? "border-accent bg-accent text-accent-fg"
                    : "border-border bg-surface text-fg-secondary hover:text-fg"
                )}
              >
                {active && <span className="size-1.5 rounded-full bg-surface" />}
                <button
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className="cursor-pointer"
                >
                  {tab.label}
                </button>
                <button
                  type="button"
                  aria-label={`关闭 ${tab.label}`}
                  onClick={() => closeWorkTab(tab.id)}
                  className={cn(
                    "cursor-pointer rounded p-0.5",
                    active ? "hover:bg-surface/20" : "hover:bg-surface-muted"
                  )}
                >
                  <Xmark className="size-2.5" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Workspace Content */}
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3.5">
          {/* Dismissible Amber Context Guide Banner (qData Signature) */}
          {showNotice && (
            <div className="w-qdata-notice flex flex-wrap items-center justify-between gap-3 rounded-[8px] px-4 py-2.5">
              <div className="flex min-w-0 items-start gap-2.5">
                <CircleExclamation className="mt-0.5 size-4 shrink-0 text-warning-fg" />
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-fg">
                    {activeTab === "integration"
                      ? "数据集成任务 — 多源数据同步与转换的统一通道"
                      : activeTab === "develop"
                        ? "数据开发任务 — 实时与离线数据处理的统一编排"
                        : "数据连接管理 — 统一纳管关系型数据库、湖仓与消息队列"}
                  </div>
                  <p className="mt-0.5 text-[11.5px] leading-[18px] text-fg-secondary">
                    {activeTab === "integration"
                      ? "通过图形化方式配置 ETL 流程，支持关系型数据库、Doris、Kafka、HDFS 等多源数据接入与写入，提供离线批处理与 Flink 实时流一体化调度。"
                      : activeTab === "develop"
                        ? "支持基于 Flink 实时流处理与 Spark SQL / Kingbase / Hive 离线批处理，提供 SQL 开发、调试与 DolphinScheduler 周期调度能力。"
                        : "支持连接池测试、国密 SSL 加密链路与读写权限分级管控，为数据集成与数据开发提供标准化数据源底座。"}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowNotice(false)}
                  className="cursor-pointer rounded-[5px] border border-border bg-surface px-2.5 py-1 text-[11.5px] text-fg-secondary hover:text-fg"
                >
                  不再展示
                </button>
                <button
                  type="button"
                  onClick={() => setShowNotice(false)}
                  className="cursor-pointer rounded-[5px] bg-warning px-2.5 py-1 text-[11.5px] font-medium text-accent-fg hover:opacity-90"
                >
                  关闭
                </button>
              </div>
            </div>
          )}

          {activeTab === "connections" ? (
            /* ==================== DATA CONNECTIONS TAB ==================== */
            <div className="w-paper flex flex-col gap-3 rounded-[10px] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[14.5px] font-semibold text-fg">已纳管数据源连接</h2>
                  <p className="text-[12px] text-fg-muted">项目：{project} · 支持连通性即时测试</p>
                </div>
                <Button variant="primary" size="xs" onPress={() => toast.info("打开新建数据源连接向导")}>
                  <Plus className="size-3.5" />
                  <span>新增数据连接</span>
                </Button>
              </div>
              <div className="overflow-x-auto rounded-[8px] border border-separator">
                <table className="w-full min-w-[680px] border-collapse text-left text-[12.5px]">
                  <thead>
                    <tr className="border-b border-separator bg-surface-muted text-fg-secondary">
                      <th className="px-4 py-2.5 font-medium">连接名称</th>
                      <th className="px-3 py-2.5 font-medium">数据源类型</th>
                      <th className="px-3 py-2.5 font-medium">主机与端口</th>
                      <th className="px-3 py-2.5 font-medium">默认库 / Topic</th>
                      <th className="px-3 py-2.5 font-medium">连通状态</th>
                      <th className="px-4 py-2.5 text-right font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-separator bg-surface">
                    {CONNECTIONS.map((c) => (
                      <tr key={c.id} className="hover:bg-canvas/70">
                        <td className="px-4 py-2.5 font-medium text-fg">{c.name}</td>
                        <td className="px-3 py-2.5"><Chip tone="accent" size="xs">{c.type}</Chip></td>
                        <td className="px-3 py-2.5 font-mono text-[12px] text-fg-secondary">{c.host}</td>
                        <td className="px-3 py-2.5 font-mono text-[12px] text-fg-secondary">{c.db}</td>
                        <td className="px-3 py-2.5">
                          <Chip tone="success" size="xs">{c.status} · {c.latency}</Chip>
                        </td>
                        <td className="px-4 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => toast.success(`测试连接成功：${c.name}（响应 ${c.latency}）`)}
                            className="cursor-pointer text-[12px] font-medium text-accent hover:underline"
                          >
                            测试连通性
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* ==================== MASTER-DETAIL: CATEGORY TREE + TASK TABLE ==================== */
            <div className="flex min-h-0 flex-1 flex-col gap-3 lg:flex-row">
              {/* Left Category Tree Card */}
              {!treeCollapsed && (
                <div className="w-paper flex w-full shrink-0 flex-col gap-2.5 rounded-[10px] p-3 lg:w-[196px]">
                  <div className="relative">
                    <Magnifier className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-fg-muted" />
                    <input
                      type="search"
                      value={treeSearch}
                      onChange={(e) => setTreeSearch(e.target.value)}
                      placeholder={activeTab === "integration" ? "请输入数据集成类目名称" : "请输入数据开发类目名称"}
                      className="h-8 w-full rounded-[6px] border border-border-strong bg-canvas pr-2 pl-8 text-[12px] text-fg placeholder:text-fg-muted focus:border-accent focus:bg-surface focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-0.5 text-[12.5px]">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(null)}
                      className={cn(
                        "flex h-8 w-full cursor-pointer items-center gap-2 rounded-[6px] px-2 text-left font-medium transition-colors",
                        selectedCategory === null
                          ? "bg-accent-soft text-accent-soft-fg"
                          : "text-fg hover:bg-surface-muted"
                      )}
                    >
                      <ChevronDown className="size-3.5 text-fg-muted" />
                      <Folder className="size-3.5 text-accent" />
                      <span>{activeTab === "integration" ? "数据集成类目" : "数据开发类目"}</span>
                    </button>

                    <div className="flex flex-col gap-0.5 pl-4">
                      {visibleCategories.map((cat) => {
                        const active = selectedCategory === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setSelectedCategory(active ? null : cat)}
                            className={cn(
                              "flex h-8 w-full cursor-pointer items-center gap-2 rounded-[6px] px-2 text-left transition-colors",
                              active
                                ? "bg-accent-soft font-medium text-accent-soft-fg"
                                : "text-fg-secondary hover:bg-surface-muted hover:text-fg"
                            )}
                          >
                            <ChevronRight className="size-3 text-fg-muted" />
                            <Folder className="size-3.5 text-accent/80" />
                            <span className="truncate">{cat}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Right Filter + High-Density Task Table */}
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                {/* Query Bar Card */}
                <div className="w-paper flex flex-wrap items-center gap-2.5 rounded-[10px] px-3.5 py-2.5 text-[12px]">
                  <button
                    type="button"
                    aria-label={treeCollapsed ? "展开类目树" : "收起类目树"}
                    onClick={() => setTreeCollapsed((v) => !v)}
                    className="hidden h-7.5 w-7 cursor-pointer items-center justify-center rounded-[5px] border border-border bg-canvas text-fg-muted hover:text-fg lg:inline-flex"
                  >
                    {treeCollapsed ? <ChevronRight className="size-3.5" /> : <ChevronLeft className="size-3.5" />}
                  </button>

                  <label className="flex items-center gap-1.5">
                    <span className="text-fg-secondary">任务名称</span>
                    <input
                      type="text"
                      value={taskNameQuery}
                      onChange={(e) => setTaskNameQuery(e.target.value)}
                      placeholder="请输入任务名称"
                      className="h-7.5 w-36 rounded-[5px] border border-border-strong bg-surface px-2.5 text-[12px] text-fg placeholder:text-fg-muted focus:border-accent focus:outline-none"
                    />
                  </label>

                  <label className="flex items-center gap-1.5">
                    <span className="text-fg-secondary">执行状态</span>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="h-7.5 rounded-[5px] border border-border-strong bg-surface px-2 text-[12px] text-fg focus:border-accent focus:outline-none"
                    >
                      {["全部", "成功", "正在执行", "失败", "未执行"].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </label>

                  <label className="flex items-center gap-1.5">
                    <span className="text-fg-secondary">责任人</span>
                    <select
                      value={ownerFilter}
                      onChange={(e) => setOwnerFilter(e.target.value)}
                      className="h-7.5 rounded-[5px] border border-border-strong bg-surface px-2 text-[12px] text-fg focus:border-accent focus:outline-none"
                    >
                      {["全部", "吴同", "超级管理员"].map((o) => (
                        <option key={o} value={o}>{o}</option>
                      ))}
                    </select>
                  </label>

                  <Button variant="secondary" size="xs" onPress={() => toast.info(`查询到 ${visibleTasks.length} 条任务`)}>
                    <Magnifier className="size-3.5 text-accent" />
                    <span>查询</span>
                  </Button>
                  <Button variant="ghost" size="xs" onPress={resetFilters}>
                    <ArrowsRotateLeft className="size-3.5" />
                    <span>重置</span>
                  </Button>
                </div>

                {/* Action Bar + Multi-Line Task Table Card */}
                <div className="w-paper flex flex-col gap-3 rounded-[10px] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {activeTab === "integration" ? (
                        <>
                          <Button variant="secondary" size="xs" onPress={() => setCreateEngine("DataX")}>
                            <Plus className="size-3.5 text-accent" />
                            <span>新增 DATAX 任务</span>
                          </Button>
                          <Button variant="secondary" size="xs" onPress={() => setCreateEngine("Spark")}>
                            <Plus className="size-3.5 text-accent" />
                            <span>新增 SPARK 任务</span>
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button variant="secondary" size="xs" onPress={() => setCreateEngine("Flink")}>
                            <Plus className="size-3.5 text-accent" />
                            <span>新增 Flink SQL 任务</span>
                          </Button>
                          <Button variant="secondary" size="xs" onPress={() => setCreateEngine("Kingbase")}>
                            <Plus className="size-3.5 text-accent" />
                            <span>新增存储过程任务</span>
                          </Button>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 text-fg-muted">
                      <span className="text-[11.5px]">调度引擎：DolphinScheduler + Quartz</span>
                    </div>
                  </div>

                  {/* Dense Multi-Line Engineering Table (qData Signature) */}
                  <div className="overflow-x-auto rounded-[8px] border border-separator">
                    <table className="w-full min-w-[940px] border-collapse text-left text-[12px]">
                      <thead>
                        <tr className="border-b border-separator bg-surface-muted whitespace-nowrap text-fg-secondary">
                          <th className="w-14 px-3 py-2.5 font-medium">编号</th>
                          <th className="min-w-[230px] px-3 py-2.5 font-medium">任务信息</th>
                          <th className="w-36 px-3 py-2.5 font-medium">运行控制</th>
                          <th className="min-w-[180px] px-3 py-2.5 font-medium">
                            {activeTab === "integration" ? "调度信息" : "调度周期"}
                          </th>
                          <th className="w-32 px-3 py-2.5 font-medium">最近执行</th>
                          <th className="w-28 px-3 py-2.5 font-medium">责任人</th>
                          <th className="w-36 px-3 py-2.5 text-right font-medium">操作</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-separator bg-surface">
                        {visibleTasks.map((row) => (
                          <tr key={row.id} className="align-top transition-colors hover:bg-canvas/70">
                            <td className="w-num whitespace-nowrap px-3 py-3 font-mono text-fg-secondary">{row.id}</td>

                            {/* Task Info */}
                            <td className="px-3 py-3">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <EngineBadge engine={row.engine} />
                                <span className="font-semibold whitespace-nowrap text-fg">{row.name}</span>
                                <Chip tone="accent" size="xs" className="shrink-0 whitespace-nowrap">{row.category}</Chip>
                              </div>
                              <p className="mt-1 line-clamp-1 max-w-[260px] text-[11.5px] text-fg-muted">
                                {row.desc}
                              </p>
                            </td>

                            {/* Dual Run Control Switches (qData Signature) */}
                            <td className="whitespace-nowrap px-3 py-3">
                              <div className="flex flex-col gap-1.5">
                                <div className="flex items-center gap-2">
                                  <span className="text-[11.5px] whitespace-nowrap text-fg-secondary">任务状态：</span>
                                  <Switch
                                    aria-label={`切换 ${row.name} 任务状态`}
                                    checked={row.taskEnabled}
                                    onChange={() => toggleTaskField(row.id, "taskEnabled")}
                                  />
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-[11.5px] whitespace-nowrap text-fg-secondary">调度状态：</span>
                                  <Switch
                                    aria-label={`切换 ${row.name} 调度状态`}
                                    checked={row.scheduleEnabled}
                                    onChange={() => toggleTaskField(row.id, "scheduleEnabled")}
                                  />
                                </div>
                              </div>
                            </td>

                            {/* Schedule Info */}
                            <td className="px-3 py-3 text-[11.5px] text-fg-secondary">
                              <div className="flex items-center gap-1 text-fg">
                                <Clock className="size-3 shrink-0 text-fg-muted" />
                                <span className="truncate">{row.cronText}</span>
                              </div>
                              <div className="mt-0.5 whitespace-nowrap">执行策略：{row.strategy}</div>
                              <div className="mt-0.5 whitespace-nowrap text-fg-muted">调度器：{row.scheduler}</div>
                            </td>

                            {/* Last Run */}
                            <td className="whitespace-nowrap px-3 py-3">
                              <Chip
                                size="xs"
                                className="whitespace-nowrap"
                                tone={
                                  row.lastStatus === "成功"
                                    ? "success"
                                    : row.lastStatus === "正在执行"
                                      ? "accent"
                                      : row.lastStatus === "失败"
                                        ? "danger"
                                        : "neutral"
                                }
                              >
                                {row.lastStatus}
                              </Chip>
                              <div className="w-num mt-1 font-mono text-[11px] whitespace-nowrap text-fg-muted">
                                {row.lastTime}
                              </div>
                            </td>

                            {/* Owner */}
                            <td className="whitespace-nowrap px-3 py-3">
                              <div className="font-medium text-fg">{row.owner}</div>
                              <div className="w-num mt-0.5 font-mono text-[11px] text-fg-muted">
                                {row.phone}
                              </div>
                            </td>

                            {/* Inline Actions */}
                            <td className="whitespace-nowrap px-3 py-3 text-right">
                              <div className="inline-flex items-center gap-2.5 text-[12px] font-medium whitespace-nowrap text-accent">
                                <button
                                  type="button"
                                  onClick={() => setConfigTask(row)}
                                  className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap hover:underline"
                                >
                                  <PencilToSquare className="size-3.5 shrink-0" />
                                  <span>配置任务</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfigTask(row)}
                                  className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap hover:underline"
                                >
                                  <Eye className="size-3.5 shrink-0" />
                                  <span>详情</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}

                        {visibleTasks.length === 0 && (
                          <tr>
                            <td colSpan={7} className="py-10 text-center text-[13px] text-fg-muted">
                              当前类目与筛选条件下暂无任务
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[12px] text-fg-muted">
                    <span className="w-num">共 {visibleTasks.length} 条</span>
                    <Pagination page={page} totalPages={3} onChange={setPage} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Interactive ETL Pipeline / SQL Config Drawer */}
      <Drawer
        open={configTask !== null}
        onClose={() => setConfigTask(null)}
        title={configTask ? `任务配置 · ${configTask.name}` : ""}
        description={configTask ? `${configTask.engine} · ${configTask.category} · ${configTask.scheduler}` : ""}
      >
        {configTask && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <EngineBadge engine={configTask.engine} />
              <Chip tone="accent" size="xs">{configTask.engine}</Chip>
              <Chip tone={configTask.taskEnabled ? "success" : "neutral"} size="xs">
                {configTask.taskEnabled ? "任务已上线" : "任务已下线"}
              </Chip>
              <Chip tone={configTask.scheduleEnabled ? "accent" : "neutral"} size="xs">
                {configTask.scheduleEnabled ? "周期调度开启" : "调度已暂停"}
              </Chip>
            </div>

            {configTask.kind === "integration" ? (
              <div className="flex flex-col gap-2 rounded-[10px] border border-separator bg-canvas p-3.5">
                <div className="text-[12px] font-semibold text-fg">可视化 ETL 同步链路</div>
                <div className="flex flex-wrap items-center gap-2 pt-1 text-[12px]">
                  <span className="inline-flex items-center gap-1.5 rounded-[7px] bg-surface px-2.5 py-1.5 shadow-field">
                    <Server className="size-3.5 text-accent" /> 源端抽取
                  </span>
                  <ArrowRight className="size-3.5 text-fg-muted" />
                  <span className="inline-flex items-center gap-1.5 rounded-[7px] bg-accent-soft px-2.5 py-1.5 text-accent-soft-fg">
                    <Sparkles className="size-3.5" /> 清洗与脱敏
                  </span>
                  <ArrowRight className="size-3.5 text-fg-muted" />
                  <span className="inline-flex items-center gap-1.5 rounded-[7px] bg-surface px-2.5 py-1.5 shadow-field">
                    <Database className="size-3.5 text-success-fg" /> 入湖入仓
                  </span>
                </div>
                <pre className="mt-2 overflow-x-auto rounded-[8px] border border-separator bg-surface p-3 font-mono text-[11.5px] leading-[18px] whitespace-pre-wrap text-fg-secondary">
                  {configTask.sqlOrPipeline}
                </pre>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="text-[12px] font-semibold text-fg">开发脚本 / SQL 定义</div>
                <pre className="overflow-x-auto rounded-[10px] border border-separator bg-canvas p-3.5 font-mono text-[11.5px] leading-[19px] whitespace-pre-wrap text-fg">
                  {configTask.sqlOrPipeline}
                </pre>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5 rounded-[10px] border border-separator bg-canvas p-3 text-[12px]">
              <div>
                <div className="text-fg-muted">调度周期</div>
                <div className="mt-0.5 font-medium text-fg">{configTask.cronText}</div>
              </div>
              <div>
                <div className="text-fg-muted">责任人</div>
                <div className="mt-0.5 font-medium text-fg">{configTask.owner}</div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-separator pt-3">
              <Button variant="secondary" size="sm" onPress={() => setConfigTask(null)}>
                关闭
              </Button>
              <Button
                variant="primary"
                size="sm"
                onPress={() => {
                  setTasks((prev) =>
                    prev.map((t) =>
                      t.id === configTask.id
                        ? { ...t, lastStatus: "正在执行", lastTime: "刚刚触发" }
                        : t
                    )
                  );
                  toast.success(`已立即触发执行：${configTask.name}`);
                  setConfigTask(null);
                }}
              >
                <Play className="size-3.5" />
                <span>立即试运行</span>
              </Button>
            </div>
          </div>
        )}
      </Drawer>

      {/* New Task Dialog */}
      <Dialog
        open={createEngine !== null}
        onClose={() => setCreateEngine(null)}
        title={`新增 ${createEngine ?? ""} 任务`}
        size="sm"
      >
        <div className="flex flex-col gap-3">
          <Input
            label="任务名称"
            placeholder="例如：datax_basin_rainfall_sync"
            value={newTaskName}
            onChange={(e) => setNewTaskName(e.target.value)}
          />
          <label className="flex flex-col gap-1 text-[12px] text-fg-secondary">
            <span>所属业务类目</span>
            <select
              value={newTaskCat}
              onChange={(e) => setNewTaskCat(e.target.value)}
              className="h-9 rounded-[8px] border border-border-strong bg-surface px-2.5 text-[13px] text-fg focus:border-accent focus:outline-none"
            >
              {CATEGORY_TREE.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          <div className="mt-2 flex justify-end gap-2">
            <Button variant="secondary" size="sm" onPress={() => setCreateEngine(null)}>取消</Button>
            <Button variant="primary" size="sm" onPress={handleCreateTask}>确认创建</Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
