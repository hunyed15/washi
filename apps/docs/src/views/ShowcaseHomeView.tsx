import {
  ArrowRight,
  ArrowRotateLeft,
  Check,
  Copy,
  Layers,
  ShieldCheck,
  Terminal,
} from "@gravity-ui/icons";
import {
  Button,
  Chip,
  DataTable,
  Pagination,
  Segment,
  TreeView,
  cn,
  toast,
  type DataTableColumn,
  type TreeNodeData,
} from "@washi/web";
import { ActivityRail, ShortcutBadge, SplitPane, StatusBar, WindowTitlebar } from "@washi/pc";
import { MobileShell, ResultView, SwipeCell } from "@washi/app";
import { CapsuleNavbar, NoticeBar, PickupCodeCard, SkuActionBar } from "@washi/mini-app";
import { useState } from "react";

export type ShowcasePalette = "washi" | "optical" | "gov-blue";

export interface ShowcaseHomeViewProps {
  palette?: ShowcasePalette;
  onPaletteChange?: (palette: ShowcasePalette) => void;
  theme?: "light" | "dark";
  onThemeChange?: (theme: "light" | "dark") => void;
  density?: "comfortable" | "compact";
  onDensityChange?: (density: "comfortable" | "compact") => void;
  onOpenComponents: (componentId?: string) => void;
  onOpenTemplates: () => void;
  onOpenFoundations?: () => void;
  onOpenAiTooling?: () => void;
}

interface SpecimenTaskRow {
  id: string;
  name: string;
  engine: string;
  owner: string;
  status: "running" | "warning" | "idle";
  rowsPerSec: number;
  schedule: string;
}

const SPECIMEN_ROWS: SpecimenTaskRow[] = [
  {
    id: "job-01",
    name: "政务目录增量同步",
    engine: "SeaTunnel",
    owner: "陈思远",
    status: "running",
    rowsPerSec: 18420,
    schedule: "每 15 分钟",
  },
  {
    id: "job-02",
    name: "水雨情指标日汇总",
    engine: "Spark SQL",
    owner: "林可欣",
    status: "running",
    rowsPerSec: 12650,
    schedule: "每日 01:30",
  },
  {
    id: "job-03",
    name: "元数据血缘夜间扫描",
    engine: "Flink",
    owner: "王浩然",
    status: "warning",
    rowsPerSec: 4910,
    schedule: "每日 03:00",
  },
  {
    id: "job-04",
    name: "敏感字段脱敏校验",
    engine: "RuleEngine",
    owner: "周明远",
    status: "idle",
    rowsPerSec: 9280,
    schedule: "手动触发",
  },
];

const RBAC_TREE_NODES: TreeNodeData[] = [
  {
    id: "gov-root",
    label: "数据治理域",
    locked: true,
    children: [
      {
        id: "std-group",
        label: "数据标准",
        children: [
          { id: "std-dict", label: "码表与数据元" },
          { id: "std-model", label: "规范建模发布" },
        ],
      },
      {
        id: "ops-group",
        label: "开发与调度",
        badge: 14,
        children: [
          { id: "ops-sync", label: "离线同步配置" },
          { id: "ops-audit", label: "审计日志导出" },
        ],
      },
    ],
  },
];

const CODE_SNIPPETS: Record<"react" | "vue" | "mini" | "mcp", { label: string; lang: string; code: string }> = {
  react: {
    label: "React 19",
    lang: "tsx",
    code: `import "@washi/web/styles.css";
import { DataTable, ListFilterBar, TreeView } from "@washi/web/core";

// 按需引入 core / charts / ai 子路径，katex / mermaid / shiki 均为可选依赖`,
  },
  vue: {
    label: "Vue 3 / Element Plus",
    lang: "ts",
    code: `import "element-plus/dist/index.css";
import "@washi/tokens/theme.css";
import "@washi/tokens/element-plus.css";
// 切换 html[data-palette="washi" | "optical" | "gov-blue"] 与 data-theme="dark"`,
  },
  mini: {
    label: "Taro / 小程序",
    lang: "tsx",
    code: `import "@washi/tokens/wxss";
import { WashiMiniProvider, CapsuleNavbar, PickupCodeCard } from "@washi/mini-app";
// 零 DOM 物理隔离，直接注入 @tarojs/components 原语`,
  },
  mcp: {
    label: "CLI / MCP",
    lang: "bash",
    code: `pnpm washi:add enterprise-b-end --to src/washi
pnpm mcp  # 启动 @washi/mcp-server v0.4.0（6 工具 + 5 资源）`,
  },
};

const MCP_TOOLS_INDEX = [
  { name: "washi_list_modules", summary: "列出 6 模组、三材质色阶与 54 套模板统计" },
  { name: "washi_search_components", summary: "按关键词、终端与业务域检索组件及模板" },
  { name: "washi_get_source", summary: "读取任意组件、模组或模板真实源码" },
  { name: "washi_get_tokens", summary: "导出 json / css / element-plus / wxss / rn" },
  { name: "washi_get_guidelines", summary: "拉取 v2.3 DESIGN.md 与 SKILL.md 规范" },
  { name: "washi_audit_code", summary: "静态拦截色值漂移、反 AI 味与跨端污染" },
];

const MCP_CONFIG_JSON = `{
  "mcpServers": {
    "washi-ui": {
      "command": "node",
      "args": ["<path-to-washi>/packages/mcp-server/src/index.mjs"]
    }
  }
}`;

export function ShowcaseHomeView({
  palette = "washi",
  onPaletteChange,
  theme = "light",
  onThemeChange,
  density = "comfortable",
  onDensityChange,
  onOpenComponents,
  onOpenTemplates,
  onOpenFoundations,
  onOpenAiTooling,
}: ShowcaseHomeViewProps) {
  const [specimenState, setSpecimenState] = useState<"ready" | "loading" | "error">("ready");
  const [selectedRows, setSelectedRows] = useState<string[]>(["job-01"]);
  const [checkedPerms, setCheckedPerms] = useState<string[]>(["std-dict", "ops-sync"]);
  const [approvalStatus, setApprovalStatus] = useState<"pending" | "approved">("pending");
  const [specimenPage, setSpecimenPage] = useState(1);
  const [specimenPageSize, setSpecimenPageSize] = useState(20);
  const [codeTab, setCodeTab] = useState<"react" | "vue" | "mini" | "mcp">("react");
  const [activePlatform, setActivePlatform] = useState<"web" | "pc" | "app" | "mini">("pc");
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedMcp, setCopiedMcp] = useState(false);

  const columns: Array<DataTableColumn<SpecimenTaskRow>> = [
    {
      key: "name",
      header: "任务名称",
      sortValue: (r) => r.name,
      render: (r) => (
        <div className="flex flex-col">
          <span className="font-medium text-fg">{r.name}</span>
          <span className="text-[11.5px] text-fg-muted">{r.schedule}</span>
        </div>
      ),
    },
    {
      key: "engine",
      header: "引擎",
      sortValue: (r) => r.engine,
      render: (r) => <span className="font-mono text-[12px] text-fg-secondary">{r.engine}</span>,
    },
    {
      key: "status",
      header: "状态",
      sortValue: (r) => r.status,
      render: (r) =>
        r.status === "running" ? (
          <Chip tone="success" size="sm">运行中</Chip>
        ) : r.status === "warning" ? (
          <Chip tone="warning" size="sm">延迟预警</Chip>
        ) : (
          <Chip tone="neutral" size="sm">待调度</Chip>
        ),
    },
    {
      key: "rowsPerSec",
      header: "吞吐 (行/秒)",
      align: "right",
      sortValue: (r) => r.rowsPerSec,
      render: (r) => <span className="w-num text-fg">{r.rowsPerSec.toLocaleString()}</span>,
    },
  ];

  const handleCopySnippet = () => {
    navigator.clipboard?.writeText(CODE_SNIPPETS[codeTab].code).catch(() => {});
    setCopiedCode(true);
    toast.success(`已复制 ${CODE_SNIPPETS[codeTab].label} 接入代码`);
    window.setTimeout(() => setCopiedCode(false), 1600);
  };

  const handleCopyMcp = () => {
    navigator.clipboard?.writeText(MCP_CONFIG_JSON).catch(() => {});
    setCopiedMcp(true);
    toast.success("已复制 MCP 配置 JSON");
    window.setTimeout(() => setCopiedMcp(false), 1600);
  };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas">
      {/* ==================== 1. Editorial Masthead & Living Specimen Workbench ==================== */}
      <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-10 px-5 pt-10 pb-14 md:px-8 md:pt-12">
        <header className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-3.5 lg:col-span-7">
            <h1 className="w-display-serif text-[36px] leading-[1.16] text-fg sm:text-[46px]">
              和纸界面系统
            </h1>
            <p className="max-w-[58ch] text-[15px] leading-[25px] text-fg-secondary">
              一份单源令牌驱动 React、Vue 3（Element Plus 桥接）、Tauri 桌面、移动 App 与小程序；内置 50 组组件、54 套实战模板与本地 MCP 规范校验。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
            <Button variant="primary" size="md" onPress={() => onOpenComponents()}>
              <span>查看组件文档</span>
              <ArrowRight className="size-4" />
            </Button>
            <Button variant="secondary" size="md" onPress={onOpenTemplates}>
              <span>浏览 54 套模板</span>
            </Button>
          </div>
        </header>

        {/* Single-layer Living Specimen Sheet — zero nested cards, 1px hairline structure */}
        <section
          aria-label="实时交互标本台"
          className="w-specimen-sheet overflow-hidden rounded-[14px]"
        >
          {/* Specimen Control Bar: real live switches synced with the entire app */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-separator bg-surface-muted/45 px-4 py-3 md:px-5">
            <div className="flex flex-wrap items-center gap-4">
              {onPaletteChange && (
                <div className="flex items-center gap-2">
                  <span className="text-[12px] text-fg-muted">材质</span>
                  <div
                    role="group"
                    aria-label="标本材质切换"
                    className="inline-flex rounded-[8px] bg-fill p-0.5 text-[12px]"
                  >
                    {(
                      [
                        { id: "washi", label: "和纸" },
                        { id: "optical", label: "瓷白" },
                        { id: "gov-blue", label: "政务蓝" },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={palette === item.id}
                        onClick={() => onPaletteChange(item.id)}
                        className={cn(
                          "cursor-pointer rounded-[6px] px-2.5 py-1 font-medium transition-colors",
                          palette === item.id
                            ? "bg-surface text-fg shadow-thumb"
                            : "text-fg-secondary hover:text-fg"
                        )}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {onDensityChange && (
                <div className="flex items-center gap-2">
                  <span className="text-[12px] text-fg-muted">密度</span>
                  <div
                    role="group"
                    aria-label="标本密度切换"
                    className="inline-flex rounded-[8px] bg-fill p-0.5 text-[12px]"
                  >
                    {(
                      [
                        { id: "comfortable", label: "舒适" },
                        { id: "compact", label: "紧凑" },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={density === item.id}
                        onClick={() => onDensityChange(item.id)}
                        className={cn(
                          "cursor-pointer rounded-[6px] px-2.5 py-1 font-medium transition-colors",
                          density === item.id
                            ? "bg-surface text-fg shadow-thumb"
                            : "text-fg-secondary hover:text-fg"
                        )}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {onThemeChange && (
                <div className="flex items-center gap-2">
                  <span className="text-[12px] text-fg-muted">外观</span>
                  <div
                    role="group"
                    aria-label="标本明暗切换"
                    className="inline-flex rounded-[8px] bg-fill p-0.5 text-[12px]"
                  >
                    {(
                      [
                        { id: "light", label: "浅色" },
                        { id: "dark", label: "暗色" },
                      ] as const
                    ).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={theme === item.id}
                        onClick={() => onThemeChange(item.id)}
                        className={cn(
                          "cursor-pointer rounded-[6px] px-2.5 py-1 font-medium transition-colors",
                          theme === item.id
                            ? "bg-surface text-fg shadow-thumb"
                            : "text-fg-secondary hover:text-fg"
                        )}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[12px] text-fg-muted">状态测试</span>
              <Segment
                size="xs"
                ariaLabel="切换组件运行状态"
                value={specimenState}
                onChange={setSpecimenState}
                options={[
                  { value: "ready", label: "正常" },
                  { value: "loading", label: "骨架加载" },
                  { value: "error", label: "异常恢复" },
                ]}
              />
            </div>
          </div>

          {/* Specimen Main Grid: hairline-divided real interactive components */}
          <div className="grid grid-cols-1 divide-y divide-separator lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left 8 cols: Real searchable, sortable, selectable DataTable + enterprise Pagination */}
            <div className="flex flex-col gap-4 p-4 md:p-6 lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[14.5px] font-semibold text-fg">调度任务台账</h2>
                  <p className="text-[12.5px] text-fg-muted">
                    可直接搜索、点击表头排序、勾选行，或切换上方“骨架加载 / 异常恢复”验证边界态
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenComponents("data-table")}
                  className="inline-flex cursor-pointer items-center gap-1 text-[12.5px] font-medium text-accent hover:underline"
                >
                  <span>DataTable 文档</span>
                  <ArrowRight className="size-3.5" />
                </button>
              </div>

              <DataTable
                flat
                rows={SPECIMEN_ROWS}
                columns={columns}
                getRowId={(r) => r.id}
                searchable
                searchPlaceholder="搜索任务名、引擎或责任人…"
                searchFilter={(r, q) =>
                  r.name.toLowerCase().includes(q) ||
                  r.engine.toLowerCase().includes(q) ||
                  r.owner.toLowerCase().includes(q)
                }
                selectable
                selectedIds={selectedRows}
                onSelectionChange={setSelectedRows}
                bulkActions={
                  <Button
                    size="xs"
                    variant="secondary"
                    onPress={() => {
                      toast.success(`已触发 ${selectedRows.length} 个任务的立即重跑`);
                    }}
                  >
                    批量重跑
                  </Button>
                }
                columnToggle
                loading={specimenState === "loading"}
                loadingRows={4}
                error={
                  specimenState === "error"
                    ? "与调度节点 gateway-east-02 连接超时（504），已保留当前筛选条件。"
                    : null
                }
                onRetry={() => {
                  setSpecimenState("ready");
                  toast.success("已恢复正常数据连接");
                }}
              />

              <div className="border-t border-separator pt-3">
                <Pagination
                  size="sm"
                  page={specimenPage}
                  totalPages={12}
                  totalItems={236}
                  pageSize={specimenPageSize}
                  onPageSizeChange={(next) => {
                    setSpecimenPageSize(next);
                    setSpecimenPage(1);
                  }}
                  showQuickJumper
                  onChange={setSpecimenPage}
                />
              </div>
            </div>

            {/* Right 4 cols: Real Tri-State RBAC TreeView + Reversible Approval Control */}
            <div className="flex flex-col divide-y divide-separator lg:col-span-4">
              <div className="flex flex-col gap-3 p-4 md:p-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[14px] font-semibold text-fg">权限目录树</h2>
                    <p className="w-num text-[12px] text-fg-muted">
                      已勾选 {checkedPerms.length} 项权限（支持半选联动）
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenComponents("tree-chart")}
                    className="cursor-pointer text-[12px] font-medium text-accent hover:underline"
                  >
                    文档
                  </button>
                </div>

                <TreeView
                  checkable
                  checkedIds={checkedPerms}
                  onCheckedChange={(ids) => setCheckedPerms(ids)}
                  defaultExpandedIds={["gov-root", "std-group", "ops-group"]}
                  nodes={RBAC_TREE_NODES}
                  loading={specimenState === "loading"}
                  error={
                    specimenState === "error"
                      ? "RBAC 权限树接口返回 503，请重试。"
                      : null
                  }
                  onRetry={() => {
                    setSpecimenState("ready");
                    toast.success("权限树已重新加载");
                  }}
                />
              </div>

              <div className="flex flex-col gap-3 p-4 md:p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[14px] font-semibold text-fg">高风险操作确认</h2>
                  <Chip tone={approvalStatus === "approved" ? "success" : "accent"} size="sm">
                    {approvalStatus === "approved" ? "已执行" : "待确认"}
                  </Chip>
                </div>
                <p className="text-[12.5px] leading-[19px] text-fg-secondary">
                  智能体准备把 <span className="font-mono text-fg">element-plus.css</span> 同步至前端仓库并更新 50 个列表页主题变量。
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {approvalStatus === "pending" ? (
                    <>
                      <Button
                        variant="primary"
                        size="sm"
                        onPress={() => {
                          setApprovalStatus("approved");
                          toast.success("已批准执行，可随时撤销");
                        }}
                      >
                        <Check className="size-3.5" />
                        <span>批准同步</span>
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onPress={() => onOpenComponents("approval-card")}
                      >
                        查看 AI 确认卡
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      onPress={() => {
                        setApprovalStatus("pending");
                        toast.info("已撤销上次批准状态");
                      }}
                    >
                      <ArrowRotateLeft className="size-3.5" />
                      <span>撤销此操作</span>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Strip: Copyable Multi-Stack Integration Snippets */}
          <div className="border-t border-separator bg-surface-muted/35 px-4 py-3.5 md:px-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="选择接入技术栈">
                {(["react", "vue", "mini", "mcp"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={codeTab === tab}
                    onClick={() => setCodeTab(tab)}
                    className={cn(
                      "cursor-pointer rounded-[7px] px-2.5 py-1 text-[12px] font-medium transition-colors",
                      codeTab === tab
                        ? "bg-surface text-fg shadow-thumb"
                        : "text-fg-secondary hover:text-fg"
                    )}
                  >
                    {CODE_SNIPPETS[tab].label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleCopySnippet}
                className="w-btn-secondary inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[12px] font-medium"
              >
                {copiedCode ? <Check className="size-3.5 text-success-fg" /> : <Copy className="size-3.5" />}
                <span>{copiedCode ? "已复制" : "复制代码"}</span>
              </button>
            </div>

            <pre className="mt-2.5 overflow-x-auto rounded-[8px] border border-separator bg-surface px-3.5 py-2.5 font-mono text-[12px] leading-[19px] text-fg">
              {CODE_SNIPPETS[codeTab].code}
            </pre>
          </div>
        </section>

        {/* ==================== 2. Multi-Platform Live Specimens (Hairline Section) ==================== */}
        <section
          aria-label="多端同源活体演示"
          className="flex flex-col gap-6 border-t border-separator pt-12"
        >
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="flex flex-col gap-1.5">
              <h2 className="w-display-serif text-[26px] leading-[1.25] text-fg">
                按端隔离，共用一份设计令牌
              </h2>
              <p className="max-w-[60ch] text-[13.5px] leading-[22px] text-fg-secondary">
                桌面端支持真实拖拽分栏，移动端与小程序彻底剥离 DOM 依赖；存量 Vue 3 项目直接引入官方 Element Plus 样式桥接即可换肤。
              </p>
            </div>

            <Segment
              size="sm"
              ariaLabel="选择演示终端"
              value={activePlatform}
              onChange={setActivePlatform}
              options={[
                { value: "pc", label: "桌面 PC" },
                { value: "web", label: "Web & Vue 3" },
                { value: "app", label: "移动 App" },
                { value: "mini", label: "Mini App" },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left 5 cols: Factual Platform Specification (open on canvas — zero nested card wrapper) */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-5">
              {activePlatform === "pc" && (
                <div className="flex flex-col gap-3">
                  <span className="font-mono text-[12px] text-accent">@washi/pc</span>
                  <h3 className="text-[18px] font-semibold text-fg">Tauri 与 Electron 桌面工作台</h3>
                  <p className="text-[13.5px] leading-[22px] text-fg-secondary">
                    包含无边框拖拽标题栏、左侧活动栏、指针可调分栏、右键上下文菜单与紧凑桌面密度。拖拽右侧分隔线即可直接试用手感。
                  </p>
                  <dl className="mt-2 divide-y divide-separator border-t border-separator text-[13px]">
                    <div className="flex justify-between py-2">
                      <dt className="text-fg-muted">标题栏</dt>
                      <dd className="text-fg">data-tauri-drag-region 原生适配</dd>
                    </div>
                    <div className="flex justify-between py-2">
                      <dt className="text-fg-muted">分栏交互</dt>
                      <dd className="text-fg">指针拖拽 + 键盘方向键微调</dd>
                    </div>
                    <div className="flex justify-between py-2">
                      <dt className="text-fg-muted">右键菜单</dt>
                      <dd className="text-fg">视口自动翻转防裁切</dd>
                    </div>
                  </dl>
                </div>
              )}

              {activePlatform === "web" && (
                <div className="flex flex-col gap-3">
                  <span className="font-mono text-[12px] text-accent">@washi/web · @washi/tokens/element-plus.css</span>
                  <h3 className="text-[18px] font-semibold text-fg">React 19 组件库与 Vue 3 桥接双线支持</h3>
                  <p className="text-[13.5px] leading-[22px] text-fg-secondary">
                    React 项目按需引入 core、charts、ai 子路径；存量 Vue 3 + Element Plus 项目零重写接入单源 CSS 桥接，直接继承三套色阶与暗色模式。
                  </p>
                  <dl className="mt-2 divide-y divide-separator border-t border-separator text-[13px]">
                    <div className="flex justify-between py-2">
                      <dt className="text-fg-muted">可选重依赖</dt>
                      <dd className="text-fg">katex / mermaid / shiki / recharts</dd>
                    </div>
                    <div className="flex justify-between py-2">
                      <dt className="text-fg-muted">中后台组件</dt>
                      <dd className="text-fg">ListFilterBar / 跳页分页 / 三态树</dd>
                    </div>
                    <div className="flex justify-between py-2">
                      <dt className="text-fg-muted">专业引擎边界</dt>
                      <dd className="text-fg">X6 / CodeMirror / ECharts 只换壳</dd>
                    </div>
                  </dl>
                </div>
              )}

              {activePlatform === "app" && (
                <div className="flex flex-col gap-3">
                  <span className="font-mono text-[12px] text-accent">@washi/app</span>
                  <h3 className="text-[18px] font-semibold text-fg">零 DOM 移动原生原语层</h3>
                  <p className="text-[13.5px] leading-[22px] text-fg-secondary">
                    通过 WashiAppProvider 注入 React Native / Expo 原语组件，与 tokens.rn.ts 联动；CI 门禁确保绝不混入 react-dom 或浏览器样式。
                  </p>
                  <dl className="mt-2 divide-y divide-separator border-t border-separator text-[13px]">
                    <div className="flex justify-between py-2">
                      <dt className="text-fg-muted">原生规范</dt>
                      <dd className="text-fg">严格 ViewStyle / TextStyle 子集</dd>
                    </div>
                    <div className="flex justify-between py-2">
                      <dt className="text-fg-muted">触屏热区</dt>
                      <dd className="w-num text-fg">最小 44px（WCAG 2.5.5）</dd>
                    </div>
                    <div className="flex justify-between py-2">
                      <dt className="text-fg-muted">内置原语</dt>
                      <dd className="text-fg">MobileShell / SwipeCell / ActionSheet</dd>
                    </div>
                  </dl>
                </div>
              )}

              {activePlatform === "mini" && (
                <div className="flex flex-col gap-3">
                  <span className="font-mono text-[12px] text-accent">@washi/mini-app</span>
                  <h3 className="text-[18px] font-semibold text-fg">Taro 4 与原生 WXSS 小程序套件</h3>
                  <p className="text-[13.5px] leading-[22px] text-fg-secondary">
                    同步构建纯 tokens.wxss 与 mini-app.wxss，内置胶囊导航、公告条、核销码卡片、SKU 结算条与地区级联选择。
                  </p>
                  <dl className="mt-2 divide-y divide-separator border-t border-separator text-[13px]">
                    <div className="flex justify-between py-2">
                      <dt className="text-fg-muted">样式兼容</dt>
                      <dd className="text-fg">纯 page 变量与 Flex 布局</dd>
                    </div>
                    <div className="flex justify-between py-2">
                      <dt className="text-fg-muted">二维码内核</dt>
                      <dd className="text-fg">ISO-18004 纯 TS（@washi/core）</dd>
                    </div>
                    <div className="flex justify-between py-2">
                      <dt className="text-fg-muted">政务小程序</dt>
                      <dd className="text-fg">内置「随申掌办」实战模板</dd>
                    </div>
                  </dl>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  variant="secondary"
                  size="sm"
                  onPress={() =>
                    onOpenComponents(
                      activePlatform === "pc"
                        ? "pc-workbench"
                        : activePlatform === "web"
                          ? "list-filter-bar"
                          : activePlatform === "app"
                            ? "app-mobile-kit"
                            : "mini-app-kit"
                    )
                  }
                >
                  <span>打开该端文档</span>
                  <ArrowRight className="size-3.5" />
                </Button>
                <Button variant="ghost" size="sm" onPress={onOpenTemplates}>
                  <span>查看关联模板</span>
                </Button>
              </div>
            </div>

            {/* Right 7 cols: Real Interactive Platform Specimen */}
            <div className="flex items-center justify-center lg:col-span-7">
              {activePlatform === "pc" && (
                <div className="w-specimen-sheet flex w-full max-w-[580px] flex-col overflow-hidden rounded-[12px]">
                  <WindowTitlebar
                    title="Washi Studio"
                    subtitle="Tauri Desktop"
                    onSearchClick={() => toast.info("按 ⌘K 可全局检索组件与模板")}
                  />
                  <div className="flex h-52">
                    <ActivityRail
                      activeId="files"
                      onChange={(id) => toast.info(`已切换活动视图：${id}`)}
                      items={[
                        { id: "files", label: "目录", icon: <Layers /> },
                        { id: "term", label: "终端", icon: <Terminal />, badge: 2 },
                        { id: "sec", label: "审计", icon: <ShieldCheck /> },
                      ]}
                    />
                    <SplitPane
                      className="flex-1"
                      defaultLeftPercent={36}
                      left={
                        <div className="flex flex-col gap-1.5 text-[12px] text-fg-secondary">
                          <div className="font-medium text-fg">packages/</div>
                          <div className="pl-2 font-mono text-[11.5px]">tokens / core</div>
                          <div className="pl-2 font-mono text-[11.5px] text-accent">web / pc</div>
                          <div className="pl-2 font-mono text-[11.5px]">app / mini-app</div>
                        </div>
                      }
                      right={
                        <div className="flex flex-col gap-1.5 font-mono text-[12px] text-fg">
                          <span className="text-fg-muted">// 左右拖拽中间分隔线体验分栏</span>
                          <span>export const radius = 8;</span>
                          <span>export const cardRadius = 14;</span>
                          <span className="text-success-fg">✓ 0 drift · WCAG 2.1 AA</span>
                        </div>
                      }
                    />
                  </div>
                  <StatusBar
                    statusLabel="Tauri 运行时就绪"
                    rightItems={["UTF-8", <ShortcutBadge key="k" keys={["⌘", "K"]} />]}
                  />
                </div>
              )}

              {activePlatform === "web" && (
                <div className="flex w-full max-w-[560px] flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-separator pb-2 text-[12.5px]">
                    <span className="font-medium text-fg">Element Plus 变量单源映射（零 JS）</span>
                    <span className="font-mono text-[11.5px] text-fg-muted">element-plus.css</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 font-mono text-[12px] sm:grid-cols-2">
                    <div className="rounded-[8px] border border-separator bg-surface px-3 py-2">
                      <div className="text-fg-muted">--el-color-primary</div>
                      <div className="mt-0.5 text-accent">var(--w-accent)</div>
                    </div>
                    <div className="rounded-[8px] border border-separator bg-surface px-3 py-2">
                      <div className="text-fg-muted">--el-bg-color-page</div>
                      <div className="mt-0.5 text-fg">var(--w-canvas)</div>
                    </div>
                    <div className="rounded-[8px] border border-separator bg-surface px-3 py-2">
                      <div className="text-fg-muted">--el-border-radius-base</div>
                      <div className="mt-0.5 text-fg">var(--w-radius-sm, 8px)</div>
                    </div>
                    <div className="rounded-[8px] border border-separator bg-surface px-3 py-2">
                      <div className="text-fg-muted">--el-box-shadow-light</div>
                      <div className="mt-0.5 text-fg">var(--w-shadow-paper)</div>
                    </div>
                  </div>
                  <p className="text-[12.5px] text-fg-secondary">
                    对存量 Vue 3 数据中台、政务系统，无需重写为 React，引入后即可同步切换和纸、瓷白、政务蓝与暗色外观。
                  </p>
                </div>
              )}

              {activePlatform === "app" && (
                <div className="w-full max-w-[360px]">
                  <MobileShell title="审批工作台" subtitle="Washi Native">
                    <SwipeCell
                      title="网关灰度扩容 · NO.402"
                      subtitle="点击展开审批操作"
                      actions={[
                        { id: "ok", label: "通过", tone: "accent", onPress: () => toast.success("已批准工单 NO.402") },
                        { id: "no", label: "驳回", tone: "danger", onPress: () => toast.warning("已驳回工单 NO.402") },
                      ]}
                    />
                    <ResultView
                      tone="success"
                      title="原生令牌校验通过"
                      description="已通过零 DOM 静态检查与安全区适配"
                      primaryActionLabel="完成归档"
                      onPrimaryAction={() => toast.success("已归档当前记录")}
                    />
                  </MobileShell>
                </div>
              )}

              {activePlatform === "mini" && (
                <div className="w-specimen-sheet flex w-full max-w-[360px] flex-col overflow-hidden rounded-[20px] bg-canvas">
                  <CapsuleNavbar title="鲜序优选" subtitle="Mini App · 180m" />
                  <div className="flex flex-col gap-2.5 p-3">
                    <NoticeBar text="门店自提免排队，到店出示核销码即可取餐" />
                    <PickupCodeCard
                      code="A042"
                      storeName="上海静安嘉里店 · 自提"
                      statusLabel="制作中"
                      etaText="预计 3 分钟后取餐"
                      onShowQr={() => toast.info("已展开 ISO-18004 核销二维码")}
                    />
                    <SkuActionBar
                      cartCount={2}
                      priceLabel="¥38.00"
                      onPrimaryPress={() => toast.success("已提交订单")}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ==================== 3. AI Tooling Index & Minimal Colophon ==================== */}
        <section
          aria-label="MCP 与工程规范索引"
          className="flex flex-col gap-6 border-t border-separator pt-12"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left 6 cols: Hairline Index of MCP Tools (replaces 3 equal icon cards) */}
            <div className="flex flex-col gap-4 lg:col-span-6">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="w-display-serif text-[24px] leading-[1.25] text-fg">
                  AI 协作工具链（MCP v0.4）
                </h2>
                {onOpenAiTooling && (
                  <button
                    type="button"
                    onClick={onOpenAiTooling}
                    className="inline-flex cursor-pointer items-center gap-1 text-[12.5px] font-medium text-accent hover:underline"
                  >
                    <span>完整接入文档</span>
                    <ArrowRight className="size-3.5" />
                  </button>
                )}
              </div>

              <p className="text-[13.5px] leading-[22px] text-fg-secondary">
                零依赖 stdio MCP Server 直接暴露实时组件源码、多端令牌与代码审计，配合 <span className="font-mono text-fg">SKILL.md</span> 与 <span className="font-mono text-fg">pnpm check:washi</span> 防止界面风格漂移。
              </p>

              <dl className="divide-y divide-separator border-y border-separator">
                {MCP_TOOLS_INDEX.map((tool) => (
                  <div
                    key={tool.name}
                    className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-12 sm:items-center sm:gap-3"
                  >
                    <dt className="font-mono text-[12px] font-medium text-fg sm:col-span-5">
                      {tool.name}
                    </dt>
                    <dd className="text-[12.5px] text-fg-secondary sm:col-span-7">
                      {tool.summary}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Right 6 cols: Direct MCP Config + Quick Navigation Links */}
            <div className="flex flex-col justify-between gap-4 lg:col-span-6">
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-fg">
                    客户端配置（Antigravity / Cursor / Claude Code）
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyMcp}
                    className="w-btn-secondary inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[12px] font-medium"
                  >
                    {copiedMcp ? <Check className="size-3.5 text-success-fg" /> : <Copy className="size-3.5" />}
                    <span>{copiedMcp ? "已复制" : "复制 JSON"}</span>
                  </button>
                </div>

                <pre className="overflow-x-auto rounded-[10px] border border-separator bg-surface p-4 font-mono text-[12px] leading-[20px] text-fg">
                  {MCP_CONFIG_JSON}
                </pre>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-separator pt-4 text-[13px]">
                <button
                  type="button"
                  onClick={() => onOpenComponents()}
                  className="inline-flex cursor-pointer items-center gap-1 font-medium text-fg hover:text-accent"
                >
                  <span>50 组交互组件</span>
                  <ArrowRight className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onOpenTemplates}
                  className="inline-flex cursor-pointer items-center gap-1 font-medium text-fg hover:text-accent"
                >
                  <span>54 套全端模板</span>
                  <ArrowRight className="size-3.5" />
                </button>
                {onOpenFoundations && (
                  <button
                    type="button"
                    onClick={onOpenFoundations}
                    className="inline-flex cursor-pointer items-center gap-1 font-medium text-fg hover:text-accent"
                  >
                    <span>DESIGN.md 规范</span>
                    <ArrowRight className="size-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Minimal Colophon */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-separator pt-6 text-[12px] text-fg-muted">
          <span className="font-medium text-fg-secondary">Washi（和纸）UI · v2.3</span>
          <span>和纸 / 瓷白 / 政务蓝 · React / Vue 3 / Tauri / RN / Mini App · WCAG 2.1 AA</span>
        </footer>
      </div>
    </div>
  );
}
