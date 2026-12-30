import { useMemo, useState } from "react";
import {
  Briefcase,
  CreditCard,
  Key,
  Layers,
  ListCheck,
  Lock,
  Magnifier,
  Persons,
  Plus,
  Receipt,
  TrashBin,
} from "@gravity-ui/icons";
import {
  Alert,
  AlertDialog,
  Button,
  Chip,
  CommandDialog,
  CopyButton,
  DataTable,
  Descriptions,
  Dialog,
  Drawer,
  FacetedFilter,
  FormField,
  InlineEdit,
  Input,
  KanbanBoard,
  MultiSelect,
  SearchField,
  Segment,
  Select,
  Switch,
  Textarea,
  Timeline,
  cn,
  toast,
  type CommandItem,
  type DataTableColumn,
  type KanbanColumn,
} from "@washi/web/core";
import { AreaChartCard, CategoryBar } from "@washi/web/charts";
import { ConsoleShell } from "./TemplateShell";

/* ==========================================================================
 * 5. saas-issue-tracker · Linearis · 敏捷研发与工单协作 SaaS
 * ========================================================================== */

type IssueStatus = "backlog" | "progress" | "review" | "done";
type IssuePriority = "urgent" | "high" | "medium" | "low";

interface IssueItem {
  id: string;
  key: string;
  title: string;
  status: IssueStatus;
  priority: IssuePriority;
  label: string;
  assignee: string;
  updatedAt: string;
  comments: Array<{ id: string; author: string; time: string; body: string }>;
}

const INITIAL_ISSUES: IssueItem[] = [
  {
    id: "i-1",
    key: "LIN-482",
    title: "升级流式 SSE 断线重连与游标断点续传",
    status: "progress",
    priority: "urgent",
    label: "Core",
    assignee: "陈知远",
    updatedAt: "12 分钟前",
    comments: [
      { id: "c1", author: "陈知远", time: "08:30", body: "已补充 Last-Event-ID 头部与指数退避重试，正在压测 500 并发连接。" },
    ],
  },
  {
    id: "i-2",
    key: "LIN-485",
    title: "优化暗色主题下拉菜单键盘焦点环对比度",
    status: "review",
    priority: "high",
    label: "Design System",
    assignee: "周予安",
    updatedAt: "38 分钟前",
    comments: [
      { id: "c2", author: "周予安", time: "08:05", body: "已切换至 :focus-visible outline，所有色板对比度均超过 4.5:1。" },
    ],
  },
  {
    id: "i-3",
    key: "LIN-489",
    title: "租户导出审计报表增加国密 SM4 脱敏开关",
    status: "backlog",
    priority: "high",
    label: "Security",
    assignee: "苏静怡",
    updatedAt: "2 小时前",
    comments: [],
  },
  {
    id: "i-4",
    key: "LIN-491",
    title: "看板跨列拖拽后同步乐观更新顺序索引",
    status: "progress",
    priority: "medium",
    label: "Frontend",
    assignee: "林书瑶",
    updatedAt: "3 小时前",
    comments: [],
  },
  {
    id: "i-5",
    key: "LIN-476",
    title: "W3C DTCG 令牌输出过滤非颜色阴影字段",
    status: "done",
    priority: "medium",
    label: "Design System",
    assignee: "周予安",
    updatedAt: "昨日",
    comments: [],
  },
  {
    id: "i-6",
    key: "LIN-493",
    title: "补充 Webhook 失败死信队列手工重放入口",
    status: "backlog",
    priority: "low",
    label: "Platform",
    assignee: "许明哲",
    updatedAt: "昨日",
    comments: [],
  },
  {
    id: "i-7",
    key: "LIN-495",
    title: "支持批量导入 Jira CSV 并自动映射迭代周期",
    status: "backlog",
    priority: "medium",
    label: "Platform",
    assignee: "林书瑶",
    updatedAt: "昨日",
    comments: [],
  },
  {
    id: "i-8",
    key: "LIN-488",
    title: "工作区成员权限变更同步写入实时审计流",
    status: "progress",
    priority: "high",
    label: "Security",
    assignee: "苏静怡",
    updatedAt: "45 分钟前",
    comments: [],
  },
  {
    id: "i-9",
    key: "LIN-484",
    title: "修复 Safari 下虚拟滚动表格横向粘性列抖动",
    status: "review",
    priority: "medium",
    label: "Frontend",
    assignee: "林书瑶",
    updatedAt: "1 小时前",
    comments: [],
  },
  {
    id: "i-10",
    key: "LIN-471",
    title: "重构键盘快捷键引擎支持多序列按键组合",
    status: "done",
    priority: "high",
    label: "Core",
    assignee: "陈知远",
    updatedAt: "2 天前",
    comments: [],
  },
];

const STATUS_META: Record<IssueStatus, { label: string; tone: "neutral" | "accent" | "warning" | "success" }> = {
  backlog: { label: "待规划", tone: "neutral" },
  progress: { label: "开发中", tone: "accent" },
  review: { label: "待评审", tone: "warning" },
  done: { label: "已发布", tone: "success" },
};

const PRIORITY_META: Record<IssuePriority, { label: string; tone: "danger" | "warning" | "accent" | "neutral" }> = {
  urgent: { label: "紧急", tone: "danger" },
  high: { label: "高", tone: "warning" },
  medium: { label: "中", tone: "accent" },
  low: { label: "低", tone: "neutral" },
};

export function SaasIssueTrackerView({ isThumb = false }: { isThumb?: boolean }) {
  const [nav, setNav] = useState("sprint");
  const [viewMode, setViewMode] = useState<"board" | "list">("board");
  const [issues, setIssues] = useState<IssueItem[]>(INITIAL_ISSUES);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<string[]>([]);
  const [labelFilter, setLabelFilter] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  // Create Issue Dialog state
  const [draftTitle, setDraftTitle] = useState("");
  const [draftPriority, setDraftPriority] = useState<IssuePriority>("high");
  const [draftLabel, setDraftLabel] = useState("Core");

  const filteredIssues = useMemo(() => {
    const q = search.trim().toLowerCase();
    return issues.filter((it) => {
      if (nav === "inbox" && it.status !== "backlog") return false;
      if (priorityFilter.length > 0 && !priorityFilter.includes(it.priority)) return false;
      if (labelFilter.length > 0 && !labelFilter.includes(it.label)) return false;
      if (!q) return true;
      return (
        it.title.toLowerCase().includes(q) ||
        it.key.toLowerCase().includes(q) ||
        it.assignee.toLowerCase().includes(q)
      );
    });
  }, [issues, nav, priorityFilter, labelFilter, search]);

  const activeIssue = useMemo(
    () => issues.find((it) => it.id === activeId) ?? null,
    [issues, activeId]
  );

  const kanbanColumns: KanbanColumn[] = useMemo(() => {
    const order: IssueStatus[] = ["backlog", "progress", "review", "done"];
    return order.map((st) => ({
      id: st,
      title: STATUS_META[st].label,
      tasks: filteredIssues
        .filter((it) => it.status === st)
        .map((it) => ({
          id: it.id,
          title: `${it.key} · ${it.title}`,
          tag: it.label,
          priority: it.priority === "urgent" ? "high" : it.priority,
          assignee: it.assignee,
        })),
    }));
  }, [filteredIssues]);

  const handleMoveTask = (taskId: string, _from: string, toCol: string) => {
    const nextStatus = toCol as IssueStatus;
    setIssues((prev) =>
      prev.map((it) => (it.id === taskId ? { ...it, status: nextStatus, updatedAt: "刚刚" } : it))
    );
    toast.info(`已移至「${STATUS_META[nextStatus].label}」`);
  };

  const handleCreateIssue = () => {
    if (!draftTitle.trim()) return;
    const nextNum = 494 + issues.length;
    const created: IssueItem = {
      id: `i-${Date.now()}`,
      key: `LIN-${nextNum}`,
      title: draftTitle.trim(),
      status: "backlog",
      priority: draftPriority,
      label: draftLabel,
      assignee: "周予安",
      updatedAt: "刚刚",
      comments: [],
    };
    setIssues((prev) => [created, ...prev]);
    setDraftTitle("");
    setCreateOpen(false);
    toast.success(`已新建议题 ${created.key}`);
  };

  const handleAppendComment = () => {
    if (!activeIssue || !commentText.trim()) return;
    setIssues((prev) =>
      prev.map((it) =>
        it.id === activeIssue.id
          ? {
              ...it,
              comments: [
                ...it.comments,
                { id: `cm-${Date.now()}`, author: "周予安", time: "刚刚", body: commentText.trim() },
              ],
            }
          : it
      )
    );
    setCommentText("");
    toast.success("已发布评论");
  };

  const listCols: DataTableColumn<IssueItem>[] = [
    {
      key: "key",
      header: "编号",
      render: (r) => <span className="font-mono text-[12px] text-fg-muted">{r.key}</span>,
    },
    {
      key: "title",
      header: "议题标题",
      sortValue: (r) => r.title,
      render: (r) => (
        <button
          type="button"
          onClick={() => setActiveId(r.id)}
          className="cursor-pointer text-left font-medium text-fg hover:text-accent"
        >
          {r.title}
        </button>
      ),
    },
    {
      key: "status",
      header: "状态",
      render: (r) => (
        <Chip tone={STATUS_META[r.status].tone} size="xs">
          {STATUS_META[r.status].label}
        </Chip>
      ),
    },
    {
      key: "priority",
      header: "优先级",
      render: (r) => (
        <Chip tone={PRIORITY_META[r.priority].tone} size="xs">
          {PRIORITY_META[r.priority].label}
        </Chip>
      ),
    },
    { key: "label", header: "模块", render: (r) => <Chip tone="neutral" size="xs">{r.label}</Chip> },
    { key: "assignee", header: "负责人", render: (r) => <span className="text-fg-secondary">{r.assignee}</span> },
    { key: "updatedAt", header: "更新", align: "right", render: (r) => <span className="w-num text-[12px] text-fg-muted">{r.updatedAt}</span> },
  ];

  const commandItems: CommandItem[] = useMemo(
    () =>
      issues.map((it) => ({
        id: it.id,
        group: STATUS_META[it.status].label,
        label: `${it.key} · ${it.title}`,
        hint: it.assignee,
        onSelect: () => setActiveId(it.id),
      })),
    [issues]
  );

  const doneCount = issues.filter((i) => i.status === "done").length;
  const sprintPct = Math.round((doneCount / Math.max(1, issues.length)) * 100);

  return (
    <ConsoleShell
      variant="obsidian-rail"
      brand={
        <span className="flex items-center gap-2">
          <span className="inline-flex size-6 items-center justify-center rounded-[6px] bg-fg text-surface">
            <ListCheck className="size-3.5" />
          </span>
          <span>Linearis</span>
        </span>
      }
      brandBadge="Sprint 24"
      sidebarWidth="w-[196px]"
      sidebarItems={[
        { id: "sprint", label: "当前迭代", icon: <Layers />, badge: issues.length, group: "研发协作" },
        { id: "inbox", label: "待规划收件箱", icon: <ListCheck />, badge: issues.filter((i) => i.status === "backlog").length, group: "研发协作" },
      ]}
      sidebarFooter={
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span>Sprint 24 燃尽进度</span>
            <span className="w-num font-medium text-accent-fg">{sprintPct}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-accent-fg/15">
            <div className="h-full rounded-full bg-accent" style={{ width: `${sprintPct}%` }} />
          </div>
        </div>
      }
      activeNav={nav}
      onNavChange={setNav}
      headerLeft={
        <Segment
          size="sm"
          value={viewMode}
          onChange={(v) => setViewMode(v as typeof viewMode)}
          options={[
            { value: "board", label: "拖拽看板" },
            { value: "list", label: "高密列表" },
          ]}
        />
      }
      headerRight={
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="xs" onPress={() => setCmdOpen(true)}>
            <Magnifier className="size-3.5" />
            <span>速跳</span>
            <kbd className="rounded-[4px] bg-fill px-1 font-mono text-[10px] text-fg-muted">⌘K</kbd>
          </Button>
          <Button variant="primary" size="xs" onPress={() => setCreateOpen(true)}>
            <Plus className="size-3.5" />
            <span>新建议题</span>
          </Button>
        </div>
      }
      statusLeft={<span className="w-num">Sprint 24 · 已发布 {issues.filter((i) => i.status === "done").length}/{issues.length}</span>}
      statusRight={<span>支持拖拽换列与原地编辑标题</span>}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-52">
              <SearchField
                size="sm"
                value={search}
                onChange={setSearch}
                placeholder="检索编号、标题或负责人…"
              />
            </div>
            <FacetedFilter
              title="优先级"
              selected={priorityFilter}
              onChange={setPriorityFilter}
              options={[
                { value: "urgent", label: "紧急" },
                { value: "high", label: "高" },
                { value: "medium", label: "中" },
                { value: "low", label: "低" },
              ]}
            />
            <FacetedFilter
              title="模块"
              selected={labelFilter}
              onChange={setLabelFilter}
              options={[
                { value: "Core", label: "Core" },
                { value: "Design System", label: "Design System" },
                { value: "Security", label: "Security" },
                { value: "Frontend", label: "Frontend" },
                { value: "Platform", label: "Platform" },
              ]}
            />
          </div>
          <span className="w-num text-[12px] text-fg-muted">
            匹配 {filteredIssues.length} 项议题
          </span>
        </div>

        {viewMode === "board" ? (
          <KanbanBoard
            columns={kanbanColumns}
            onMoveTask={handleMoveTask}
            onTaskClick={(taskId) => setActiveId(taskId)}
          />
        ) : (
          <DataTable
            rows={filteredIssues}
            columns={listCols}
            getRowId={(r) => r.id}
          />
        )}
      </div>

      {/* Issue Inspector Drawer with InlineEdit + Live Comments */}
      <Drawer
        open={Boolean(activeIssue)}
        onClose={() => setActiveId(null)}
        title={activeIssue?.key ?? ""}
        description="点击标题可原地修改，所有状态实时同步看板"
        footer={
          activeIssue && (
            <div className="flex w-full items-center justify-between">
              <CopyButton value={activeIssue.key} showLabel label="复制编号" />
              <Button variant="secondary" size="sm" onPress={() => setActiveId(null)}>
                关闭
              </Button>
            </div>
          )
        }
      >
        {activeIssue && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-[11.5px] text-fg-muted">议题标题（点击原地编辑）</span>
              <InlineEdit
                value={activeIssue.title}
                onSave={(next) => {
                  setIssues((prev) =>
                    prev.map((it) => (it.id === activeIssue.id ? { ...it, title: next, updatedAt: "刚刚" } : it))
                  );
                  toast.success("已更新议题标题");
                }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Select
                size="sm"
                label="当前状态"
                value={activeIssue.status}
                onChange={(v) =>
                  setIssues((prev) =>
                    prev.map((it) => (it.id === activeIssue.id ? { ...it, status: v as IssueStatus } : it))
                  )
                }
                options={[
                  { value: "backlog", label: "待规划" },
                  { value: "progress", label: "开发中" },
                  { value: "review", label: "待评审" },
                  { value: "done", label: "已发布" },
                ]}
              />
              <Select
                size="sm"
                label="优先级"
                value={activeIssue.priority}
                onChange={(v) =>
                  setIssues((prev) =>
                    prev.map((it) => (it.id === activeIssue.id ? { ...it, priority: v as IssuePriority } : it))
                  )
                }
                options={[
                  { value: "urgent", label: "紧急" },
                  { value: "high", label: "高" },
                  { value: "medium", label: "中" },
                  { value: "low", label: "低" },
                ]}
              />
            </div>

            <Descriptions
              columns={2}
              items={[
                { label: "负责人", value: activeIssue.assignee },
                { label: "所属模块", value: activeIssue.label },
                { label: "最近更新", value: activeIssue.updatedAt },
                { label: "迭代版本", value: "Sprint 24" },
              ]}
            />

            <div className="flex flex-col gap-3 border-t border-separator pt-3">
              <div className="text-[12.5px] font-medium text-fg">协作动态</div>
              {activeIssue.comments.length > 0 ? (
                <Timeline
                  items={activeIssue.comments.map((c) => ({
                    id: c.id,
                    title: c.author,
                    time: c.time,
                    description: c.body,
                    tone: "accent",
                  }))}
                />
              ) : (
                <span className="text-[12px] text-fg-muted">暂无讨论记录</span>
              )}
              <div className="flex flex-col gap-2">
                <Textarea
                  rows={2}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="补充技术方案、验证记录或阻塞说明…"
                />
                <div className="flex justify-end">
                  <Button variant="primary" size="xs" onPress={handleAppendComment}>
                    发布动态
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* New Issue Dialog */}
      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="新建研发议题"
        description="创建后自动加入 Sprint 24 待规划队列"
        footer={
          <>
            <Button variant="secondary" size="sm" onPress={() => setCreateOpen(false)}>
              取消
            </Button>
            <Button variant="primary" size="sm" onPress={handleCreateIssue}>
              创建议题
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <FormField label="议题标题" required>
            <Input
              value={draftTitle}
              onValueChange={setDraftTitle}
              placeholder="简明描述需求或缺陷现象"
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="优先级">
              <Select
                value={draftPriority}
                onChange={(v) => setDraftPriority(v as IssuePriority)}
                options={[
                  { value: "urgent", label: "紧急" },
                  { value: "high", label: "高" },
                  { value: "medium", label: "中" },
                  { value: "low", label: "低" },
                ]}
              />
            </FormField>
            <FormField label="模块标签">
              <Select
                value={draftLabel}
                onChange={setDraftLabel}
                options={[
                  { value: "Core", label: "Core" },
                  { value: "Design System", label: "Design System" },
                  { value: "Security", label: "Security" },
                  { value: "Frontend", label: "Frontend" },
                ]}
              />
            </FormField>
          </div>
        </div>
      </Dialog>

      {!isThumb && (
        <CommandDialog
          open={cmdOpen}
          onOpenChange={setCmdOpen}
          items={commandItems}
          placeholder="搜索议题编号、标题或负责人…"
        />
      )}
    </ConsoleShell>
  );
}

/* ==========================================================================
 * 6. saas-billing-settings · PulseCloud Billing · 租户计费与 API 密钥中心
 * ========================================================================== */

interface ApiKeyRow {
  id: string;
  name: string;
  masked: string;
  scopes: string[];
  createdAt: string;
  lastUsed: string;
}

const USAGE_SERIES = [
  { day: "12/24", requests: 142000 },
  { day: "12/25", requests: 158000 },
  { day: "12/26", requests: 184000 },
  { day: "12/27", requests: 171000 },
  { day: "12/28", requests: 215000 },
  { day: "12/29", requests: 238000 },
  { day: "12/30", requests: 229000 },
];

const INVOICES = [
  { id: "INV-2026-12", date: "2026-12-01", plan: "Team Pro · 12 席位", amount: "¥4,680.00", status: "已结清" },
  { id: "INV-2026-11", date: "2026-11-01", plan: "Team Pro · 10 席位", amount: "¥3,900.00", status: "已结清" },
  { id: "INV-2026-10", date: "2026-10-01", plan: "Team Pro · 10 席位", amount: "¥3,900.00", status: "已结清" },
];

const INITIAL_KEYS: ApiKeyRow[] = [
  { id: "k-1", name: "生产推理网关 · 华东", masked: "pk_live_9f8a••••73d1", scopes: ["inference:write", "metrics:read"], createdAt: "2026-10-12", lastUsed: "2 分钟前" },
  { id: "k-2", name: "CI 自动化部署机器人", masked: "pk_live_3c11••••e820", scopes: ["deploy:write"], createdAt: "2026-11-04", lastUsed: "1 小时前" },
];

export function SaasBillingSettingsView({ isThumb = false }: { isThumb?: boolean }) {
  const [section, setSection] = useState<"usage" | "plans" | "keys" | "members" | "security">("usage");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("annual");
  const [currentPlan, setCurrentPlan] = useState<"starter" | "team" | "enterprise">("team");
  const [keys, setKeys] = useState<ApiKeyRow[]>(INITIAL_KEYS);
  const [createKeyOpen, setCreateKeyOpen] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyScopes, setNewKeyScopes] = useState<string[]>(["inference:write"]);
  const [freshToken, setFreshToken] = useState<string | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<ApiKeyRow | null>(null);
  const [enforceSso, setEnforceSso] = useState(true);
  const [ipGuard, setIpGuard] = useState(false);

  const handleIssueKey = () => {
    if (!newKeyName.trim()) return;
    const rawSecret = `pk_live_${Math.random().toString(16).slice(2, 10)}${Math.random().toString(16).slice(2, 10)}`;
    const masked = `${rawSecret.slice(0, 12)}••••${rawSecret.slice(-4)}`;
    const created: ApiKeyRow = {
      id: `k-${Date.now()}`,
      name: newKeyName.trim(),
      masked,
      scopes: newKeyScopes.length > 0 ? newKeyScopes : ["metrics:read"],
      createdAt: "2026-12-30",
      lastUsed: "尚未使用",
    };
    setKeys((prev) => [created, ...prev]);
    setFreshToken(rawSecret);
    setNewKeyName("");
    setCreateKeyOpen(false);
    toast.success(`已签发密钥「${created.name}」`);
  };

  const handleRevokeKey = async () => {
    if (!revokeTarget) return;
    setKeys((prev) => prev.filter((k) => k.id !== revokeTarget.id));
    toast.warning(`已吊销密钥「${revokeTarget.name}」`);
    setRevokeTarget(null);
  };

  const planPrices = {
    starter: billingCycle === "annual" ? 99 : 129,
    team: billingCycle === "annual" ? 312 : 390,
    enterprise: billingCycle === "annual" ? 880 : 1090,
  };

  const keyCols: DataTableColumn<ApiKeyRow>[] = [
    { key: "name", header: "密钥用途", render: (r) => <span className="font-medium text-fg">{r.name}</span> },
    { key: "masked", header: "凭证指纹", render: (r) => <code className="font-mono text-[12px] text-fg-secondary">{r.masked}</code> },
    {
      key: "scopes",
      header: "授权范围",
      render: (r) => (
        <div className="flex flex-wrap gap-1">
          {r.scopes.map((s) => (
            <Chip key={s} tone="neutral" size="xs">
              {s}
            </Chip>
          ))}
        </div>
      ),
    },
    { key: "lastUsed", header: "最近调用", render: (r) => <span className="w-num text-[12px] text-fg-muted">{r.lastUsed}</span> },
    {
      key: "act",
      header: "",
      align: "right",
      render: (r) => (
        <Button variant="ghost" size="xs" onPress={() => setRevokeTarget(r)}>
          <TrashBin className="size-3.5 text-danger-fg" />
          <span className="text-danger-fg">吊销</span>
        </Button>
      ),
    },
  ];

  return (
    <ConsoleShell
      variant="obsidian-rail"
      brand={
        <span className="flex items-center gap-2">
          <span className="inline-flex size-6 items-center justify-center rounded-[6px] bg-accent text-accent-fg">
            <CreditCard className="size-3.5" />
          </span>
          <span>PulseCloud</span>
        </span>
      }
      brandBadge="工作区设置"
      sidebarWidth="w-[200px]"
      sidebarItems={[
        { id: "usage", label: "用量与账单", icon: <Receipt />, group: "计费中心" },
        { id: "plans", label: "订阅套餐", icon: <Briefcase />, group: "计费中心" },
        { id: "keys", label: "API 密钥", icon: <Key />, badge: keys.length, group: "开发者与安全" },
        { id: "members", label: "席位成员", icon: <Persons />, badge: 12, group: "开发者与安全" },
        { id: "security", label: "安全策略", icon: <Lock />, group: "开发者与安全" },
      ]}
      activeNav={section}
      onNavChange={(id) => setSection(id as typeof section)}
      sidebarFooter={
        <div className="flex items-center justify-between">
          <span>企业主账户</span>
          <span className="rounded-[4px] bg-accent/30 px-1.5 py-0.5 text-[10px] font-medium text-accent-fg">PRO</span>
        </div>
      }
      statusLeft={<span>当前方案：{currentPlan.toUpperCase()} · {billingCycle === "annual" ? "按年结算" : "按月结算"}</span>}
      statusRight={<span className="w-num">下次扣费日 2027-01-01</span>}
    >
      <div className="flex min-h-0 flex-1 justify-center overflow-y-auto p-5">
        <div className="flex w-full max-w-[820px] flex-col gap-4">
          {section === "usage" && (
            <>
              {/* Obsidian Pro Plan Summary Card */}
              <div className="w-obsidian-card flex flex-wrap items-center justify-between gap-4 rounded-[12px] px-5 py-4">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-[5px] bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-fg">
                      {currentPlan.toUpperCase()} PLAN
                    </span>
                    <span className="text-[12px] text-accent-fg/70">
                      {billingCycle === "annual" ? "按年结算 · 已享 8 折" : "按月结算"} · 12 个活跃席位
                    </span>
                  </div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="w-num text-[24px] font-bold tracking-[-0.02em] text-accent-fg">
                      ¥4,680
                    </span>
                    <span className="text-[12.5px] text-accent-fg/70">/ 月 · 下次出账 2027-01-01</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="primary" size="sm" onPress={() => setSection("plans")}>
                    管理订阅方案
                  </Button>
                </div>
              </div>

              <div className="w-paper flex flex-col gap-3 rounded-[12px] p-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-[13px] font-medium text-fg">本月 API 配额占用</span>
                  <span className="w-num text-[13px] font-semibold text-fg">
                    7.42M / 10.00M 次（74.2%）
                  </span>
                </div>
                <CategoryBar
                  segments={[
                    { label: "模型推理", value: 46, tone: "accent" },
                    { label: "向量检索", value: 19, tone: "success" },
                    { label: "批量导出", value: 9, tone: "warning" },
                    { label: "可用余量", value: 26, tone: "neutral" },
                  ]}
                />
              </div>

              <AreaChartCard
                title="近 7 日 API 请求趋势"
                metric="1,337,000 次"
                trend={{ value: "+14.2%", direction: "up" }}
                data={USAGE_SERIES}
                indexKey="day"
                series={[{ key: "requests", label: "调用量" }]}
                height={isThumb ? 150 : 185}
                valueFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              />

              <DataTable
                rows={INVOICES}
                getRowId={(r) => r.id}
                columns={[
                  { key: "id", header: "账单编号", render: (r) => <span className="font-mono text-[12px] text-fg">{r.id}</span> },
                  { key: "date", header: "出账日期", render: (r) => <span className="w-num text-fg-secondary">{r.date}</span> },
                  { key: "plan", header: "订阅摘要", render: (r) => <span className="text-fg-secondary">{r.plan}</span> },
                  { key: "amount", header: "实付金额", align: "right", render: (r) => <span className="w-num font-medium text-fg">{r.amount}</span> },
                  {
                    key: "dl",
                    header: "",
                    align: "right",
                    render: (r) => (
                      <Button variant="ghost" size="xs" onPress={() => toast.success(`已导出电子发票 ${r.id}.pdf`)}>
                        发票 PDF
                      </Button>
                    ),
                  },
                ]}
              />
            </>
          )}

          {section === "plans" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-separator pb-3">
                <div>
                  <h1 className="text-[17px] font-semibold text-fg">订阅套餐与计费周期</h1>
                  <p className="text-[12.5px] text-fg-muted">按席位实时折算差价，升级立即生效</p>
                </div>
                <Segment
                  size="sm"
                  value={billingCycle}
                  onChange={(v) => setBillingCycle(v as typeof billingCycle)}
                  options={[
                    { value: "monthly", label: "按月付" },
                    { value: "annual", label: "按年付 · 省 20%" },
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {(
                  [
                    { id: "starter", name: "Starter", desc: "适合独立研发与早期验证", quota: "100 万次请求 / 月" },
                    { id: "team", name: "Team Pro", desc: "面向成长型产研与数据团队", quota: "1,000 万次请求 / 月" },
                    { id: "enterprise", name: "Enterprise", desc: "私有化合规、SLA 99.99% 与专属集群", quota: "不限额 + 专属带宽" },
                  ] as const
                ).map((tier) => {
                  const active = currentPlan === tier.id;
                  return (
                    <div
                      key={tier.id}
                      className={cn(
                        "w-paper flex flex-col justify-between gap-4 rounded-[12px] p-4",
                        active && "ring-2 ring-accent"
                      )}
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[14px] font-semibold text-fg">{tier.name}</span>
                          {active && <Chip tone="accent" size="xs">当前方案</Chip>}
                        </div>
                        <p className="text-[12px] leading-[18px] text-fg-muted">{tier.desc}</p>
                        <div className="mt-1 flex items-baseline gap-1">
                          <span className="w-num text-[24px] font-semibold tracking-[-0.02em] text-fg">
                            ¥{planPrices[tier.id]}
                          </span>
                          <span className="text-[12px] text-fg-muted">/ 席位 / 月</span>
                        </div>
                        <span className="text-[12px] text-fg-secondary">{tier.quota}</span>
                      </div>
                      <Button
                        variant={active ? "secondary" : "primary"}
                        size="sm"
                        isDisabled={active}
                        onPress={() => {
                          setCurrentPlan(tier.id);
                          toast.success(`已切换至 ${tier.name}（${billingCycle === "annual" ? "年付" : "月付"}）`);
                        }}
                      >
                        {active ? "当前生效中" : `切换至 ${tier.name}`}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {section === "keys" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-separator pb-3">
                <div>
                  <h1 className="text-[17px] font-semibold text-fg">OpenAPI 密钥管理</h1>
                  <p className="text-[12.5px] text-fg-muted">
                    密钥采用最小权限作用域隔离，签发后仅展示一次明文。
                  </p>
                </div>
                <Button variant="primary" size="sm" onPress={() => setCreateKeyOpen(true)}>
                  <Plus className="size-3.5" />
                  <span>签发新密钥</span>
                </Button>
              </div>

              {freshToken && (
                <Alert
                  tone="success"
                  title="新密钥已生成，请立即妥善保存"
                  description="离开此页面后将无法再次查看完整明文。"
                  action={<CopyButton value={freshToken} showLabel label="复制明文密钥" />}
                />
              )}

              <DataTable rows={keys} columns={keyCols} getRowId={(r) => r.id} />
            </>
          )}

          {section === "members" && (
            <div className="flex flex-col gap-3">
              <h1 className="border-b border-separator pb-3 text-[17px] font-semibold text-fg">
                工作区席位成员（12 / 15）
              </h1>
              <Descriptions
                columns={2}
                items={[
                  { label: "工作区所有者", value: "周予安 · zhouya@pulsecloud.dev" },
                  { label: "计费联系人", value: "财务结算组 · billing@pulsecloud.dev" },
                  { label: "已用席位", value: "12 席（含 3 名管理员）" },
                  { label: "空闲预留席位", value: "3 席" },
                ]}
              />
            </div>
          )}

          {section === "security" && (
            <div className="flex flex-col gap-4">
              <h1 className="border-b border-separator pb-3 text-[17px] font-semibold text-fg">
                工作区访问安全策略
              </h1>
              <div className="w-paper flex flex-col divide-y divide-separator rounded-[12px]">
                <div className="flex items-center justify-between gap-4 p-4">
                  <div>
                    <div className="text-[13.5px] font-medium text-fg">强制 SAML 2.0 / OIDC 单点登录</div>
                    <div className="text-[12px] text-fg-muted">开启后禁用本地密码登录，统一走企业 IdP 鉴权</div>
                  </div>
                  <Switch checked={enforceSso} onChange={(v) => { setEnforceSso(v); toast.info(`SSO 强制策略已${v ? "开启" : "关闭"}`); }} />
                </div>
                <div className="flex items-center justify-between gap-4 p-4">
                  <div>
                    <div className="text-[13.5px] font-medium text-fg">API 调用来源 IP 白名单</div>
                    <div className="text-[12px] text-fg-muted">仅允许配置列表内的公网出口 IP 调用生产密钥</div>
                  </div>
                  <Switch checked={ipGuard} onChange={(v) => { setIpGuard(v); toast.info(`IP 白名单校验已${v ? "开启" : "关闭"}`); }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Issue Key Dialog */}
      <Dialog
        open={createKeyOpen}
        onClose={() => setCreateKeyOpen(false)}
        title="签发新 API 密钥"
        description="按最小权限原则勾选作用域"
        footer={
          <>
            <Button variant="secondary" size="sm" onPress={() => setCreateKeyOpen(false)}>
              取消
            </Button>
            <Button variant="primary" size="sm" onPress={handleIssueKey}>
              生成密钥
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <FormField label="密钥名称" required>
            <Input value={newKeyName} onValueChange={setNewKeyName} placeholder="例如：数据同步定时服务" />
          </FormField>
          <MultiSelect
            label="授权作用域"
            value={newKeyScopes}
            onChange={setNewKeyScopes}
            options={[
              { value: "inference:write", label: "inference:write（模型推理）" },
              { value: "metrics:read", label: "metrics:read（用量只读）" },
              { value: "deploy:write", label: "deploy:write（发布变更）" },
            ]}
          />
        </div>
      </Dialog>

      <AlertDialog
        open={Boolean(revokeTarget)}
        onClose={() => setRevokeTarget(null)}
        title="确认吊销该 API 密钥"
        description={`吊销「${revokeTarget?.name ?? ""}」后，所有使用该密钥的服务调用将在 5 秒内返回 401。`}
        confirmLabel="立即吊销"
        tone="danger"
        onConfirm={handleRevokeKey}
      />
    </ConsoleShell>
  );
}
