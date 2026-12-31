import { useMemo, useState } from "react";
import {
  ArrowsRotateRight,
  ChartColumn,
  Cloud,
  Cpu,
  Database,
  Magnifier,
  Play,
  Plus,
  Server,
  ShieldCheck,
} from "@gravity-ui/icons";
import {
  AlertDialog,
  Button,
  Chip,
  CodeBlock,
  CommandDialog,
  CopyButton,
  DataTable,
  Descriptions,
  DiffViewer,
  Drawer,
  FacetedFilter,
  FormField,
  Input,
  ListFilterBar,
  MetricStrip,
  Pagination,
  ProgressBar,
  SearchField,
  Segment,
  Select,
  SplitButton,
  StatusDot,
  Switch,
  Timeline,
  TreeView,
  toast,
  type CommandItem,
  type DataTableColumn,
  type DiffLine,
  type TreeNodeData,
} from "@washi/web/core";
import { BarList, ComboChartCard, Tracker } from "@washi/web/charts";
import { ConsoleShell } from "./TemplateShell";

/* ==========================================================================
 * 1. dataops-studio · 数枢 DataOps · 数据研发与治理中台
 * ========================================================================== */

interface DataTask {
  id: string;
  code: string;
  name: string;
  domain: string;
  engine: "Flink CDC" | "Spark SQL" | "SeaTunnel";
  schedule: string;
  owner: string;
  rowsToday: number;
  lastRun: string;
  status: "success" | "running" | "failed" | "paused";
  taskEnabled: boolean;
  scheduleEnabled: boolean;
  ddl: string;
}

const DATA_DOMAINS: TreeNodeData[] = [
  {
    id: "all",
    label: "全部业务域",
    badge: 8,
    locked: true,
    children: [
      { id: "hydrology", label: "水雨情与物联采集", badge: 3 },
      { id: "dw-std", label: "数仓标准层建模", badge: 2 },
      { id: "quality", label: "质量稽核与脱敏", badge: 2 },
      { id: "catalog", label: "目录共享与归集", badge: 1 },
    ],
  },
];

const INITIAL_TASKS: DataTask[] = [
  {
    id: "t-101",
    code: "SYNC_HYDRO_RT",
    name: "水文站实时水位流式入湖",
    domain: "hydrology",
    engine: "Flink CDC",
    schedule: "实时常驻 · Checkpoint 30s",
    owner: "陈知远",
    rowsToday: 1842900,
    lastRun: "08:48:12",
    status: "running",
    taskEnabled: true,
    scheduleEnabled: true,
    ddl: `CREATE TABLE dwd_hydro_waterlevel_rt (
  station_code   VARCHAR(32) NOT NULL COMMENT '测站编码',
  water_level_m  DECIMAL(8,3) NOT NULL COMMENT '实时水位(m)',
  flow_rate_cms  DECIMAL(10,2) COMMENT '断面流量',
  collected_at   TIMESTAMP(3) NOT NULL,
  WATERMARK FOR collected_at AS collected_at - INTERVAL '5' SECOND
) WITH (
  'connector' = 'paimon',
  'bucket' = '16',
  'changelog-producer' = 'lookup'
);`,
  },
  {
    id: "t-102",
    code: "SYNC_RAIN_15M",
    name: "流域雨量计 15 分钟增量同步",
    domain: "hydrology",
    engine: "SeaTunnel",
    schedule: "每 15 分钟 · 并行度 4",
    owner: "陈知远",
    rowsToday: 426100,
    lastRun: "08:45:03",
    status: "success",
    taskEnabled: true,
    scheduleEnabled: true,
    ddl: `env {
  parallelism = 4
  job.mode = "BATCH"
}
source {
  Jdbc {
    url = "jdbc:postgresql://pg-hydro.internal:5432/iot"
    query = "SELECT id, gauge_id, rain_mm, ts FROM raw_rain WHERE ts >= '\${biz_start}'"
  }
}
sink {
  Doris { table = "ods_rain_15m_inc", sink.enable-2pc = true }
}`,
  },
  {
    id: "t-103",
    code: "SYNC_GATE_SCADA",
    name: "闸门工控 SCADA 状态上报",
    domain: "hydrology",
    engine: "Flink CDC",
    schedule: "实时常驻 · 端到端精确一次",
    owner: "林书瑶",
    rowsToday: 95140,
    lastRun: "08:47:50",
    status: "success",
    taskEnabled: true,
    scheduleEnabled: true,
    ddl: `SELECT gate_id, opening_pct, motor_current_a, event_time
FROM ods_scada_gate_kafka
WHERE quality_flag = 0;`,
  },
  {
    id: "t-104",
    code: "DWD_WATER_DAILY",
    name: "全流域日度水资源聚合宽表",
    domain: "dw-std",
    engine: "Spark SQL",
    schedule: "每日 01:30 · 重试 3 次",
    owner: "许明哲",
    rowsToday: 128400,
    lastRun: "01:34:19",
    status: "success",
    taskEnabled: true,
    scheduleEnabled: true,
    ddl: `INSERT OVERWRITE TABLE dws_basin_water_daily PARTITION (dt = '\${biz_date}')
SELECT basin_id,
       AVG(water_level_m) AS avg_level_m,
       MAX(water_level_m) AS peak_level_m,
       SUM(inflow_m3)     AS total_inflow_m3
FROM dwd_hydro_waterlevel_rt
WHERE dt = '\${biz_date}'
GROUP BY basin_id;`,
  },
  {
    id: "t-105",
    code: "ADS_SUPPLY_KPI",
    name: "城市供水保障率指标集市",
    domain: "dw-std",
    engine: "Spark SQL",
    schedule: "每日 02:15 · 依赖 DWD_WATER_DAILY",
    owner: "许明哲",
    rowsToday: 3820,
    lastRun: "02:18:44",
    status: "failed",
    taskEnabled: true,
    scheduleEnabled: false,
    ddl: `SELECT city_code,
       ROUND(supplied_m3 / NULLIF(planned_m3, 0) * 100, 2) AS guarantee_rate_pct
FROM dws_urban_water_supply
WHERE dt = '\${biz_date}';`,
  },
  {
    id: "t-106",
    code: "DQ_CITIZEN_MASK",
    name: "敏感实名字段国密 SM4 脱敏",
    domain: "quality",
    engine: "Spark SQL",
    schedule: "每日 03:00 · 强阻断稽核",
    owner: "苏静怡",
    rowsToday: 612300,
    lastRun: "03:09:11",
    status: "success",
    taskEnabled: true,
    scheduleEnabled: true,
    ddl: `SELECT record_id,
       sm4_encrypt(id_card_no, '\${kms_key_id}') AS id_card_cipher,
       mask_mobile(phone_no) AS phone_masked
FROM ods_service_applicant;`,
  },
  {
    id: "t-107",
    code: "DQ_NULL_AUDIT",
    name: "核心主数据空值与主键唯一性稽核",
    domain: "quality",
    engine: "Spark SQL",
    schedule: "每 2 小时 · 异常自动告警",
    owner: "苏静怡",
    rowsToday: 240500,
    lastRun: "08:02:14",
    status: "success",
    taskEnabled: true,
    scheduleEnabled: true,
    ddl: `SELECT 'dwd_hydro_waterlevel_rt' AS tbl,
       COUNT(*) FILTER (WHERE station_code IS NULL) AS null_pk_cnt
FROM dwd_hydro_waterlevel_rt;`,
  },
  {
    id: "t-108",
    code: "CAT_OPEN_EXPORT",
    name: "政务开放目录标准表增量推送",
    domain: "catalog",
    engine: "SeaTunnel",
    schedule: "每周一 04:00 · 手动复核",
    owner: "林书瑶",
    rowsToday: 0,
    lastRun: "周一 04:05",
    status: "paused",
    taskEnabled: false,
    scheduleEnabled: false,
    ddl: `SELECT catalog_id, resource_name, update_cycle, department_code
FROM ads_gov_data_catalog
WHERE publish_status = 'APPROVED';`,
  },
];

const SCHEMA_DIFF_LINES: DiffLine[] = [
  { type: "context", oldLine: 1, newLine: 1, content: "station_code    VARCHAR(32)   NOT NULL" },
  { type: "removed", oldLine: 2, content: "water_level_m   DECIMAL(6,2)  NOT NULL" },
  { type: "added", newLine: 2, content: "water_level_m   DECIMAL(8,3)  NOT NULL COMMENT '毫米级精度升级'" },
  { type: "context", oldLine: 3, newLine: 3, content: "flow_rate_cms   DECIMAL(10,2)" },
  { type: "added", newLine: 4, content: "quality_flag    TINYINT       DEFAULT 0 COMMENT '0正常 1异常剔除'" },
  { type: "context", oldLine: 4, newLine: 5, content: "collected_at    TIMESTAMP(3)  NOT NULL" },
];

const TASK_STATUS_META: Record<
  DataTask["status"],
  { label: string; tone: "success" | "accent" | "danger" | "neutral" }
> = {
  success: { label: "成功", tone: "success" },
  running: { label: "运行中", tone: "accent" },
  failed: { label: "失败", tone: "danger" },
  paused: { label: "已暂停", tone: "neutral" },
};

export function DataOpsStudioView({ isThumb = false }: { isThumb?: boolean }) {
  const [topModule, setTopModule] = useState("dev");
  const [sideNav, setSideNav] = useState("sync");
  const [showNotice, setShowNotice] = useState(true);
  const [project, setProject] = useState("basin-core");
  const [tasks, setTasks] = useState<DataTask[]>(INITIAL_TASKS);
  const [domainId, setDomainId] = useState("all");
  const [query, setQuery] = useState("");
  const [engineFilter, setEngineFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [ownerFilter, setOwnerFilter] = useState("all");
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);
  const [inspectedId, setInspectedId] = useState<string | null>(null);
  const [inspectorTab, setInspectorTab] = useState<"config" | "ddl" | "diff" | "logs">("config");
  const [createOpen, setCreateOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  // New task draft form
  const [draftName, setDraftName] = useState("");
  const [draftCode, setDraftCode] = useState("");
  const [draftEngine, setDraftEngine] = useState<DataTask["engine"]>("SeaTunnel");
  const [draftDomain, setDraftDomain] = useState("hydrology");
  const [draftError, setDraftError] = useState("");

  const [runHistory, setRunHistory] = useState<
    Array<{ id: string; title: string; time: string; description: string; tone: "success" | "accent" | "danger" }>
  >([
    {
      id: "l1",
      title: "Checkpoint 4182 完成",
      time: "08:48:12",
      description: "写入 Paimon 分区 dt=2026-12-30，端到端延迟 420ms",
      tone: "success",
    },
    {
      id: "l2",
      title: "字段血缘自动同步至元数据中心",
      time: "08:15:00",
      description: "校验上游 4 张源表结构无漂移，下游 6 个集市指标受影响",
      tone: "accent",
    },
    {
      id: "l3",
      title: "上次异常重试恢复",
      time: "昨日 23:12",
      description: "源库连接瞬断，自动重试 1 次后恢复，无数据丢失",
      tone: "danger",
    },
  ]);

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter((t) => {
      if (sideNav === "sql" && t.engine !== "Spark SQL") return false;
      if (sideNav === "quality" && t.domain !== "quality") return false;
      if (sideNav === "ops" && t.status !== "failed" && t.status !== "running") return false;
      if (domainId !== "all" && t.domain !== domainId) return false;
      if (engineFilter !== "all" && t.engine !== engineFilter) return false;
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (ownerFilter !== "all" && t.owner !== ownerFilter) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q) ||
        t.owner.toLowerCase().includes(q)
      );
    });
  }, [tasks, sideNav, domainId, engineFilter, statusFilter, ownerFilter, query]);

  const handleBulkToggle = (enable: boolean) => {
    setTasks((prev) =>
      prev.map((t) =>
        selectedTaskIds.includes(t.id)
          ? { ...t, taskEnabled: enable, status: enable ? "running" : "paused" }
          : t
      )
    );
    toast.success(`已批量${enable ? "启用" : "暂停"} ${selectedTaskIds.length} 个数据作业`);
    setSelectedTaskIds([]);
  };

  const inspectedTask = useMemo(
    () => tasks.find((t) => t.id === inspectedId) ?? null,
    [tasks, inspectedId]
  );

  const toggleFlag = (id: string, key: "taskEnabled" | "scheduleEnabled", next: boolean) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              [key]: next,
              status: key === "taskEnabled" ? (next ? "running" : "paused") : t.status,
            }
          : t
      )
    );
    toast.success(
      `${key === "taskEnabled" ? "作业状态" : "调度开关"}已${next ? "开启" : "关闭"}`
    );
  };

  const triggerManualRun = (task: DataTask) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === task.id
          ? { ...t, status: "success", lastRun: "刚刚", rowsToday: t.rowsToday + 12480 }
          : t
      )
    );
    setRunHistory((prev) => [
      {
        id: `run-${Date.now()}`,
        title: `手动触发 ${task.code} 执行成功`,
        time: "刚刚",
        description: "增量处理 12,480 行，耗时 2.4s，稽核通过率 100%",
        tone: "success",
      },
      ...prev,
    ]);
    toast.success(`已触发 ${task.code} 立即执行`);
  };

  const handleCreateTask = () => {
    if (!draftName.trim() || !draftCode.trim()) {
      setDraftError("请填写作业名称与唯一编码");
      return;
    }
    const created: DataTask = {
      id: `t-${Date.now()}`,
      code: draftCode.trim().toUpperCase(),
      name: draftName.trim(),
      domain: draftDomain,
      engine: draftEngine,
      schedule: "每小时 05 分 · 并行度 2",
      owner: "周予安",
      rowsToday: 0,
      lastRun: "未执行",
      status: "paused",
      taskEnabled: true,
      scheduleEnabled: false,
      ddl: `-- Auto-generated template for ${draftCode.trim().toUpperCase()}\nSELECT * FROM ods_source_table WHERE dt = '\${biz_date}';`,
    };
    setTasks((prev) => [created, ...prev]);
    setDraftName("");
    setDraftCode("");
    setDraftError("");
    setCreateOpen(false);
    setInspectedId(created.id);
    toast.success(`已创建作业 ${created.code}`);
  };

  const commandItems: CommandItem[] = useMemo(
    () =>
      tasks.map((t) => ({
        id: t.id,
        group: t.engine,
        label: `${t.code} · ${t.name}`,
        hint: t.owner,
        onSelect: () => {
          setInspectedId(t.id);
          setInspectorTab("config");
        },
      })),
    [tasks]
  );

  const columns: DataTableColumn<DataTask>[] = [
    {
      key: "name",
      header: "作业名称与编码",
      sortValue: (r) => r.name,
      render: (r) => (
        <button
          type="button"
          onClick={() => {
            setInspectedId(r.id);
            setInspectorTab("config");
          }}
          className="flex min-w-0 cursor-pointer flex-col text-left hover:text-accent"
        >
          <span className="truncate font-medium text-fg">{r.name}</span>
          <span className="font-mono text-[11px] text-fg-muted">{r.code} · {r.owner}</span>
        </button>
      ),
    },
    {
      key: "engine",
      header: "计算引擎",
      render: (r) => (
        <span className="font-mono text-[12px] text-fg-secondary">{r.engine}</span>
      ),
    },
    {
      key: "control",
      header: "运行 / 调度",
      render: (r) => (
        <div
          className="flex items-center gap-3 whitespace-nowrap"
          onClick={(e) => e.stopPropagation()}
        >
          <Switch
            size="sm"
            checked={r.taskEnabled}
            onChange={(v) => toggleFlag(r.id, "taskEnabled", v)}
            label="作业"
          />
          <Switch
            size="sm"
            checked={r.scheduleEnabled}
            onChange={(v) => toggleFlag(r.id, "scheduleEnabled", v)}
            label="调度"
          />
        </div>
      ),
    },
    {
      key: "rows",
      header: "今日吞吐行",
      align: "right",
      sortValue: (r) => r.rowsToday,
      render: (r) => <span className="w-num text-fg-secondary">{r.rowsToday.toLocaleString()}</span>,
    },
    {
      key: "status",
      header: "最近状态",
      render: (r) => (
        <div className="flex items-center gap-2">
          <StatusDot
            tone={TASK_STATUS_META[r.status].tone}
            label={TASK_STATUS_META[r.status].label}
            live={r.status === "running"}
          />
          <span className="w-num text-[11.5px] text-fg-muted">{r.lastRun}</span>
        </div>
      ),
    },
    {
      key: "actions",
      header: "操作",
      align: "right",
      render: (r) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="ghost"
            size="xs"
            onPress={() => {
              setInspectedId(r.id);
              setInspectorTab("ddl");
            }}
          >
            DDL
          </Button>
          <Button variant="secondary" size="xs" onPress={() => triggerManualRun(r)}>
            执行
          </Button>
        </div>
      ),
    },
  ];

  const totalRowsToday = tasks.reduce((acc, t) => acc + t.rowsToday, 0);
  const failedCount = tasks.filter((t) => t.status === "failed").length;
  const activeCount = tasks.filter((t) => t.taskEnabled).length;

  return (
    <ConsoleShell
      variant="board"
      brand={
        <span className="flex items-center gap-2 whitespace-nowrap">
          <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[var(--w-radius-sm)] bg-accent text-accent-fg">
            <Database className="size-3.5" />
          </span>
          <span className="text-[13.5px]">数枢 DataOps</span>
        </span>
      }
      brandBadge="v3.2"
      topTabs={[
        { id: "base", label: "基础管理" },
        { id: "model", label: "数据建模" },
        { id: "dev", label: "数据研发" },
        { id: "gov", label: "数据治理" },
        { id: "asset", label: "数据资产" },
      ]}
      activeTopTab={topModule}
      onTopTabChange={(id) => {
        setTopModule(id);
        toast.info(`已切换业务域视图`);
      }}
      sidebarWidth="w-[208px]"
      sidebarItems={[
        { id: "sync", label: "数据集成", icon: <ArrowsRotateRight />, badge: tasks.length, group: "任务管理" },
        { id: "sql", label: "数据开发", icon: <Database />, group: "任务管理" },
        { id: "quality", label: "质量稽核", icon: <ShieldCheck />, badge: 28, group: "治理中心" },
        { id: "ops", label: "调度运维", icon: <Server />, badge: failedCount || undefined, group: "治理中心" },
      ]}
      activeNav={sideNav}
      onNavChange={setSideNav}
      sidebarFooter={
        <div className="flex items-center justify-between">
          <span className="font-medium text-fg">Flink 1.19</span>
          <span className="inline-flex items-center gap-1 font-medium text-success-fg">
            <span className="size-1.5 rounded-full bg-success" />
            正常
          </span>
        </div>
      }
      headerLeft={
        <div className="w-40">
          <Select
            size="sm"
            value={project}
            onChange={setProject}
            options={[
              { value: "basin-core", label: "数仓核心域 · 生产" },
              { value: "gov-share", label: "政务共享域 · 生产" },
              { value: "risk-lab", label: "风控沙箱 · 预发" },
            ]}
          />
        </div>
      }
      headerRight={
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="xs" onPress={() => setCmdOpen(true)}>
            <Magnifier className="size-3.5" />
            <span>速搜作业</span>
            <kbd className="rounded-[4px] border border-border bg-surface-muted px-1 font-mono text-[10px] text-fg-secondary">⌘K</kbd>
          </Button>
          <Button variant="primary" size="xs" onPress={() => setCreateOpen(true)}>
            <Plus className="size-3.5" />
            <span>新建作业</span>
          </Button>
        </div>
      }
      notificationCount={failedCount}
      statusLeft={
        <>
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-success" />
            Flink 1.19 · Doris 2.1 在线
          </span>
          <span className="w-num">当前域：{filteredTasks.length} 个作业</span>
        </>
      }
      statusRight={<span className="w-num">调度队列积压 0 · 时区 Asia/Shanghai</span>}
    >
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Business Domain Tree */}
        {!isThumb && (
          <aside className="hidden w-[184px] shrink-0 flex-col border-r border-border bg-surface p-3 xl:flex">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-[12px] font-semibold text-fg">数据开发类目</span>
              <span className="w-inner-tile w-num rounded-full px-2 py-0.5 text-[11px] font-medium text-fg-secondary">{tasks.length}</span>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <TreeView
                nodes={DATA_DOMAINS}
                selectedId={domainId}
                defaultExpandedIds={["all"]}
                onSelect={(id) => setDomainId(id)}
              />
            </div>
          </aside>
        )}

        {/* Right Operations Workspace */}
        <div className="flex min-w-0 flex-1 flex-col gap-3.5 overflow-y-auto p-4">
          {showNotice && (
            <div className="w-qdata-notice flex items-center justify-between gap-3 rounded-[14px] px-4 py-2.5 text-[12px]">
              <div className="flex min-w-0 items-center gap-2">
                <span className="size-2 shrink-0 rounded-full bg-warning" />
                <span className="truncate font-medium text-fg">
                  数据集成任务 — 多源同步与离线/实时融合通道
                </span>
                <span className="hidden truncate text-fg-secondary md:inline">
                  支持 Flink CDC 毫秒级入湖与 Spark SQL 离线批处理统一编排调度。
                </span>
              </div>
              <Button variant="secondary" size="xs" onPress={() => setShowNotice(false)}>
                关闭
              </Button>
            </div>
          )}

          {/* Single-Surface Hairline MetricStrip (Zero Box-in-Box) */}
          <MetricStrip
            items={[
              {
                label: "启用中作业",
                value: `${activeCount}/${tasks.length}`,
                meta: "24 槽并行",
              },
              {
                label: "今日入湖吞吐",
                value: `${(totalRowsToday / 10000).toFixed(1)} 万行`,
                delta: "+8.4%",
                deltaDirection: "up",
              },
              {
                label: "稽核通过率",
                value: "99.6%",
                meta: "28/28 规则",
              },
              {
                label: "异常待处置",
                value: `${failedCount} 项`,
                meta: "SLA 99.2%",
                tone: failedCount > 0 ? "danger" : "default",
              },
            ]}
          />

          {/* Multi-Dimensional Filter Bar */}
          <ListFilterBar
            advancedCount={ownerFilter !== "all" ? 1 : 0}
            onSearch={() => toast.info(`已筛选 ${filteredTasks.length} 条数据作业`)}
            onReset={() => {
              setQuery("");
              setEngineFilter("all");
              setStatusFilter("all");
              setOwnerFilter("all");
              setDomainId("all");
            }}
            advancedFilters={
              <div className="w-44">
                <Select
                  size="sm"
                  label="负责人"
                  value={ownerFilter}
                  onChange={setOwnerFilter}
                  options={[
                    { value: "all", label: "全部负责人" },
                    { value: "陈知远", label: "陈知远" },
                    { value: "许明哲", label: "许明哲" },
                    { value: "苏静怡", label: "苏静怡" },
                    { value: "林书瑶", label: "林书瑶" },
                  ]}
                />
              </div>
            }
          >
            <div className="min-w-[200px] flex-1">
              <SearchField
                size="sm"
                value={query}
                onChange={setQuery}
                placeholder="检索作业名、编码或负责人…"
              />
            </div>
            <div className="w-36">
              <Select
                size="sm"
                value={engineFilter}
                onChange={setEngineFilter}
                options={[
                  { value: "all", label: "全部引擎" },
                  { value: "Flink CDC", label: "Flink CDC" },
                  { value: "Spark SQL", label: "Spark SQL" },
                  { value: "SeaTunnel", label: "SeaTunnel" },
                ]}
              />
            </div>
            <div className="w-32">
              <Select
                size="sm"
                value={statusFilter}
                onChange={setStatusFilter}
                options={[
                  { value: "all", label: "全部状态" },
                  { value: "running", label: "运行中" },
                  { value: "success", label: "成功" },
                  { value: "failed", label: "失败" },
                  { value: "paused", label: "已暂停" },
                ]}
              />
            </div>
          </ListFilterBar>

          {selectedTaskIds.length > 0 && (
            <div className="flex items-center justify-between gap-2 rounded-[var(--w-radius-md)] border border-border-strong bg-surface px-3.5 py-2">
              <span className="w-num text-[12.5px] font-medium text-fg">
                已勾选 {selectedTaskIds.length} 个作业
              </span>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="xs" onPress={() => handleBulkToggle(true)}>
                  批量启用
                </Button>
                <Button variant="secondary" size="xs" onPress={() => handleBulkToggle(false)}>
                  批量暂停
                </Button>
              </div>
            </div>
          )}

          {/* Task Ledger */}
          <DataTable
            rows={filteredTasks}
            columns={columns}
            getRowId={(r) => r.id}
            selectable
            selectedIds={selectedTaskIds}
            onSelectionChange={setSelectedTaskIds}
            density="compact"
            emptyText="当前条件下暂无匹配作业"
          />
        </div>
      </div>

      {/* 4-Tab Task Inspector Drawer */}
      <Drawer
        open={Boolean(inspectedTask)}
        onClose={() => setInspectedId(null)}
        title={inspectedTask ? `${inspectedTask.name}` : ""}
        description={inspectedTask ? `${inspectedTask.code} · ${inspectedTask.engine}` : undefined}
        footer={
          inspectedTask && (
            <div className="flex w-full items-center justify-between">
              <CopyButton value={inspectedTask.code} showLabel label="复制编码" />
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" onPress={() => setInspectedId(null)}>
                  关闭
                </Button>
                <Button variant="primary" size="sm" onPress={() => triggerManualRun(inspectedTask)}>
                  <Play className="size-3.5" />
                  <span>立即执行一次</span>
                </Button>
              </div>
            </div>
          )
        }
      >
        {inspectedTask && (
          <div className="flex flex-col gap-4">
            <Segment
              size="sm"
              value={inspectorTab}
              onChange={(v) => setInspectorTab(v as typeof inspectorTab)}
              options={[
                { value: "config", label: "运行配置" },
                { value: "ddl", label: "DDL / 作业脚本" },
                { value: "diff", label: "快照版本 Diff" },
                { value: "logs", label: "调度留痕" },
              ]}
            />

            {inspectorTab === "config" && (
              <Descriptions
                columns={2}
                items={[
                  { label: "作业编码", value: <code className="font-mono text-[12px]">{inspectedTask.code}</code> },
                  { label: "计算引擎", value: inspectedTask.engine },
                  { label: "调度策略", value: inspectedTask.schedule },
                  { label: "负责人", value: inspectedTask.owner },
                  { label: "今日写入行数", value: <span className="w-num">{inspectedTask.rowsToday.toLocaleString()}</span> },
                  {
                    label: "当前状态",
                    value: (
                      <Chip tone={TASK_STATUS_META[inspectedTask.status].tone} size="xs">
                        {TASK_STATUS_META[inspectedTask.status].label}
                      </Chip>
                    ),
                  },
                ]}
              />
            )}

            {inspectorTab === "ddl" && (
              <CodeBlock
                filename={`${inspectedTask.code}.sql`}
                language="sql"
                code={inspectedTask.ddl}
              />
            )}

            {inspectorTab === "diff" && (
              <DiffViewer
                filename="dwd_hydro_waterlevel_rt.sql · v2.3 → v2.4"
                lines={SCHEMA_DIFF_LINES}
              />
            )}

            {inspectorTab === "logs" && (
              <Timeline
                items={runHistory.map((h) => ({
                  id: h.id,
                  title: h.title,
                  time: h.time,
                  description: h.description,
                  tone: h.tone,
                }))}
              />
            )}
          </div>
        )}
      </Drawer>

      {/* Create Sync Task Drawer */}
      <Drawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="新建数据集成作业"
        description="配置基础元信息后进入 DDL / 调度检查面板"
        footer={
          <>
            <Button variant="secondary" size="sm" onPress={() => setCreateOpen(false)}>
              取消
            </Button>
            <Button variant="primary" size="sm" onPress={handleCreateTask}>
              创建作业
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <FormField label="作业名称" required error={draftError && !draftName.trim() ? draftError : undefined}>
            <Input
              value={draftName}
              onValueChange={(v) => {
                setDraftName(v);
                setDraftError("");
              }}
              placeholder="例如：水库泄洪实时遥测归集"
            />
          </FormField>
          <FormField label="唯一作业编码" required description="建议全大写下划线格式" error={draftError && !draftCode.trim() ? draftError : undefined}>
            <Input
              value={draftCode}
              onValueChange={(v) => {
                setDraftCode(v);
                setDraftError("");
              }}
              placeholder="SYNC_RESERVOIR_RT"
            />
          </FormField>
          <FormField label="所属业务域">
            <Select
              value={draftDomain}
              onChange={setDraftDomain}
              options={[
                { value: "hydrology", label: "水雨情与物联采集" },
                { value: "dw-std", label: "数仓标准层建模" },
                { value: "quality", label: "质量稽核与脱敏" },
                { value: "catalog", label: "目录共享与归集" },
              ]}
            />
          </FormField>
          <FormField label="执行引擎">
            <Select
              value={draftEngine}
              onChange={(v) => setDraftEngine(v as DataTask["engine"])}
              options={[
                { value: "SeaTunnel", label: "SeaTunnel（多源批量/微批）" },
                { value: "Flink CDC", label: "Flink CDC（毫秒级流式）" },
                { value: "Spark SQL", label: "Spark SQL（数仓离线加工）" },
              ]}
            />
          </FormField>
        </div>
      </Drawer>

      {!isThumb && (
        <CommandDialog
          open={cmdOpen}
          onOpenChange={setCmdOpen}
          items={commandItems}
          placeholder="输入作业编码、名称或引擎快速定位…"
        />
      )}
    </ConsoleShell>
  );
}

/* ==========================================================================
 * 2. cloud-ops-hub · 星云算力 Hub · 云资源与多集群调度中台
 * ========================================================================== */

interface CloudHost {
  id: string;
  name: string;
  cluster: "east-core" | "north-gpu" | "gov-private";
  dept: string;
  spec: string;
  ip: string;
  cpuPct: number;
  memPct: number;
  status: "running" | "warning" | "stopped";
}

const INITIAL_HOSTS: CloudHost[] = [
  { id: "h-1", name: "gpu-infer-node-01", cluster: "north-gpu", dept: "大模型推理组", spec: "8×H100 · 1024G", ip: "10.24.18.101", cpuPct: 78, memPct: 84, status: "running" },
  { id: "h-2", name: "gpu-train-node-04", cluster: "north-gpu", dept: "基础训练平台", spec: "8×H100 · 1024G", ip: "10.24.18.104", cpuPct: 93, memPct: 91, status: "warning" },
  { id: "h-3", name: "app-gateway-hz-01", cluster: "east-core", dept: "核心交易中台", spec: "32C · 128G", ip: "10.16.4.12", cpuPct: 44, memPct: 56, status: "running" },
  { id: "h-4", name: "doris-be-hz-08", cluster: "east-core", dept: "数据平台处", spec: "64C · 256G", ip: "10.16.4.28", cpuPct: 68, memPct: 74, status: "running" },
  { id: "h-5", name: "gov-portal-node-02", cluster: "gov-private", dept: "政务服务处", spec: "16C · 64G · 国产鲲鹏", ip: "172.18.2.40", cpuPct: 31, memPct: 48, status: "running" },
  { id: "h-6", name: "gov-audit-db-01", cluster: "gov-private", dept: "安全合规处", spec: "32C · 128G · 达梦集群", ip: "172.18.2.55", cpuPct: 26, memPct: 62, status: "running" },
  { id: "h-7", name: "staging-worker-09", cluster: "east-core", dept: "效能研发组", spec: "16C · 32G", ip: "10.16.9.88", cpuPct: 0, memPct: 0, status: "stopped" },
];

const CLUSTER_TRENDS: Record<
  "24h" | "7d" | "30d",
  Array<{ label: string; compute: number; quota: number }>
> = {
  "24h": [
    { label: "00:00", compute: 58, quota: 70 },
    { label: "04:00", compute: 52, quota: 70 },
    { label: "08:00", compute: 74, quota: 78 },
    { label: "12:00", compute: 82, quota: 85 },
    { label: "16:00", compute: 86, quota: 88 },
    { label: "20:00", compute: 76, quota: 82 },
  ],
  "7d": [
    { label: "周一", compute: 68, quota: 75 },
    { label: "周二", compute: 74, quota: 78 },
    { label: "周三", compute: 81, quota: 82 },
    { label: "周四", compute: 79, quota: 84 },
    { label: "周五", compute: 85, quota: 86 },
    { label: "周六", compute: 62, quota: 72 },
    { label: "周日", compute: 64, quota: 72 },
  ],
  "30d": [
    { label: "W1", compute: 61, quota: 70 },
    { label: "W2", compute: 69, quota: 74 },
    { label: "W3", compute: 78, quota: 82 },
    { label: "W4", compute: 84, quota: 88 },
  ],
};

const SLA_SLOTS = Array.from({ length: 30 }, (_, idx) => ({
  key: `d-${idx}`,
  tone: (idx === 19 ? "warning" : idx === 7 ? "danger" : "success") as
    | "success"
    | "warning"
    | "danger",
  tooltip: `第 ${idx + 1} 天 · ${idx === 7 ? "瞬时抖动 99.72%" : idx === 19 ? "负载峰值 99.91%" : "SLA 100%"}`,
}));

export function CloudOpsHubView({ isThumb = false }: { isThumb?: boolean }) {
  const [nav, setNav] = useState("overview");
  const [cluster, setCluster] = useState<"all" | CloudHost["cluster"]>("all");
  const [period, setPeriod] = useState<"24h" | "7d" | "30d">("7d");
  const [hosts, setHosts] = useState<CloudHost[]>(INITIAL_HOSTS);
  const [statusFilters, setStatusFilters] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [activeHostId, setActiveHostId] = useState<string | null>(null);
  const [confirmRelease, setConfirmRelease] = useState(false);

  const visibleHosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return hosts.filter((h) => {
      if (cluster !== "all" && h.cluster !== cluster) return false;
      if (statusFilters.length > 0 && !statusFilters.includes(h.status)) return false;
      if (!q) return true;
      return (
        h.name.toLowerCase().includes(q) ||
        h.dept.toLowerCase().includes(q) ||
        h.ip.includes(q)
      );
    });
  }, [hosts, cluster, statusFilters, search]);

  const activeHost = useMemo(
    () => hosts.find((h) => h.id === activeHostId) ?? null,
    [hosts, activeHostId]
  );

  const handleBulkRestart = () => {
    setHosts((prev) =>
      prev.map((h) =>
        selectedIds.includes(h.id) ? { ...h, status: "running", cpuPct: Math.max(24, h.cpuPct) } : h
      )
    );
    toast.success(`已重启 ${selectedIds.length} 台节点实例`);
    setSelectedIds([]);
  };

  const handleBulkRelease = async () => {
    await new Promise((r) => setTimeout(r, 200));
    setHosts((prev) => prev.filter((h) => !selectedIds.includes(h.id)));
    toast.success(`已安全释放 ${selectedIds.length} 台实例`);
    setSelectedIds([]);
  };

  const columns: DataTableColumn<CloudHost>[] = [
    {
      key: "name",
      header: "实例名称 / 内网 IP",
      sortValue: (r) => r.name,
      render: (r) => (
        <button
          type="button"
          onClick={() => setActiveHostId(r.id)}
          className="flex cursor-pointer flex-col text-left hover:text-accent"
        >
          <span className="font-medium text-fg">{r.name}</span>
          <span className="font-mono text-[11px] text-fg-muted">{r.ip}</span>
        </button>
      ),
    },
    {
      key: "dept",
      header: "归属业务处室",
      render: (r) => <span className="text-[12.5px] text-fg-secondary">{r.dept}</span>,
    },
    {
      key: "spec",
      header: "规格配置",
      render: (r) => <span className="font-mono text-[12px] text-fg-secondary">{r.spec}</span>,
    },
    {
      key: "util",
      header: "CPU / 内存负载",
      render: (r) => (
        <div className="flex w-36 flex-col gap-1">
          <div className="flex items-center justify-between text-[11px] text-fg-muted">
            <span>CPU</span>
            <span className="w-num text-fg">{r.cpuPct}%</span>
          </div>
          <ProgressBar
            value={r.cpuPct}
            size="sm"
            showValue={false}
            tone={r.cpuPct >= 85 ? "danger" : r.cpuPct >= 70 ? "warning" : "accent"}
          />
        </div>
      ),
    },
    {
      key: "status",
      header: "状态",
      render: (r) => (
        <StatusDot
          tone={r.status === "running" ? "success" : r.status === "warning" ? "warning" : "neutral"}
          label={r.status === "running" ? "运行中" : r.status === "warning" ? "高负载告警" : "已停机"}
          live={r.status === "running"}
        />
      ),
    },
  ];

  const runningCount = hosts.filter((h) => h.status === "running").length;
  const warningCount = hosts.filter((h) => h.status === "warning").length;

  const [quotas, setQuotas] = useState([
    { id: "q1", dept: "大模型推理组", gpuUsed: 24, gpuLimit: 32, cpuCores: 512, status: "healthy" as const },
    { id: "q2", dept: "基础训练平台", gpuUsed: 30, gpuLimit: 32, cpuCores: 640, status: "warning" as const },
    { id: "q3", dept: "数据平台处", gpuUsed: 8, gpuLimit: 16, cpuCores: 384, status: "healthy" as const },
    { id: "q4", dept: "政务服务处", gpuUsed: 4, gpuLimit: 8, cpuCores: 256, status: "healthy" as const },
  ]);

  const [fwRules, setFwRules] = useState([
    { id: "sg-1", direction: "入方向", proto: "TCP 443", cidr: "10.16.0.0/16", note: "内网 API 网关 HTTPS 入口", enabled: true },
    { id: "sg-2", direction: "入方向", proto: "TCP 5432", cidr: "172.18.2.0/24", note: "专有云数据库内网访问", enabled: true },
    { id: "sg-3", direction: "入方向", proto: "TCP 22", cidr: "10.24.0.10/32", note: "堡垒机运维白名单", enabled: true },
    { id: "sg-4", direction: "出方向", proto: "TCP 8080", cidr: "0.0.0.0/0", note: "临时镜像仓库拉取通道", enabled: false },
  ]);

  return (
    <ConsoleShell
      variant="board"
      brand={
        <span className="flex items-center gap-2">
          <span className="inline-flex size-6 items-center justify-center rounded-[var(--w-radius-sm)] bg-accent text-accent-fg">
            <Cloud className="size-3.5" />
          </span>
          <span className="text-[14px]">星云算力 Hub</span>
        </span>
      }
      brandBadge="多云"
      sidebarWidth="w-[208px]"
      sidebarItems={[
        { id: "overview", label: "算力全景", icon: <ChartColumn />, group: "资源观测" },
        { id: "hosts", label: "主机与 GPU 池", icon: <Server />, badge: hosts.length, group: "资源观测" },
        { id: "quota", label: "配额治理", icon: <Cpu />, group: "调度与审计" },
        { id: "security", label: "安全组策略", icon: <ShieldCheck />, group: "调度与审计" },
      ]}
      activeNav={nav}
      onNavChange={setNav}
      sidebarFooter={
        <div className="flex items-center justify-between">
          <span className="font-medium text-fg">3 可用区</span>
          <span className="w-num font-semibold text-success-fg">99.96%</span>
        </div>
      }
      headerLeft={
        <div className="w-44">
          <Select
            size="sm"
            value={cluster}
            onChange={(v) => setCluster(v as typeof cluster)}
            options={[
              { value: "all", label: "全部 3 个集群" },
              { value: "north-gpu", label: "华北 · 智算 GPU 集群" },
              { value: "east-core", label: "华东 · 核心业务 A 区" },
              { value: "gov-private", label: "专有云 · 信创合规池" },
            ]}
          />
        </div>
      }
      headerRight={
        <SplitButton
          size="sm"
          label="创建实例"
          onPrimaryClick={() => {
            const nextIdx = hosts.length + 1;
            const created: CloudHost = {
              id: `h-${Date.now()}`,
              name: `compute-node-0${nextIdx}`,
              cluster: cluster === "all" ? "east-core" : cluster,
              dept: "基础设施部",
              spec: "32C · 128G",
              ip: `10.16.8.${100 + nextIdx}`,
              cpuPct: 18,
              memPct: 24,
              status: "running",
            };
            setHosts((prev) => [created, ...prev]);
            toast.success(`实例 ${created.name} 已拉起`);
          }}
          options={[
            {
              id: "scale",
              label: "弹性扩容 +2 副本",
              onSelect: () => toast.info("已向调度器提交 +2 副本扩容单"),
            },
            {
              id: "export",
              label: "导出资源台账 CSV",
              onSelect: () => toast.success(`已导出 ${visibleHosts.length} 条主机配置`),
            },
          ]}
        />
      }
      notificationCount={warningCount}
      statusLeft={<span className="w-num">在线节点 {runningCount}/{hosts.length}</span>}
      statusRight={<span className="w-num">近 30 天可用率 99.96%</span>}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
        {/* Single-Surface Hairline MetricStrip */}
        <MetricStrip
          items={[
            { label: "纳管节点总数", value: `${hosts.length} 台`, delta: "+2", deltaDirection: "up" },
            { label: "健康运行节点", value: `${runningCount} 台`, meta: "在线" },
            { label: "GPU 峰值利用", value: "79.8%", delta: "+4.2%", deltaDirection: "up" },
            {
              label: "高负载告警",
              value: `${warningCount} 台`,
              meta: warningCount > 0 ? "需关注" : "正常",
              tone: warningCount > 0 ? "danger" : "default",
            },
          ]}
        />

        {nav === "quota" ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[14.5px] font-semibold text-fg">部门算力配额治理</h2>
              <span className="text-[12px] text-fg-muted">支持按业务处室弹性扩容 GPU 配额</span>
            </div>
            <DataTable
              rows={quotas}
              getRowId={(r) => r.id}
              columns={[
                { key: "dept", header: "归属处室", render: (r) => <span className="font-medium text-fg">{r.dept}</span> },
                {
                  key: "gpu",
                  header: "GPU 卡配额",
                  render: (r) => (
                    <div className="flex w-44 flex-col gap-1">
                      <div className="flex justify-between text-[11.5px]">
                        <span className="w-num text-fg">{r.gpuUsed} / {r.gpuLimit} 卡</span>
                        <span className="w-num text-fg-muted">{Math.round((r.gpuUsed / r.gpuLimit) * 100)}%</span>
                      </div>
                      <ProgressBar
                        size="sm"
                        showValue={false}
                        value={Math.round((r.gpuUsed / r.gpuLimit) * 100)}
                        tone={r.gpuUsed / r.gpuLimit >= 0.9 ? "danger" : "accent"}
                      />
                    </div>
                  ),
                },
                { key: "cpu", header: "CPU 核配额", align: "right", render: (r) => <span className="w-num text-fg-secondary">{r.cpuCores} C</span> },
                {
                  key: "status",
                  header: "水位状态",
                  render: (r) => (
                    <StatusDot
                      tone={r.gpuUsed / r.gpuLimit >= 0.9 ? "warning" : "success"}
                      label={r.gpuUsed / r.gpuLimit >= 0.9 ? "接近上限" : "充裕"}
                    />
                  ),
                },
                {
                  key: "act",
                  header: "",
                  align: "right",
                  render: (r) => (
                    <Button
                      variant="secondary"
                      size="xs"
                      onPress={() => {
                        setQuotas((prev) =>
                          prev.map((q) => (q.id === r.id ? { ...q, gpuLimit: q.gpuLimit + 8 } : q))
                        );
                        toast.success(`已为「${r.dept}」扩容 +8 卡 GPU 配额`);
                      }}
                    >
                      扩容 +8 卡
                    </Button>
                  ),
                },
              ]}
            />
          </div>
        ) : nav === "security" ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[14.5px] font-semibold text-fg">集群安全组入出站策略</h2>
              <span className="w-num text-[12px] text-fg-muted">
                已启用 {fwRules.filter((f) => f.enabled).length} / {fwRules.length} 条规则
              </span>
            </div>
            <DataTable
              rows={fwRules}
              getRowId={(r) => r.id}
              columns={[
                { key: "dir", header: "方向", render: (r) => <span className="font-medium text-fg">{r.direction}</span> },
                { key: "proto", header: "协议与端口", render: (r) => <code className="font-mono text-[12px] text-fg">{r.proto}</code> },
                { key: "cidr", header: "授权网段", render: (r) => <code className="font-mono text-[12px] text-fg-secondary">{r.cidr}</code> },
                { key: "note", header: "策略备注", render: (r) => <span className="text-fg-secondary">{r.note}</span> },
                {
                  key: "enabled",
                  header: "生效开关",
                  align: "right",
                  render: (r) => (
                    <Switch
                      size="sm"
                      checked={r.enabled}
                      onChange={(next) => {
                        setFwRules((prev) =>
                          prev.map((item) => (item.id === r.id ? { ...item, enabled: next } : item))
                        );
                        toast.info(`规则 ${r.proto} 已${next ? "启用" : "停用"}`);
                      }}
                    />
                  ),
                },
              ]}
            />
          </div>
        ) : (
          <>
            {/* Top Analytical Split: 8-col ComboChart + 4-col BarList & SLA Tracker */}
            {nav === "overview" && (
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
                <div className="xl:col-span-8">
                  <ComboChartCard
                    title="集群算力利用率与配额水位"
                    subtitle="实际峰值利用率与已分配配额对比"
                    metric={period === "24h" ? "76.4%" : period === "7d" ? "79.8%" : "73.2%"}
                    trend={{ value: "+4.2%", direction: "up" }}
                    periods={[
                      { value: "24h", label: "24h" },
                      { value: "7d", label: "7 天" },
                      { value: "30d", label: "30 天" },
                    ]}
                    periodValue={period}
                    onPeriodChange={setPeriod}
                    data={CLUSTER_TRENDS[period]}
                    indexKey="label"
                    barSeries={{ key: "compute", label: "实际利用率" }}
                    lineSeries={{ key: "quota", label: "配额水位" }}
                    height={isThumb ? 165 : 195}
                    valueFormatter={(v) => `${v}%`}
                  />
                </div>

                <div className="flex flex-col gap-4 xl:col-span-4">
                  <BarList
                    title="部门算力核时消耗排行"
                    items={[
                      { name: "大模型推理组", value: 4820 },
                      { name: "基础训练平台", value: 3940 },
                      { name: "数据平台处", value: 2180 },
                      { name: "政务服务处", value: 1460 },
                    ]}
                  />
                  <Tracker title="30 天核心集群 SLA" uptimeLabel="99.96%" data={SLA_SLOTS} />
                </div>
              </div>
            )}

            {/* Host Inventory with FacetedFilter + Bulk Selection Bar */}
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="w-56">
                    <SearchField
                      size="sm"
                      value={search}
                      onChange={setSearch}
                      placeholder="检索主机名、IP 或处室…"
                    />
                  </div>
                  <FacetedFilter
                    title="运行状态"
                    selected={statusFilters}
                    onChange={setStatusFilters}
                    options={[
                      { value: "running", label: "运行中", count: hosts.filter((h) => h.status === "running").length },
                      { value: "warning", label: "高负载告警", count: hosts.filter((h) => h.status === "warning").length },
                      { value: "stopped", label: "已停机", count: hosts.filter((h) => h.status === "stopped").length },
                    ]}
                  />
                </div>

                {selectedIds.length > 0 && (
                  <div className="flex items-center gap-2 rounded-[var(--w-radius-md)] border border-border-strong bg-surface px-3 py-1">
                    <span className="w-num text-[12px] font-medium text-fg">
                      已选 {selectedIds.length} 台
                    </span>
                    <Button variant="secondary" size="xs" onPress={handleBulkRestart}>
                      <ArrowsRotateRight className="size-3.5" />
                      <span>批量重启</span>
                    </Button>
                    <Button variant="danger" size="xs" onPress={() => setConfirmRelease(true)}>
                      释放实例
                    </Button>
                  </div>
                )}
              </div>

              <DataTable
                rows={visibleHosts}
                columns={columns}
                getRowId={(r) => r.id}
                selectable
                selectedIds={selectedIds}
                onSelectionChange={setSelectedIds}
              />

              <Pagination
                page={page}
                totalPages={Math.max(1, Math.ceil(visibleHosts.length / pageSize))}
                totalItems={visibleHosts.length}
                pageSize={pageSize}
                onPageSizeChange={setPageSize}
                showQuickJumper
                onChange={setPage}
              />
            </div>
          </>
        )}
      </div>

      {/* Host Detail Drawer */}
      <Drawer
        open={Boolean(activeHost)}
        onClose={() => setActiveHostId(null)}
        title={activeHost?.name ?? ""}
        description={activeHost ? `${activeHost.dept} · ${activeHost.spec}` : undefined}
        footer={
          activeHost && (
            <div className="flex w-full items-center justify-between">
              <CopyButton value={`ssh ops@${activeHost.ip}`} showLabel label="复制 SSH 命令" />
              <Button variant="secondary" size="sm" onPress={() => setActiveHostId(null)}>
                关闭
              </Button>
            </div>
          )
        }
      >
        {activeHost && (
          <div className="flex flex-col gap-4">
            <Descriptions
              columns={2}
              items={[
                { label: "实例名称", value: activeHost.name },
                { label: "内网 IP", value: <code className="font-mono text-[12px]">{activeHost.ip}</code> },
                { label: "规格配置", value: activeHost.spec },
                { label: "所属业务", value: activeHost.dept },
              ]}
            />
            <div className="flex flex-col gap-3 rounded-[10px] border border-border bg-surface-muted p-3.5">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-fg-secondary">CPU 使用率</span>
                <span className="w-num font-medium text-fg">{activeHost.cpuPct}%</span>
              </div>
              <ProgressBar value={activeHost.cpuPct} tone={activeHost.cpuPct >= 85 ? "danger" : "accent"} />
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-fg-secondary">内存使用率</span>
                <span className="w-num font-medium text-fg">{activeHost.memPct}%</span>
              </div>
              <ProgressBar value={activeHost.memPct} tone={activeHost.memPct >= 85 ? "warning" : "success"} />
            </div>
            <CodeBlock
              filename="diagnose-gpu.sh"
              language="bash"
              code={`ssh ops@${activeHost.ip} "nvidia-smi --query-gpu=utilization.gpu,memory.used --format=csv"`}
            />
          </div>
        )}
      </Drawer>

      <AlertDialog
        open={confirmRelease}
        onClose={() => setConfirmRelease(false)}
        title="确认安全释放选中实例"
        description={`将立即回收 ${selectedIds.length} 台计算节点并释放挂载卷，释放后无法恢复。`}
        confirmLabel="确认释放"
        tone="danger"
        onConfirm={handleBulkRelease}
      />
    </ConsoleShell>
  );
}
