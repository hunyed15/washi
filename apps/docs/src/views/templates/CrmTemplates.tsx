import { useMemo, useState } from "react";
import {
  Briefcase,
  Headphones,
  PaperPlane,
  Plus,
} from "@gravity-ui/icons";
import {
  Avatar,
  Button,
  Chip,
  CopyButton,
  DataTable,
  Descriptions,
  Dialog,
  Drawer,
  FormField,
  InlineEdit,
  Input,
  KanbanBoard,
  SearchField,
  Segment,
  Select,
  Textarea,
  Timeline,
  cn,
  toast,
  type DataTableColumn,
  type KanbanColumn,
} from "@washi/web/core";
import { CategoryBar } from "@washi/web/charts";
import { ConsoleShell } from "./TemplateShell";

/* ==========================================================================
 * 7. crm-revenue-pipeline · Meridian CRM · 销售漏斗与商机推进 CRM
 * ========================================================================== */

type DealStage = "discovery" | "proposal" | "negotiation" | "closed";

interface DealRecord {
  id: string;
  company: string;
  title: string;
  stage: DealStage;
  amountWan: number;
  owner: string;
  contact: string;
  source: string;
  closeDate: string;
  logs: Array<{ id: string; time: string; title: string; description: string }>;
}

const STAGE_META: Record<DealStage, { label: string; weight: number; tone: "neutral" | "accent" | "warning" | "success" }> = {
  discovery: { label: "需求摸排 · 20%", weight: 0.2, tone: "neutral" },
  proposal: { label: "方案演示 · 50%", weight: 0.5, tone: "accent" },
  negotiation: { label: "商务谈判 · 75%", weight: 0.75, tone: "warning" },
  closed: { label: "赢单签约 · 100%", weight: 1, tone: "success" },
};

const INITIAL_DEALS: DealRecord[] = [
  {
    id: "d-1",
    company: "华东电网数科",
    title: "电网全域数据治理平台二期",
    stage: "negotiation",
    amountWan: 240,
    owner: "周予安",
    contact: "刘副总 · 信息中心",
    source: "标杆老客增购",
    closeDate: "2027-01-18",
    logs: [
      { id: "dl1", time: "昨日 16:20", title: "完成法务条款终审", description: "客户认可分期里程碑付款条款，下周签章" },
      { id: "dl2", time: "12-24 10:30", title: "POC 性能压测通过", description: "单集群日吞吐 2.4 亿行达标" },
    ],
  },
  {
    id: "d-2",
    company: "申城智能制造集团",
    title: "多工厂 MES 质量追溯中台",
    stage: "proposal",
    amountWan: 165,
    owner: "周予安",
    contact: "沈总监 · 工业互联部",
    source: "行业峰会线索",
    closeDate: "2027-02-05",
    logs: [
      { id: "dl3", time: "12-27 14:00", title: "架构师完成现场方案演示", description: "重点关注离线边缘同步与国产化适配" },
    ],
  },
  {
    id: "d-3",
    company: "锦江商业银行",
    title: "合规风控知识库与智能体工作台",
    stage: "discovery",
    amountWan: 310,
    owner: "陈知远",
    contact: "高经理 · 金融科技部",
    source: "合作伙伴引荐",
    closeDate: "2027-03-10",
    logs: [],
  },
  {
    id: "d-4",
    company: "远景新能源物流",
    title: "全国干线运力监控大屏与调度",
    stage: "closed",
    amountWan: 128,
    owner: "陈知远",
    contact: "孙总 · 运营部",
    source: "官网留资",
    closeDate: "2026-12-26",
    logs: [
      { id: "dl4", time: "12-26 17:45", title: "正式合同用印回传", description: "首付款 50% 已触发财务开票" },
    ],
  },
  {
    id: "d-5",
    company: "博康医疗影像",
    title: "跨院区影像检索与脱敏交换网关",
    stage: "proposal",
    amountWan: 96,
    owner: "林书瑶",
    contact: "吴院长助理",
    source: "标杆老客转介绍",
    closeDate: "2027-02-20",
    logs: [],
  },
  {
    id: "d-6",
    company: "南瑞智慧水务",
    title: "流域调度物联网实时数仓与大屏",
    stage: "discovery",
    amountWan: 185,
    owner: "周予安",
    contact: "陈总工 · 研发中心",
    source: "招投标公开线索",
    closeDate: "2027-03-22",
    logs: [],
  },
  {
    id: "d-7",
    company: "中科星图能源",
    title: "新能源场站预测性运维 AI 平台",
    stage: "negotiation",
    amountWan: 158,
    owner: "陈知远",
    contact: "林总监 · 数字化部",
    source: "行业峰会线索",
    closeDate: "2027-01-28",
    logs: [],
  },
  {
    id: "d-8",
    company: "沪港国际港口集团",
    title: "集装箱口岸多式联运调度中台",
    stage: "closed",
    amountWan: 215,
    owner: "周予安",
    contact: "唐部长 · 信息部",
    source: "标杆老客增购",
    closeDate: "2026-12-22",
    logs: [],
  },
];

export function CrmRevenuePipelineView({ isThumb = false }: { isThumb?: boolean }) {
  const [deals, setDeals] = useState<DealRecord[]>(INITIAL_DEALS);
  const [scope, setScope] = useState<"all" | "mine">("all");
  const [view, setView] = useState<"kanban" | "table">("kanban");
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [newLogText, setNewLogText] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [draftCompany, setDraftCompany] = useState("");
  const [draftTitle, setDraftTitle] = useState("");
  const [draftAmount, setDraftAmount] = useState("120");

  const visibleDeals = useMemo(
    () => (scope === "mine" ? deals.filter((d) => d.owner === "周予安") : deals),
    [deals, scope]
  );

  const selectedDeal = useMemo(
    () => deals.find((d) => d.id === selectedDealId) ?? null,
    [deals, selectedDealId]
  );

  const totals = useMemo(() => {
    const pipeline = visibleDeals.reduce((acc, d) => acc + d.amountWan, 0);
    const weighted = visibleDeals.reduce((acc, d) => acc + d.amountWan * STAGE_META[d.stage].weight, 0);
    const closed = visibleDeals.filter((d) => d.stage === "closed").reduce((acc, d) => acc + d.amountWan, 0);
    return { pipeline, weighted, closed };
  }, [visibleDeals]);

  const columns: KanbanColumn[] = useMemo(() => {
    const stages: DealStage[] = ["discovery", "proposal", "negotiation", "closed"];
    return stages.map((st) => {
      const stageDeals = visibleDeals.filter((d) => d.stage === st);
      const sum = stageDeals.reduce((a, d) => a + d.amountWan, 0);
      return {
        id: st,
        title: `${STAGE_META[st].label} · ¥${sum}万`,
        tasks: stageDeals.map((d) => ({
          id: d.id,
          title: `${d.company} · ${d.title}`,
          tag: `¥${d.amountWan}万`,
          assignee: d.owner,
          priority: d.amountWan >= 200 ? "high" : "medium",
        })),
      };
    });
  }, [visibleDeals]);

  const handleMoveDeal = (dealId: string, _from: string, toStage: string) => {
    const next = toStage as DealStage;
    setDeals((prev) => prev.map((d) => (d.id === dealId ? { ...d, stage: next } : d)));
    toast.success(`商机已推进至「${STAGE_META[next].label}」，加权预测已重算`);
  };

  const handleAddLog = () => {
    if (!selectedDeal || !newLogText.trim()) return;
    setDeals((prev) =>
      prev.map((d) =>
        d.id === selectedDeal.id
          ? {
              ...d,
              logs: [
                { id: `l-${Date.now()}`, time: "刚刚", title: "周予安 · 新增跟进记录", description: newLogText.trim() },
                ...d.logs,
              ],
            }
          : d
      )
    );
    setNewLogText("");
    toast.success("跟进记录已写入客户时间线");
  };

  const handleCreateDeal = () => {
    if (!draftCompany.trim() || !draftTitle.trim()) return;
    const amt = Math.max(10, Number(draftAmount) || 80);
    const created: DealRecord = {
      id: `d-${Date.now()}`,
      company: draftCompany.trim(),
      title: draftTitle.trim(),
      stage: "discovery",
      amountWan: amt,
      owner: "周予安",
      contact: "待补充决策人",
      source: "主动拓展",
      closeDate: "2027-03-30",
      logs: [{ id: `l-${Date.now()}`, time: "刚刚", title: "建档立项", description: `初始预估金额 ¥${amt}万` }],
    };
    setDeals((prev) => [created, ...prev]);
    setDraftCompany("");
    setDraftTitle("");
    setCreateOpen(false);
    toast.success(`已新建商机「${created.company}」`);
  };

  const tableCols: DataTableColumn<DealRecord>[] = [
    {
      key: "company",
      header: "客户名称",
      sortValue: (r) => r.company,
      render: (r) => (
        <button
          type="button"
          onClick={() => setSelectedDealId(r.id)}
          className="cursor-pointer text-left font-medium text-fg hover:text-accent"
        >
          {r.company}
        </button>
      ),
    },
    { key: "title", header: "商机项目", render: (r) => <span className="text-fg-secondary">{r.title}</span> },
    {
      key: "stage",
      header: "当前阶段",
      render: (r) => (
        <Chip tone={STAGE_META[r.stage].tone} size="xs">
          {STAGE_META[r.stage].label}
        </Chip>
      ),
    },
    { key: "amount", header: "预估金额", align: "right", sortValue: (r) => r.amountWan, render: (r) => <span className="w-num font-medium text-fg">¥{r.amountWan} 万</span> },
    { key: "owner", header: "负责人", render: (r) => <span className="text-fg-secondary">{r.owner}</span> },
    { key: "closeDate", header: "预计签约", align: "right", render: (r) => <span className="w-num text-[12px] text-fg-muted">{r.closeDate}</span> },
  ];

  const stageWeights = (["discovery", "proposal", "negotiation", "closed"] as DealStage[]).map((st) => ({
    label: STAGE_META[st].label.split(" ")[0],
    value: Math.max(1, visibleDeals.filter((d) => d.stage === st).reduce((a, d) => a + d.amountWan, 0)),
    tone: STAGE_META[st].tone,
  }));

  const [crmNav, setCrmNav] = useState("pipeline");

  return (
    <ConsoleShell
      variant="board"
      brand={
        <span className="flex items-center gap-2">
          <span className="w-nav-pill-active inline-flex size-6.5 items-center justify-center rounded-[8px]">
            <Briefcase className="size-3.5" />
          </span>
          <span className="text-[14px]">Meridian CRM</span>
        </span>
      }
      brandBadge="Q1"
      sidebarWidth="w-[202px]"
      sidebarItems={[
        { id: "pipeline", label: "营收漏斗", icon: <Briefcase />, badge: deals.length, group: "销售推进" },
        { id: "closed", label: "已签约回款", icon: <Briefcase />, badge: deals.filter((d) => d.stage === "closed").length, group: "销售推进" },
      ]}
      activeNav={crmNav}
      onNavChange={(id) => {
        setCrmNav(id);
        setView(id === "closed" ? "table" : "kanban");
      }}
      sidebarFooter={
        <div className="flex items-center justify-between">
          <span className="font-medium text-fg">Q1 目标达成</span>
          <span className="w-num font-semibold text-success-fg">84%</span>
        </div>
      }
      headerLeft={
        <Segment
          size="sm"
          value={scope}
          onChange={(v) => setScope(v as typeof scope)}
          options={[
            { value: "all", label: "全部商机", badge: deals.length },
            { value: "mine", label: "我负责的", badge: deals.filter((d) => d.owner === "周予安").length },
          ]}
        />
      }
      headerRight={
        <div className="flex items-center gap-2">
          <Segment
            size="sm"
            value={view}
            onChange={(v) => setView(v as typeof view)}
            options={[
              { value: "kanban", label: "漏斗看板" },
              { value: "table", label: "台账视图" },
            ]}
          />
          <Button variant="primary" size="xs" onPress={() => setCreateOpen(true)}>
            <Plus className="size-3.5" />
            <span>新建商机</span>
          </Button>
        </div>
      }
      statusLeft={<span>拖拽商机卡片跨列即可实时重算加权业绩预测</span>}
      statusRight={<span className="w-num">共 {visibleDeals.length} 个活跃商机</span>}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        {/* Live Weighted Forecast Strip */}
        <div className="w-paper flex flex-col gap-3 rounded-[12px] p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <div className="text-[11.5px] text-fg-muted">管道商机总金额</div>
              <div className="w-num mt-0.5 text-[22px] font-semibold tracking-[-0.02em] text-fg">
                ¥{totals.pipeline.toLocaleString()} 万
              </div>
            </div>
            <div>
              <div className="text-[11.5px] text-fg-muted">阶段加权预测金额</div>
              <div className="w-num mt-0.5 text-[22px] font-semibold tracking-[-0.02em] text-accent">
                ¥{totals.weighted.toFixed(1)} 万
              </div>
            </div>
            <div>
              <div className="text-[11.5px] text-fg-muted">已签约落袋金额</div>
              <div className="w-num mt-0.5 text-[22px] font-semibold tracking-[-0.02em] text-success-fg">
                ¥{totals.closed.toLocaleString()} 万
              </div>
            </div>
          </div>
          <CategoryBar segments={stageWeights} />
        </div>

        {view === "kanban" ? (
          <KanbanBoard
            columns={columns}
            onMoveTask={handleMoveDeal}
            onTaskClick={(taskId) => setSelectedDealId(taskId)}
          />
        ) : (
          <DataTable
            rows={visibleDeals}
            columns={tableCols}
            getRowId={(r) => r.id}
          />
        )}
      </div>

      {/* 360° Customer Drawer */}
      <Drawer
        open={Boolean(selectedDeal)}
        onClose={() => setSelectedDealId(null)}
        title={selectedDeal?.company ?? ""}
        description={selectedDeal?.title}
      >
        {selectedDeal && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between rounded-[10px] border border-border bg-surface-muted px-3.5 py-2.5">
              <span className="text-[12px] text-fg-muted">预计合同金额（万元，点击可修改）</span>
              <InlineEdit
                value={String(selectedDeal.amountWan)}
                onSave={(v) => {
                  const num = Number(v.replace(/[^\d.]/g, ""));
                  if (!Number.isFinite(num) || num <= 0) return;
                  setDeals((prev) =>
                    prev.map((d) => (d.id === selectedDeal.id ? { ...d, amountWan: Math.round(num) } : d))
                  );
                  toast.success(`已调整报价至 ¥${Math.round(num)} 万`);
                }}
              />
            </div>

            <Descriptions
              columns={2}
              items={[
                { label: "关键决策人", value: selectedDeal.contact },
                { label: "线索来源", value: selectedDeal.source },
                { label: "归属销售", value: selectedDeal.owner },
                { label: "预计签约日", value: selectedDeal.closeDate },
              ]}
            />

            <div className="flex flex-col gap-2.5 border-t border-separator pt-3">
              <div className="text-[12.5px] font-medium text-fg">新增跟进记录</div>
              <Textarea
                rows={isThumb ? 1 : 2}
                value={newLogText}
                onChange={(e) => setNewLogText(e.target.value)}
                placeholder="记录拜访结论、关键卡点或下一步推进计划…"
              />
              <div className="flex justify-end">
                <Button variant="primary" size="xs" onPress={handleAddLog}>
                  保存跟进
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="text-[12.5px] font-medium text-fg">客户跟进时间线</div>
              {selectedDeal.logs.length > 0 ? (
                <Timeline
                  items={selectedDeal.logs.map((l) => ({
                    id: l.id,
                    title: l.title,
                    time: l.time,
                    description: l.description,
                    tone: "accent",
                  }))}
                />
              ) : (
                <span className="text-[12px] text-fg-muted">暂无历史跟进记录</span>
              )}
            </div>
          </div>
        )}
      </Drawer>

      {/* New Deal Dialog */}
      <Dialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="新建 B2B 商机"
        footer={
          <>
            <Button variant="secondary" size="sm" onPress={() => setCreateOpen(false)}>
              取消
            </Button>
            <Button variant="primary" size="sm" onPress={handleCreateDeal}>
              保存商机
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <FormField label="企业客户名称" required>
            <Input value={draftCompany} onValueChange={setDraftCompany} placeholder="例如：浦江精密装备集团" />
          </FormField>
          <FormField label="商机项目名称" required>
            <Input value={draftTitle} onValueChange={setDraftTitle} placeholder="例如：多厂区设备预测性维护平台" />
          </FormField>
          <FormField label="预估合同金额（万元）">
            <Input value={draftAmount} onValueChange={setDraftAmount} placeholder="120" />
          </FormField>
        </div>
      </Dialog>
    </ConsoleShell>
  );
}

/* ==========================================================================
 * 8. crm-support-desk · Relay Desk · 全渠道客服工单与 SLA 中心
 * ========================================================================== */

interface SupportTicket {
  id: string;
  code: string;
  subject: string;
  customer: string;
  tier: string;
  channel: "企业微信" | "工单门户" | "专线邮件";
  priority: "P1" | "P2" | "P3";
  status: "open" | "pending" | "resolved";
  slaLabel: string;
  messages: Array<{
    id: string;
    sender: string;
    role: "customer" | "agent" | "internal";
    time: string;
    body: string;
  }>;
}

const INITIAL_TICKETS: SupportTicket[] = [
  {
    id: "tk-1",
    code: "TKT-9042",
    subject: "华东区批量导出任务在 50 万行处触发网关超时",
    customer: "华东电网数科 · 宋工",
    tier: "Enterprise SLA 15m",
    channel: "企业微信",
    priority: "P1",
    status: "open",
    slaLabel: "剩余 14m",
    messages: [
      { id: "tm1", sender: "宋工（客户）", role: "customer", time: "08:31", body: "早上 8 点导出 Q4 巡检明细时，进度到 82% 返回 504 Gateway Timeout，急需上午 10 点汇报用。" },
      { id: "tm2", sender: "值班 SRE · 陆景深", role: "internal", time: "08:35", body: "内部排查：Nginx 导出流式缓冲超时默认为 60s，可引导客户开启异步分片导出或临时调大网关读超时至 300s。" },
    ],
  },
  {
    id: "tk-2",
    code: "TKT-9039",
    subject: "新增子租户绑定 SAML IdP 元数据 XML 报错",
    customer: "锦江商业银行 · 高经理",
    tier: "Enterprise SLA 30m",
    channel: "工单门户",
    priority: "P2",
    status: "pending",
    slaLabel: "剩余 1h 40m",
    messages: [
      { id: "tm3", sender: "高经理（客户）", role: "customer", time: "07:50", body: "上传 ADFS 导出的 XML 提示 EntityID 重复，请问是否支持多子租户复用同一 IdP？" },
      { id: "tm4", sender: "周予安", role: "agent", time: "08:02", body: "支持多租户共享同一 IdP，请在 ACS URL 后追加 ?tenant=jjbank_sub 参数，详见已附配置步骤。" },
    ],
  },
  {
    id: "tk-3",
    code: "TKT-9031",
    subject: "申请 12 月纸质增值税专用发票邮寄",
    customer: "远景新能源物流 · 财务部",
    tier: "Team Pro",
    channel: "专线邮件",
    priority: "P3",
    status: "resolved",
    slaLabel: "已达标",
    messages: [
      { id: "tm5", sender: "财务专员", role: "customer", time: "昨日 15:10", body: "请将 12 月份账单 INV-2026-12 开具数电专票并发送至财务邮箱。" },
      { id: "tm6", sender: "周予安", role: "agent", time: "昨日 15:42", body: "数电专票已开具并推送至贵司预留邮箱，工单已标记解决。" },
    ],
  },
];

const QUICK_REPLIES = [
  "已定位到网关读取超时阈值，正在为您启用异步流式导出通道，预计 5 分钟内恢复。",
  "请提供最近一次报错的 Request-ID，我们立即核查后端链路日志。",
];

export function CrmSupportDeskView({ isThumb = false }: { isThumb?: boolean }) {
  const [tickets, setTickets] = useState<SupportTicket[]>(INITIAL_TICKETS);
  const [activeId, setActiveId] = useState("tk-1");
  const [queueFilter, setQueueFilter] = useState<"unresolved" | "all">("all");
  const [search, setSearch] = useState("");
  const [replyMode, setReplyMode] = useState<"agent" | "internal">("agent");
  const [replyBody, setReplyBody] = useState("");

  const visibleTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (queueFilter === "unresolved" && t.status === "resolved") return false;
      if (!q) return true;
      return (
        t.subject.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q) ||
        t.customer.toLowerCase().includes(q)
      );
    });
  }, [tickets, queueFilter, search]);

  const activeTicket = useMemo(
    () => tickets.find((t) => t.id === activeId) ?? tickets[0],
    [tickets, activeId]
  );

  const handleSendReply = () => {
    if (!activeTicket || !replyBody.trim()) return;
    setTickets((prev) =>
      prev.map((t) =>
        t.id === activeTicket.id
          ? {
              ...t,
              status: replyMode === "agent" && t.status === "open" ? "pending" : t.status,
              messages: [
                ...t.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: replyMode === "internal" ? "周予安（内部批注）" : "周予安",
                  role: replyMode,
                  time: "刚刚",
                  body: replyBody.trim(),
                },
              ],
            }
          : t
      )
    );
    setReplyBody("");
    toast.success(replyMode === "internal" ? "内部批注已添加" : "回复已发送至客户渠道");
  };

  const unresolvedCount = tickets.filter((t) => t.status !== "resolved").length;

  return (
    <ConsoleShell
      brand={
        <span className="flex items-center gap-2">
          <Headphones className="size-4 text-accent" />
          <span>Relay Desk</span>
        </span>
      }
      brandBadge="全渠道工单"
      headerLeft={
        <Segment
          size="sm"
          value={queueFilter}
          onChange={(v) => setQueueFilter(v as typeof queueFilter)}
          options={[
            { value: "all", label: "全部工单", badge: tickets.length },
            { value: "unresolved", label: "未闭环", badge: unresolvedCount },
          ]}
        />
      }
      notificationCount={unresolvedCount}
      statusLeft={<span className="w-num">首响 SLA 达标率 99.4% · 平均响应 4m 18s</span>}
      statusRight={<span>在线坐席：6 人</span>}
    >
      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[276px_minmax(0,1fr)_256px]">
        {/* Left Ticket Queue */}
        <aside className="flex flex-col border-r border-border bg-surface">
          <div className="border-b border-separator p-2.5">
            <SearchField
              size="sm"
              value={search}
              onChange={setSearch}
              placeholder="检索工单号或客户…"
            />
          </div>
          <div className="flex flex-1 flex-col divide-y divide-separator overflow-y-auto">
            {visibleTickets.map((t) => {
              const active = t.id === activeTicket?.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveId(t.id)}
                  className={cn(
                    "flex w-full cursor-pointer flex-col gap-1.5 px-3 py-3 text-left transition-colors",
                    active ? "bg-accent-soft" : "hover:bg-fill/60"
                  )}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-mono text-[11px] text-fg-muted">{t.code}</span>
                    <Chip
                      tone={t.priority === "P1" ? "danger" : t.priority === "P2" ? "warning" : "neutral"}
                      size="xs"
                    >
                      {t.priority} · {t.slaLabel}
                    </Chip>
                  </div>
                  <div className="line-clamp-2 text-[12.5px] font-medium leading-[18px] text-fg">
                    {t.subject}
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-fg-muted">
                    <span className="truncate">{t.customer}</span>
                    <span>{t.channel}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Center Conversation & Internal Note Stream */}
        {activeTicket && (
          <div className="flex min-w-0 flex-1 flex-col overflow-hidden bg-canvas">
            <div className="flex items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11.5px] text-fg-muted">{activeTicket.code}</span>
                  <Chip tone={activeTicket.status === "resolved" ? "success" : activeTicket.status === "pending" ? "accent" : "warning"} size="xs">
                    {activeTicket.status === "resolved" ? "已解决" : activeTicket.status === "pending" ? "处理中" : "待响应"}
                  </Chip>
                </div>
                <h1 className="truncate text-[14.5px] font-semibold text-fg">{activeTicket.subject}</h1>
              </div>
              <CopyButton value={activeTicket.code} label="复制工单号" />
            </div>

            <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
              {activeTicket.messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "flex flex-col gap-1.5 rounded-[10px] border p-3.5 text-[13px] leading-[20px]",
                    m.role === "internal"
                      ? "border-warning/35 bg-warning-soft text-fg"
                      : m.role === "agent"
                        ? "border-accent/25 bg-surface text-fg"
                        : "border-border bg-surface text-fg"
                  )}
                >
                  <div className="flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="flex items-center gap-2 font-medium text-fg">
                      <Avatar name={m.sender} size="xs" tone={m.role === "agent" ? "accent" : "neutral"} />
                      {m.sender}
                      {m.role === "internal" && <Chip tone="warning" size="xs">仅内部可见</Chip>}
                    </span>
                    <span className="w-num text-fg-muted">{m.time}</span>
                  </div>
                  <p className="text-fg-secondary">{m.body}</p>
                </div>
              ))}
            </div>

            {/* Reply / Internal Note Composer */}
            <div className="flex flex-col gap-2.5 border-t border-border bg-surface p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Segment
                  size="sm"
                  value={replyMode}
                  onChange={(v) => setReplyMode(v as typeof replyMode)}
                  options={[
                    { value: "agent", label: "对外回复客户" },
                    { value: "internal", label: "内部协作批注" },
                  ]}
                />
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_REPLIES.map((qr, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setReplyBody(qr)}
                      className="cursor-pointer rounded-[6px] border border-border bg-surface-muted px-2 py-0.5 text-[11px] text-fg-secondary transition-colors hover:border-border-strong hover:text-fg"
                    >
                      插入话术 #{idx + 1}
                    </button>
                  ))}
                </div>
              </div>
              <Textarea
                rows={isThumb ? 1 : 2}
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                placeholder={replyMode === "internal" ? "输入仅研发与值班 SRE 可见的排查备注…" : "输入发往客户渠道的正式回复…"}
              />
              <div className="flex justify-end">
                <Button variant="primary" size="sm" onPress={handleSendReply}>
                  <PaperPlane className="size-3.5" />
                  <span>{replyMode === "internal" ? "添加内部批注" : "发送回复"}</span>
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Right Customer Context */}
        {activeTicket && (
          <aside className="hidden flex-col gap-4 overflow-y-auto border-l border-border bg-surface p-4 lg:flex">
            <div className="text-[12.5px] font-semibold text-fg">工单属性与客户画像</div>
            <Select
              size="sm"
              label="工单状态"
              value={activeTicket.status}
              onChange={(v) =>
                setTickets((prev) =>
                  prev.map((t) => (t.id === activeTicket.id ? { ...t, status: v as SupportTicket["status"] } : t))
                )
              }
              options={[
                { value: "open", label: "待响应" },
                { value: "pending", label: "处理中" },
                { value: "resolved", label: "已解决" },
              ]}
            />
            <Select
              size="sm"
              label="紧急程度"
              value={activeTicket.priority}
              onChange={(v) =>
                setTickets((prev) =>
                  prev.map((t) => (t.id === activeTicket.id ? { ...t, priority: v as SupportTicket["priority"] } : t))
                )
              }
              options={[
                { value: "P1", label: "P1 紧急阻断" },
                { value: "P2", label: "P2 高优先级" },
                { value: "P3", label: "P3 常规咨询" },
              ]}
            />
            <Descriptions
              columns={1}
              items={[
                { label: "客户主体", value: activeTicket.customer },
                { label: "服务等级", value: activeTicket.tier },
                { label: "来源渠道", value: activeTicket.channel },
                { label: "SLA 时效", value: activeTicket.slaLabel },
              ]}
            />
          </aside>
        )}
      </div>
    </ConsoleShell>
  );
}
