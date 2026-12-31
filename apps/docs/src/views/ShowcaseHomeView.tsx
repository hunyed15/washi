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
  Alert,
  Button,
  Checkbox,
  Chip,
  DataTable,
  Input,
  Pagination,
  Segment,
  Select,
  StatusDot,
  Switch,
  TreeView,
  cn,
  toast,
  type DataTableColumn,
  type TreeNodeData,
} from "@washi/web/core";
import { ActivityRail, ShortcutBadge, SplitPane, StatusBar, WindowTitlebar } from "@washi/pc";
import { MobileShell, ResultView, SwipeCell } from "@washi/app";
import { CapsuleNavbar, NoticeBar, PickupCodeCard, SkuActionBar } from "@washi/mini-app";
import { useState } from "react";

export interface ShowcaseHomeViewProps {
  onOpenComponents: (componentId?: string) => void;
  onOpenTemplates: () => void;
  onOpenFoundations?: () => void;
  onOpenAiTooling?: () => void;
}

interface TaskRow {
  id: string;
  name: string;
  engine: string;
  owner: string;
  status: "running" | "warning" | "idle";
  rowsPerSec: number;
  schedule: string;
}

const SAMPLE_ROWS: TaskRow[] = [
  {
    id: "job-01",
    name: "订单增量同步",
    engine: "SeaTunnel",
    owner: "陈思远",
    status: "running",
    rowsPerSec: 18420,
    schedule: "每 15 分钟",
  },
  {
    id: "job-02",
    name: "指标日汇总计算",
    engine: "Spark SQL",
    owner: "林可欣",
    status: "running",
    rowsPerSec: 12650,
    schedule: "每日 01:30",
  },
  {
    id: "job-03",
    name: "元数据血缘扫描",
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

const TREE_NODES: TreeNodeData[] = [
  {
    id: "root",
    label: "权限菜单",
    locked: true,
    children: [
      {
        id: "data-std",
        label: "数据标准",
        children: [
          { id: "dict", label: "码表与数据元" },
          { id: "model", label: "规范建模发布" },
        ],
      },
      {
        id: "ops",
        label: "开发与调度",
        badge: 14,
        children: [
          { id: "sync", label: "离线同步配置" },
          { id: "audit", label: "审计日志导出" },
        ],
      },
    ],
  },
];

const CODE_TABS = {
  react: {
    label: "React 19",
    code: `import "@washi/web/styles.css";\nimport { Button, Input, DataTable, TreeView } from "@washi/web/core";`,
  },
  vue: {
    label: "Vue 3 / Element Plus",
    code: `import "element-plus/dist/index.css";\nimport "@washi/tokens/theme.css";\nimport "@washi/tokens/element-plus.css";`,
  },
  mini: {
    label: "Taro / 小程序",
    code: `import "@washi/tokens/wxss";\nimport { WashiMiniProvider, CapsuleNavbar, PickupCodeCard } from "@washi/mini-app";`,
  },
  mcp: {
    label: "CLI / MCP",
    code: `pnpm washi:add web --to src/washi\npnpm mcp`,
  },
} as const;

const MCP_TOOLS = [
  { name: "washi_list_modules", desc: "6 个跨端模组与 16 套旗舰模板索引" },
  { name: "washi_search_components", desc: "按关键词、终端与业务域检索" },
  { name: "washi_get_source", desc: "读取任意组件或模板最新源码" },
  { name: "washi_get_tokens", desc: "导出 json / css / element-plus / wxss / rn" },
  { name: "washi_get_guidelines", desc: "返回 DESIGN.md 与 SKILL.md 护栏" },
  { name: "washi_audit_code", desc: "静态拦截色值漂移与跨端污染" },
];

const MCP_JSON = `{
  "mcpServers": {
    "washi-ui": {
      "command": "node",
      "args": ["<path-to-washi>/packages/mcp-server/src/index.mjs"]
    }
  }
}`;

export function ShowcaseHomeView({
  onOpenComponents,
  onOpenTemplates,
  onOpenFoundations,
  onOpenAiTooling,
}: ShowcaseHomeViewProps) {
  const [codeTab, setCodeTab] = useState<keyof typeof CODE_TABS>("react");
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedMcp, setCopiedMcp] = useState(false);

  // Interactive control demos
  const [envValue, setEnvValue] = useState("prod");
  const [autoDeploy, setAutoDeploy] = useState(true);
  const [auditLog, setAuditLog] = useState(true);
  const [projectName, setProjectName] = useState("gateway-api");

  // Interactive data & state demos
  const [tableState, setTableState] = useState<"ready" | "loading" | "error">("ready");
  const [selectedRows, setSelectedRows] = useState<string[]>(["job-01"]);
  const [checkedPerms, setCheckedPerms] = useState<string[]>(["dict", "sync"]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [activePlatform, setActivePlatform] = useState<"pc" | "app" | "mini">("pc");

  const columns: Array<DataTableColumn<TaskRow>> = [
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

  const copyCode = () => {
    navigator.clipboard?.writeText(CODE_TABS[codeTab].code).catch(() => {});
    setCopiedCode(true);
    toast.success(`已复制 ${CODE_TABS[codeTab].label} 引入代码`);
    window.setTimeout(() => setCopiedCode(false), 1500);
  };

  const copyMcp = () => {
    navigator.clipboard?.writeText(MCP_JSON).catch(() => {});
    setCopiedMcp(true);
    toast.success("已复制 MCP 配置");
    window.setTimeout(() => setCopiedMcp(false), 1500);
  };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas">
      {/* ==================== 1. Clean Pure-White Opening Header ==================== */}
      <div className="border-b border-border bg-surface">
        <div className="mx-auto grid w-full max-w-[1240px] grid-cols-1 items-end gap-10 px-5 py-12 md:px-8 md:py-16 lg:grid-cols-12">
          <div className="flex flex-col gap-5 lg:col-span-7">
            <h1 className="text-[34px] font-semibold leading-[1.15] tracking-[-0.028em] text-fg sm:text-[42px]">
              跨端企业级 UI 组件系统
            </h1>
            <p className="max-w-[50ch] text-[15px] leading-[24px] text-fg-secondary">
              面向 React 19、Vue 3、桌面端、移动 App 与小程序的统一令牌与组件底座，内置 AST MCP 与防漂移规范。
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Button variant="primary" size="md" onPress={() => onOpenComponents()}>
                <span>浏览组件库</span>
                <ArrowRight className="w-nudge-arrow size-4" />
              </Button>
              <Button variant="secondary" size="md" onPress={onOpenTemplates}>
                <span>26 套商用模板</span>
              </Button>
              {onOpenAiTooling && (
                <Button variant="ghost" size="md" onPress={onOpenAiTooling}>
                  <span>MCP &amp; Skill</span>
                </Button>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="选择接入方式">
                {(Object.keys(CODE_TABS) as Array<keyof typeof CODE_TABS>).map((k) => (
                  <button
                    key={k}
                    type="button"
                    role="tab"
                    aria-selected={codeTab === k}
                    onClick={() => setCodeTab(k)}
                    className={cn(
                      "cursor-pointer rounded-[var(--w-radius-sm)] px-2.5 py-1 text-[12px] font-medium transition-colors",
                      codeTab === k
                        ? "bg-surface-muted text-fg"
                        : "text-fg-muted hover:text-fg"
                    )}
                  >
                    {CODE_TABS[k].label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={copyCode}
                className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-[var(--w-radius-sm)] px-2 text-[12px] font-medium text-fg-secondary transition-colors hover:bg-surface-muted hover:text-fg"
              >
                {copiedCode ? <Check className="size-3.5 text-success-fg" /> : <Copy className="size-3.5" />}
                <span>{copiedCode ? "已复制" : "复制"}</span>
              </button>
            </div>
            <pre className="overflow-x-auto rounded-[var(--w-radius-lg)] border border-border bg-canvas px-4 py-3.5 font-mono text-[12px] leading-[19px] text-fg">
              {CODE_TABS[codeTab].code}
            </pre>
          </div>
        </div>
      </div>

      {/* ==================== 2. Live Component Craft Playground (Core Controls + Data) ==================== */}
      <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-16 px-5 py-12 md:px-8 md:py-16">
        {/* Core Controls Row */}
        <section aria-label="基础交互组件实操" className="flex flex-col gap-5">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-fg">
              基础控件与表单质感
            </h2>
            <button
              type="button"
              onClick={() => onOpenComponents("button")}
              className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-medium text-accent-soft-fg hover:underline"
            >
              <span>全部基础控件</span>
              <ArrowRight className="w-nudge-arrow size-3.5" />
            </button>
          </div>

          <div className="w-specimen-sheet grid grid-cols-1 divide-y divide-border rounded-[var(--w-radius-lg)] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Buttons, StatusDots & Neutral Chips */}
            <div className="flex flex-col justify-between gap-6 p-6 lg:col-span-5">
              <div className="flex flex-col gap-4">
                <div className="text-[12.5px] font-medium text-fg-muted">按钮层级与克制状态指示</div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button variant="primary" size="sm" onPress={() => toast.success("已触发主操作")}>
                    主要操作
                  </Button>
                  <Button variant="ink" size="sm" onPress={() => toast.info("已触发深墨按钮")}>
                    深色确认
                  </Button>
                  <Button variant="secondary" size="sm" onPress={() => toast.info("已触发次按钮")}>
                    次要操作
                  </Button>
                  <Button variant="ghost" size="sm">
                    文字按钮
                  </Button>
                  <Button variant="danger" size="sm" onPress={() => toast.warning("危险操作应配合二次确认")}>
                    删除
                  </Button>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <StatusDot tone="success" label="运行中" live />
                  <StatusDot tone="accent" label="部署中" />
                  <StatusDot tone="warning" label="延迟预警" />
                  <StatusDot tone="danger" label="异常中断" />
                  <Chip tone="neutral" size="xs">v3.1</Chip>
                </div>
              </div>

              <Alert
                tone="info"
                className="rounded-[var(--w-radius-md)] border border-border bg-canvas shadow-none"
                title="明暗同步与紧凑密度"
                description="右上角可一键切换浅/暗色与 32px 紧凑密度。"
              />
            </div>

            {/* Real Form Controls */}
            <div className="flex flex-col gap-4 p-5 lg:col-span-4">
              <div className="text-[12.5px] font-medium text-fg-muted">表单输入与选择器</div>
              <Input
                label="服务名称"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                description="仅支持小写字母、数字与连字符"
              />
              <Select
                label="发布环境"
                value={envValue}
                onChange={setEnvValue}
                options={[
                  { value: "prod", label: "生产集群（ap-east-1）" },
                  { value: "staging", label: "预发验证（staging）" },
                  { value: "dev", label: "开发联调（dev）" },
                ]}
              />
              <div className="flex flex-wrap items-center gap-5 pt-1">
                <Switch checked={autoDeploy} onChange={setAutoDeploy} label="自动灰度发布" />
                <Checkbox checked={auditLog} onChange={setAuditLog} label="记录审计日志" />
              </div>
            </div>

            {/* Tri-State TreeView */}
            <div className="flex flex-col gap-3 p-5 lg:col-span-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12.5px] font-medium text-fg-muted">
                  三态权限树（已选 <span className="w-num text-fg">{checkedPerms.length}</span>）
                </span>
                <button
                  type="button"
                  onClick={() => onOpenComponents("tree-chart")}
                  className="cursor-pointer text-[12px] font-medium text-accent-soft-fg hover:underline"
                >
                  文档
                </button>
              </div>
              <TreeView
                checkable
                checkedIds={checkedPerms}
                onCheckedChange={(ids) => setCheckedPerms(ids)}
                defaultExpandedIds={["root", "data-std", "ops"]}
                nodes={TREE_NODES}
              />
            </div>
          </div>
        </section>

        {/* Enterprise DataTable with Live 7-State Testing */}
        <section aria-label="企业数据表格与状态闭环" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-fg">
                数据表格与 7 态边界闭环
              </h2>
              <p className="mt-0.5 text-[13px] text-fg-secondary">
                支持检索清空、列显隐、排序、批量操作、骨架屏加载与非破坏性错误重试。
              </p>
            </div>
            <Segment
              size="xs"
              ariaLabel="切换表格状态"
              value={tableState}
              onChange={setTableState}
              options={[
                { value: "ready", label: "正常数据" },
                { value: "loading", label: "骨架加载" },
                { value: "error", label: "异常恢复" },
              ]}
            />
          </div>

          <div className="w-specimen-sheet flex flex-col gap-4 rounded-[14px] p-4 md:p-5">
            <DataTable
              flat
              rows={SAMPLE_ROWS}
              columns={columns}
              getRowId={(r) => r.id}
              searchable
              searchPlaceholder="搜索任务名称、引擎或责任人…"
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
                  onPress={() => toast.success(`已触发 ${selectedRows.length} 项任务重跑`)}
                >
                  <ArrowRotateLeft className="size-3" />
                  <span>批量重跑</span>
                </Button>
              }
              columnToggle
              loading={tableState === "loading"}
              loadingRows={4}
              error={
                tableState === "error"
                  ? "与调度节点 gateway-east-02 连接超时（504），当前筛选条件已保留。"
                  : null
              }
              onRetry={() => {
                setTableState("ready");
                toast.success("已恢复正常数据连接");
              }}
            />

            <Pagination
              size="sm"
              page={page}
              totalPages={12}
              totalItems={236}
              pageSize={pageSize}
              onPageSizeChange={(next) => {
                setPageSize(next);
                setPage(1);
              }}
              showQuickJumper
              onChange={setPage}
            />
          </div>
        </section>

        {/* Cross-Platform Runtime Specimens */}
        <section aria-label="多端物理隔离模组" className="flex flex-col gap-5 border-t border-separator pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-fg">
                多端物理隔离模组
              </h2>
              <p className="mt-0.5 text-[13px] text-fg-secondary">
                Tauri 桌面、React Native 与 Taro / WXSS 小程序共享同一份令牌和零 DOM 核心逻辑。
              </p>
            </div>
            <Segment
              size="sm"
              ariaLabel="选择终端演示"
              value={activePlatform}
              onChange={setActivePlatform}
              options={[
                { value: "pc", label: "桌面 PC" },
                { value: "app", label: "移动 App" },
                { value: "mini", label: "Mini App" },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div className="flex flex-col gap-4 lg:col-span-5">
              {activePlatform === "pc" && (
                <>
                  <span className="font-mono text-[12px] text-accent-soft-fg">@washi/pc</span>
                  <h3 className="text-[16px] font-semibold text-fg">Tauri / Electron 桌面工作台</h3>
                  <p className="text-[13.5px] leading-[22px] text-fg-secondary">
                    无边框拖拽标题栏、左侧活动栏、指针可调分栏、右键上下文菜单与紧凑密度。拖拽右侧分隔线可直接体验。
                  </p>
                </>
              )}
              {activePlatform === "app" && (
                <>
                  <span className="font-mono text-[12px] text-accent-soft-fg">@washi/app</span>
                  <h3 className="text-[16px] font-semibold text-fg">零 DOM 移动原生原语层</h3>
                  <p className="text-[13.5px] leading-[22px] text-fg-secondary">
                    通过 WashiAppProvider 注入 React Native 原语，CI 门禁隔离 react-dom 与 Web 样式，触屏最小热区 44px。
                  </p>
                </>
              )}
              {activePlatform === "mini" && (
                <>
                  <span className="font-mono text-[12px] text-accent-soft-fg">@washi/mini-app</span>
                  <h3 className="text-[16px] font-semibold text-fg">Taro 4 与纯 WXSS 小程序套件</h3>
                  <p className="text-[13.5px] leading-[22px] text-fg-secondary">
                    同步导出 tokens.wxss 与 mini-app.wxss，内置胶囊导航、公告条、ISO 二维码核销卡与 SKU 结算条。
                  </p>
                </>
              )}
              <div className="flex items-center gap-2 pt-1">
                <Button
                  variant="secondary"
                  size="sm"
                  onPress={() =>
                    onOpenComponents(
                      activePlatform === "pc"
                        ? "pc-workbench"
                        : activePlatform === "app"
                          ? "app-mobile-kit"
                          : "mini-app-kit"
                    )
                  }
                >
                  <span>查看模组文档</span>
                  <ArrowRight className="w-nudge-arrow size-3.5" />
                </Button>
                <Button variant="ghost" size="sm" onPress={onOpenTemplates}>
                  <span>对应模板</span>
                </Button>
              </div>
            </div>

            <div className="flex justify-center lg:col-span-7">
              {activePlatform === "pc" && (
                <div className="w-specimen-sheet flex w-full max-w-[600px] flex-col overflow-hidden rounded-[12px]">
                  <WindowTitlebar
                    title="Washi Studio"
                    subtitle="Tauri"
                    onSearchClick={() => toast.info("按 ⌘K 可全局检索组件与模板")}
                  />
                  <div className="flex h-48">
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
                          <div className="pl-2 font-mono text-[11.5px] text-accent-soft-fg">web / pc</div>
                          <div className="pl-2 font-mono text-[11.5px]">app / mini-app</div>
                        </div>
                      }
                      right={
                        <div className="flex flex-col gap-1.5 font-mono text-[12px] text-fg">
                          <span className="text-fg-muted">// 左右拖拽分隔线实时调宽</span>
                          <span>export const radius = 8;</span>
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

              {activePlatform === "app" && (
                <div className="w-full max-w-[360px]">
                  <MobileShell title="审批工作台" subtitle="Washi Native">
                    <SwipeCell
                      title="网关灰度扩容 · NO.402"
                      subtitle="点击展开快捷操作"
                      actions={[
                        { id: "ok", label: "通过", tone: "accent", onPress: () => toast.success("已批准") },
                        { id: "no", label: "驳回", tone: "danger", onPress: () => toast.warning("已驳回") },
                      ]}
                    />
                    <ResultView
                      tone="success"
                      title="原生令牌校验通过"
                      description="已通过零 DOM 静态检查与安全区适配"
                      primaryActionLabel="完成归档"
                      onPrimaryAction={() => toast.success("已归档")}
                    />
                  </MobileShell>
                </div>
              )}

              {activePlatform === "mini" && (
                <div className="w-specimen-sheet flex w-full max-w-[360px] flex-col overflow-hidden rounded-[20px] bg-canvas">
                  <CapsuleNavbar title="鲜序优选" subtitle="Mini App" />
                  <div className="flex flex-col gap-2.5 p-3">
                    <NoticeBar text="门店自提免排队，到店出示核销码即可取餐" />
                    <PickupCodeCard
                      code="A042"
                      storeName="上海静安嘉里店 · 自提"
                      statusLabel="制作中"
                      etaText="预计 3 分钟后取餐"
                      onShowQr={() => toast.info("已展开 ISO-18004 核销码")}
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

        {/* AI Tooling: MCP & Skill */}
        <section aria-label="MCP 与工程规范" className="grid grid-cols-1 gap-8 border-t border-separator pt-10 lg:grid-cols-12">
          <div className="flex flex-col gap-3 lg:col-span-6">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-[18px] font-semibold tracking-[-0.015em] text-fg">
                AI 编程工具链（MCP v1.0.0 &amp; Skill）
              </h2>
              {onOpenAiTooling && (
                <button
                  type="button"
                  onClick={onOpenAiTooling}
                  className="inline-flex cursor-pointer items-center gap-1 text-[12.5px] font-medium text-accent-soft-fg hover:underline"
                >
                  <span>接入文档</span>
                  <ArrowRight className="w-nudge-arrow size-3.5" />
                </button>
              )}
            </div>
            <dl className="divide-y divide-separator border-y border-separator">
              {MCP_TOOLS.map((t) => (
                <div key={t.name} className="grid grid-cols-1 gap-1 py-2 sm:grid-cols-12 sm:items-center sm:gap-3">
                  <dt className="font-mono text-[12px] font-medium text-fg sm:col-span-5">{t.name}</dt>
                  <dd className="text-[12.5px] text-fg-secondary sm:col-span-7">{t.desc}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex flex-col justify-between gap-4 lg:col-span-6">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-fg">MCP 客户端配置</span>
                <button
                  type="button"
                  onClick={copyMcp}
                  className="w-btn-secondary inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[12px] font-medium"
                >
                  {copiedMcp ? <Check className="size-3.5 text-success-fg" /> : <Copy className="size-3.5" />}
                  <span>{copiedMcp ? "已复制" : "复制 JSON"}</span>
                </button>
              </div>
              <pre className="overflow-x-auto rounded-[10px] border border-separator bg-surface p-4 font-mono text-[12px] leading-[19px] text-fg">
                {MCP_JSON}
              </pre>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-separator pt-4 text-[12px] text-fg-muted">
              <span>Washi UI · v3.0 · WCAG 2.1 AA</span>
              {onOpenFoundations && (
                <button
                  type="button"
                  onClick={onOpenFoundations}
                  className="cursor-pointer font-medium text-fg-secondary hover:text-fg"
                >
                  查看 DESIGN.md 与令牌表
                </button>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
