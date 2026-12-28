import { useState } from "react";
import {
  ArrowRight,
  Bell,
  BookOpen,
  ChartColumn,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Comment,
  Display,
  Envelope,
  FilePlus,
  FileText,
  Folder,
  Globe,
  House,
  Layers,
  Magnifier,
  Plus,
  ShieldCheck,
  Sliders,
  Sparkles,
  Star,
  Thunderbolt,
  Xmark,
} from "@gravity-ui/icons";
import {
  AreaChartCard,
  Avatar,
  BarChartCard,
  Button,
  Chip,
  DataTable,
  Dialog,
  DonutChartCard,
  Drawer,
  Pagination,
  ProgressBar,
  Segment,
  Textarea,
  Timeline,
  cn,
  toast,
} from "@washi/web";

/* ============================================================================
 * 1. 政枢 OA · 党政公文与党建督办台 (gov-party-portal)
 * 严肃党政红蓝视觉秩序：红头通告、收发文流转、督查督办、在线签批与三会一课
 * ========================================================================== */

interface OfficialDoc {
  id: string;
  docNo: string;
  title: string;
  category: "incoming" | "outgoing" | "supervision" | "meeting";
  urgency: "特急" | "加急" | "平件";
  security: "内部" | "公开";
  sender: string;
  deadline: string;
  status: "待签批" | "办理中" | "已签发";
  summary: string;
  suggestion: string;
}

const INITIAL_GOV_DOCS: OfficialDoc[] = [
  {
    id: "d1",
    docNo: "市委办发〔2026〕18号",
    title: "关于印发《2026年深化“一网通办”改革重点任务清单》的通知",
    category: "incoming",
    urgency: "特急",
    security: "公开",
    sender: "市委办公厅",
    deadline: "今日 17:30",
    status: "待签批",
    summary: "明确全年 32 项高频民生与涉企审批事项压减时限要求，需各牵头处室于本周五前报送责任分解台账。",
    suggestion: "拟请分管领导审阅后，批转政务服务处、数据资源处联合落实，并纳入月度督查台账。",
  },
  {
    id: "d2",
    docNo: "市政督〔2026〕094号",
    title: "关于开展2026年第二季度营商环境专项督查的立项督办单",
    category: "supervision",
    urgency: "特急",
    security: "内部",
    sender: "市政府督查室",
    deadline: "明日 12:00",
    status: "待签批",
    summary: "聚焦工程建设项目审批、惠企资金直达快享等 6 类重点问题开展实地核验与台账销号。",
    suggestion: "建议由政策法规处牵头汇总自查报告，于 48 小时内完成初稿会签。",
  },
  {
    id: "d3",
    docNo: "市发改请〔2026〕217号",
    title: "关于报请审定市级算力基础设施统筹调度方案的请示",
    category: "outgoing",
    urgency: "加急",
    security: "内部",
    sender: "市发展改革委",
    deadline: "05-12 18:00",
    status: "办理中",
    summary: "提出政务云与智算中心统一纳管标准，配套预算审核与安全等保三级验收计划。",
    suggestion: "财政局已会签无异议，拟呈主要领导作最终签发。",
  },
  {
    id: "d4",
    docNo: "市直机党〔2026〕31号",
    title: "关于召开第二季度党建工作推进会暨党支部书记述职评议会的通知",
    category: "meeting",
    urgency: "平件",
    security: "内部",
    sender: "市直机关工委",
    deadline: "05-15 09:00",
    status: "待签批",
    summary: "通报上半年“三会一课”与主题党日开展情况，部署基层减负与作风建设专项提升行动。",
    suggestion: "请机关党委办公室统筹参会名单，提前 2 日报送发言材料。",
  },
  {
    id: "d5",
    docNo: "市政收〔2026〕412号",
    title: "关于做好汛期前城市生命线安全运行隐患排查整治的函",
    category: "supervision",
    urgency: "加急",
    security: "公开",
    sender: "市应急管理局",
    deadline: "05-14 17:00",
    status: "办理中",
    summary: "要求建立水电气热与排水管网联合值班台账，对高风险点位实行闭环整改销号。",
    suggestion: "已分发至各区县应急办，需每日 16:00 前汇总整改进度。",
  },
  {
    id: "d6",
    docNo: "市财预〔2026〕105号",
    title: "关于下达2026年民生实事专项补助资金指标的通知",
    category: "incoming",
    urgency: "平件",
    security: "公开",
    sender: "市财政局",
    deadline: "05-18 17:00",
    status: "已签发",
    summary: "核定老旧小区适老化改造及社区助餐点建设补助经费 4,820 万元，要求专款专用、绩效跟踪。",
    suggestion: "已签发归档并同步推送预算执行监控系统。",
  },
];

const SUPERVISION_TASKS = [
  { name: "营商环境“高效办成一件事”专项", dept: "政务服务处", progress: 92, due: "05-20", tone: "success" as const },
  { name: "老旧小区加装电梯与适老化改造", dept: "城市更新办", progress: 78, due: "05-28", tone: "accent" as const },
  { name: "安全生产治本攻坚三年行动核验", dept: "应急督查处", progress: 64, due: "05-15", tone: "warning" as const },
  { name: "市级政务数据共享目录清单归集", dept: "数据资源局", progress: 88, due: "05-25", tone: "accent" as const },
];

export function GovPartyPortalView() {
  const [nav, setNav] = useState("home");
  const [docs, setDocs] = useState<OfficialDoc[]>(INITIAL_GOV_DOCS);
  const [docTab, setDocTab] = useState<"all" | OfficialDoc["category"]>("all");
  const [query, setQuery] = useState("");
  const [selectedDoc, setSelectedDoc] = useState<OfficialDoc | null>(null);
  const [opinion, setOpinion] = useState("同意拟办意见，请抓紧组织落实并按期反馈办理结果。");

  const filteredDocs = docs.filter((d) => {
    if (docTab !== "all" && d.category !== docTab) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      d.docNo.toLowerCase().includes(q) ||
      d.title.toLowerCase().includes(q) ||
      d.sender.toLowerCase().includes(q)
    );
  });

  const pendingCount = docs.filter((d) => d.status === "待签批").length;
  const urgentCount = docs.filter((d) => d.status !== "已签发" && d.urgency === "特急").length;

  const approveSelectedDoc = (nextStatus: OfficialDoc["status"]) => {
    if (!selectedDoc) return;
    setDocs((prev) =>
      prev.map((d) => (d.id === selectedDoc.id ? { ...d, status: nextStatus } : d))
    );
    toast.success(
      nextStatus === "已签发"
        ? `已签发：${selectedDoc.docNo}`
        : `已转办督查：${selectedDoc.docNo}`
    );
    setSelectedDoc(null);
  };

  return (
    <div className="w-gov-red-canvas flex h-full min-h-0 w-full flex-col text-fg">
      {/* Authoritative Party-Government Deep Crimson Top Ribbon */}
      <header className="w-gov-red-bar flex h-14 shrink-0 items-center justify-between gap-3 px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-surface/15">
            <Star className="size-4 text-accent-fg" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[14.5px] font-semibold tracking-[0.02em]">
              政枢 OA · 党政公文与督办综合平台
            </div>
            <div className="hidden text-[11px] opacity-85 sm:block">
              中共某市直机关工作委员会 · 政务协同内网（密级：非涉密）
            </div>
          </div>
        </div>

        <nav aria-label="党政模块导航" className="hidden items-center gap-1 lg:flex">
          {[
            { id: "home", label: "工作台" },
            { id: "docs", label: "公文流转" },
            { id: "supervise", label: "督查督办" },
            { id: "party", label: "智慧党建" },
            { id: "archive", label: "规范档案" },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setNav(item.id)}
              className={cn(
                "cursor-pointer rounded-[6px] px-3 py-1.5 text-[13px] font-medium transition-colors",
                nav === item.id
                  ? "bg-surface text-danger-fg shadow-thumb"
                  : "text-accent-fg/90 hover:bg-surface/15"
              )}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <span className="hidden items-center gap-1.5 rounded-[6px] bg-surface/15 px-2.5 py-1 text-[11.5px] xl:inline-flex">
            <ShieldCheck className="size-3.5" />
            <span>等保三级 · CA 已认证</span>
          </span>
          <div className="flex items-center gap-2 text-[12.5px]">
            <Avatar name="张建国" size="xs" tone="neutral" />
            <span className="hidden font-medium sm:inline">张建国</span>
          </div>
        </div>
      </header>

      {/* Main Scroll Body */}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-6 md:py-5">
        <div className="mx-auto flex w-full max-w-[1220px] flex-col gap-4">
          {/* Official Red-Header Dispatch Banner */}
          <div className="w-gov-red-banner flex flex-col justify-between gap-3 rounded-[12px] px-4 py-3.5 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-start gap-3">
              <span className="w-gov-red-badge mt-0.5 shrink-0 rounded-[4px] px-2 py-0.5 text-[11px] font-semibold tracking-wider">
                红头督办
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[14px] font-semibold text-fg">
                    中共市委办公厅印发《2026年深化“一网通办”改革重点任务清单》的通知
                  </span>
                  <span className="font-mono text-[11.5px] text-danger-fg">市委办发〔2026〕18号</span>
                </div>
                <p className="mt-0.5 text-[12px] text-fg-secondary">
                  今日共有 {pendingCount} 件公文待签批（其中特急件 {urgentCount} 件），请于 17:30 前完成阅办反馈。
                </p>
              </div>
            </div>
            <Button
              variant="danger"
              size="sm"
              className="shrink-0"
              onPress={() => setSelectedDoc(docs[0])}
            >
              <span>立即阅办</span>
              <ArrowRight className="size-3.5" />
            </Button>
          </div>

          {/* 5 Solemn Governance KPI Tiles */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {[
              { label: "待签批公文", val: `${pendingCount}`, unit: "件", note: `特急 ${urgentCount} 件`, tone: "danger" as const },
              { label: "督办按期办结率", val: "98.6", unit: "%", note: "较上月 +1.2%", tone: "success" as const },
              { label: "三会一课完成率", val: "94.2", unit: "%", note: "42/45 党支部", tone: "accent" as const },
              { label: "基层民情直报", val: "128", unit: "件", note: "已办结 119 件", tone: "neutral" as const },
              { label: "群众满意度测评", val: "99.1", unit: "分", note: "市直排名前三", tone: "success" as const },
            ].map((item) => (
              <div key={item.label} className="w-paper flex flex-col justify-between gap-2 rounded-[12px] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-[12px] font-medium text-fg-secondary">{item.label}</span>
                  <Chip tone={item.tone} size="xs">{item.note}</Chip>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="w-num text-[24px] font-semibold tracking-[-0.02em] text-fg">{item.val}</span>
                  <span className="text-[12px] text-fg-muted">{item.unit}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Main 12-Col Governance Grid */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left 8 cols: Official Document Queue + Key Supervision Tasks */}
            <div className="flex flex-col gap-4 lg:col-span-8">
              <div className="w-paper flex flex-col gap-3 rounded-[12px] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="h-4 w-1 rounded-full bg-danger" />
                    <h2 className="text-[14.5px] font-semibold text-fg">公文流转与签批台账</h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Segment
                      size="xs"
                      ariaLabel="公文分类"
                      value={docTab}
                      onChange={setDocTab}
                      options={[
                        { value: "all", label: "全部" },
                        { value: "incoming", label: "收文" },
                        { value: "outgoing", label: "发文" },
                        { value: "supervision", label: "督办" },
                        { value: "meeting", label: "会议" },
                      ]}
                    />
                    <label className="relative flex items-center">
                      <Magnifier className="pointer-events-none absolute left-2.5 size-3.5 text-fg-muted" />
                      <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="检索文号或标题…"
                        className="h-7 w-40 rounded-[6px] border border-border-strong bg-canvas pr-2 pl-7 text-[12px] text-fg placeholder:text-fg-muted focus:border-danger focus:bg-surface focus:outline-none"
                      />
                    </label>
                  </div>
                </div>

                <DataTable
                  rows={filteredDocs}
                  getRowId={(r) => r.id}
                  columns={[
                    {
                      key: "urgency",
                      header: "缓急",
                      render: (r) => (
                        <Chip
                          size="xs"
                          tone={r.urgency === "特急" ? "danger" : r.urgency === "加急" ? "warning" : "neutral"}
                        >
                          {r.urgency}
                        </Chip>
                      ),
                    },
                    {
                      key: "title",
                      header: "文件标题与文号",
                      render: (r) => (
                        <button
                          type="button"
                          onClick={() => setSelectedDoc(r)}
                          className="min-w-[200px] cursor-pointer text-left hover:text-accent"
                        >
                          <div className="font-medium text-fg">{r.title}</div>
                          <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-fg-muted">
                            <span>{r.docNo}</span>
                            <span>·</span>
                            <span>{r.sender}</span>
                          </div>
                        </button>
                      ),
                    },
                    {
                      key: "deadline",
                      header: "办理时限",
                      render: (r) => <span className="w-num text-[12px] text-fg-secondary">{r.deadline}</span>,
                    },
                    {
                      key: "status",
                      header: "状态",
                      render: (r) => (
                        <Chip
                          size="xs"
                          tone={r.status === "已签发" ? "success" : r.status === "待签批" ? "danger" : "accent"}
                        >
                          {r.status}
                        </Chip>
                      ),
                    },
                    {
                      key: "action",
                      header: "操作",
                      align: "right",
                      render: (r) => (
                        <Button variant="secondary" size="xs" onPress={() => setSelectedDoc(r)}>
                          阅办
                        </Button>
                      ),
                    },
                  ]}
                />
              </div>

              {/* Supervision Progress Board */}
              <div className="w-paper flex flex-col gap-3 rounded-[12px] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-4 w-1 rounded-full bg-accent" />
                    <h2 className="text-[14.5px] font-semibold text-fg">年度重点督办任务进度</h2>
                  </div>
                  <span className="text-[11.5px] text-fg-muted">数据同步至市政府督查室</span>
                </div>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {SUPERVISION_TASKS.map((t) => (
                    <div key={t.name} className="rounded-[10px] border border-separator bg-canvas p-3">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[12.5px] font-medium text-fg">{t.name}</span>
                        <span className="w-num shrink-0 font-mono text-[12px] font-semibold text-fg">{t.progress}%</span>
                      </div>
                      <div className="mt-2">
                        <ProgressBar value={t.progress} tone={t.tone} />
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11px] text-fg-muted">
                        <span>牵头：{t.dept}</span>
                        <span className="w-num">节点：{t.due}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 4 cols: Party Organization + Official Notices + Standard Templates */}
            <div className="flex flex-col gap-4 lg:col-span-4">
              <DonutChartCard
                title="基层党组织生活达标情况"
                subtitle="45 个直属党支部 · 本月考核"
                centerValue="94.2%"
                centerLabel="达标率"
                slices={[
                  { name: "已按期完成", value: 42, tone: "danger" },
                  { name: "进行中", value: 2, tone: "warning" },
                  { name: "待补录台账", value: 1, tone: "neutral" },
                ]}
              />

              {/* Notice Board */}
              <div className="w-paper flex flex-col gap-2.5 rounded-[12px] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-4 w-1 rounded-full bg-danger" />
                    <h2 className="text-[14px] font-semibold text-fg">政务通知公告</h2>
                  </div>
                  <span className="text-[11.5px] text-accent">全部</span>
                </div>
                <div className="divide-y divide-separator">
                  {[
                    { tag: "置顶", tone: "danger" as const, title: "关于严明节日期间值班值守与纪律作风的通知", date: "05-10" },
                    { tag: "公示", tone: "accent" as const, title: "2026年度市级数字化示范项目评审结果公示", date: "05-09" },
                    { tag: "通知", tone: "neutral" as const, title: "电子公文国密签名证书升级维护时间安排", date: "05-08" },
                    { tag: "学习", tone: "danger" as const, title: "机关党委中心组五月专题学习参考资料汇编", date: "05-07" },
                  ].map((n) => (
                    <button
                      key={n.title}
                      type="button"
                      onClick={() => toast.info(`已打开公告：${n.title}`)}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 py-2 text-left transition-colors hover:text-accent"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <Chip tone={n.tone} size="xs">{n.tag}</Chip>
                        <span className="truncate text-[12.5px] text-fg">{n.title}</span>
                      </span>
                      <span className="w-num shrink-0 font-mono text-[11px] text-fg-muted">{n.date}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Standard Document Downloads */}
              <div className="w-paper flex flex-col gap-2.5 rounded-[12px] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-4 w-1 rounded-full bg-accent" />
                    <h2 className="text-[14px] font-semibold text-fg">标准公文模板库</h2>
                  </div>
                  <span className="text-[11px] text-fg-muted">GB/T 9704</span>
                </div>
                <div className="flex flex-col gap-1.5">
                  {[
                    { name: "党政机关红头公文标准排版.docx", size: "124 KB" },
                    { name: "重点事项督查立项登记表.xlsx", size: "48 KB" },
                    { name: "机关党委三会一课记录规范.pdf", size: "860 KB" },
                  ].map((f) => (
                    <div
                      key={f.name}
                      className="flex items-center justify-between gap-2 rounded-[8px] border border-separator bg-canvas px-3 py-2"
                    >
                      <span className="flex min-w-0 items-center gap-2 text-[12px] text-fg">
                        <FileText className="size-3.5 shrink-0 text-accent" />
                        <span className="truncate">{f.name}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => toast.success(`已开始下载：${f.name}`)}
                        className="shrink-0 cursor-pointer text-[11.5px] font-medium text-accent hover:underline"
                      >
                        下载
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Official Document Approval Drawer */}
      <Drawer
        open={selectedDoc !== null}
        onClose={() => setSelectedDoc(null)}
        title={selectedDoc ? `公文签批 · ${selectedDoc.docNo}` : ""}
        description={selectedDoc?.sender}
      >
        {selectedDoc && (
          <div className="flex flex-col gap-4">
            <div className="rounded-[10px] border-t-[3px] border-danger bg-canvas p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <Chip tone={selectedDoc.urgency === "特急" ? "danger" : "warning"} size="xs">
                  {selectedDoc.urgency}
                </Chip>
                <Chip tone="neutral" size="xs">密级：{selectedDoc.security}</Chip>
                <Chip tone={selectedDoc.status === "已签发" ? "success" : "accent"} size="xs">
                  {selectedDoc.status}
                </Chip>
              </div>
              <h3 className="mt-2 text-[14.5px] font-semibold text-fg">{selectedDoc.title}</h3>
              <p className="mt-2 text-[12.5px] leading-[20px] text-fg-secondary">{selectedDoc.summary}</p>
            </div>

            <div className="rounded-[10px] border border-separator bg-surface p-3.5">
              <div className="text-[12px] font-semibold text-fg">办公室拟办意见</div>
              <p className="mt-1 text-[12.5px] leading-[19px] text-fg-secondary">{selectedDoc.suggestion}</p>
            </div>

            <Timeline
              items={[
                { id: "t1", title: `${selectedDoc.sender} 发起行文`, time: "09:10", tone: "accent" },
                { id: "t2", title: "综合科形式审查与编号登记", time: "09:42", tone: "success" },
                { id: "t3", title: "等待分管领导批示签发", time: `限 ${selectedDoc.deadline}`, tone: "warning" },
              ]}
            />

            <Textarea
              label="领导批示意见"
              value={opinion}
              onChange={(e) => setOpinion(e.target.value)}
              rows={3}
            />

            <div className="flex items-center justify-end gap-2 border-t border-separator pt-3">
              <Button variant="secondary" size="sm" onPress={() => approveSelectedDoc("办理中")}>
                转办督查
              </Button>
              <Button variant="danger" size="sm" onPress={() => approveSelectedDoc("已签发")}>
                <Check className="size-3.5" />
                <span>同意并签发</span>
              </Button>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}

/* ============================================================================
 * 2. 统办门户 · 政企统一门户工作台 (gov-unified-portal)
 * 吸收统一门户 & MES 3.0 三栏布局：深蓝顶栏、通用应用、6 步流程、常用单据与我的待办
 * ========================================================================== */

interface PortalTodo {
  id: string;
  tab: "oa" | "finance" | "audit";
  tag: string;
  title: string;
  node: string;
  time: string;
  done?: boolean;
}

const INITIAL_PORTAL_TODOS: PortalTodo[] = [
  { id: "p1", tab: "oa", tag: "待审批", title: "办公厅综合处关于2026年政务云扩容采购立项的呈批件", node: "分管领导审批", time: "2026-05-10 10:15" },
  { id: "p2", tab: "oa", tag: "待会签", title: "信息中心网络安全等保复测服务合同会签流程", node: "法务合规会签", time: "2026-05-10 09:42" },
  { id: "p3", tab: "oa", tag: "待审批", title: "人事处关于第二季度干部培训班经费与场地统筹申请", node: "部门负责人审核", time: "2026-05-09 16:28" },
  { id: "p4", tab: "finance", tag: "待核销", title: "专项资金拨付单 · 智慧政务一网通办二期阶段验收款", node: "财务复核", time: "2026-05-09 14:10" },
  { id: "p5", tab: "finance", tag: "待审批", title: "机关物业与机房年度运维预算调整申请单", node: "预算科审核", time: "2026-05-08 17:05" },
  { id: "p6", tab: "audit", tag: "待核验", title: "2026年第一季度招投标合规抽检整改反馈报告", node: "纪检督查复核", time: "2026-05-08 11:30" },
];

const COMMON_APPS = [
  { id: "oa", name: "OA 协同系统", desc: "公文与审批", icon: <FileText className="size-4" />, tone: "accent" as const },
  { id: "mail", name: "政务安全邮箱", desc: "国密收发", icon: <Envelope className="size-4" />, tone: "success" as const },
  { id: "fin", name: "财务共享中心", desc: "预算与报销", icon: <ChartColumn className="size-4" />, tone: "warning" as const },
  { id: "im", name: "政企即时通", desc: "内网沟通", icon: <Comment className="size-4" />, tone: "accent" as const },
  { id: "kb", name: "政策知识库", desc: "法规检索", icon: <BookOpen className="size-4" />, tone: "accent" as const },
  { id: "drive", name: "安全政务云盘", desc: "加密归档", icon: <Folder className="size-4" />, tone: "warning" as const },
  { id: "flow", name: "流程编排引擎", desc: "表单审批", icon: <Layers className="size-4" />, tone: "success" as const },
];

const FLOW_STEPS: Record<"doc" | "project" | "procurement", string[]> = {
  doc: ["拟稿起草", "处室初审", "联席会签", "领导审定", "套红用印", "归档分发"],
  project: ["需求提出", "立项评审", "预算核定", "采购实施", "验收评估", "绩效归档"],
  procurement: ["计划申报", "合规审查", "挂网招标", "评标公示", "合同签订", "履约验收"],
};

const QUICK_FORMS = [
  "公文呈批单", "用印申请单", "专项立项单",
  "采购备案单", "差旅审批单", "会议保障单",
  "资产调拨单", "信息公开表", "数据共享单",
];

const CALENDAR_DAYS = [
  { d: 1, muted: false }, { d: 2, muted: false, active: true }, { d: 3, muted: false },
  { d: 4, muted: false }, { d: 5, muted: false }, { d: 6, muted: false }, { d: 7, muted: false },
  { d: 8, muted: false }, { d: 9, muted: false }, { d: 10, muted: false, hasEvent: true },
  { d: 11, muted: false }, { d: 12, muted: false, hasEvent: true }, { d: 13, muted: false }, { d: 14, muted: false },
  { d: 15, muted: false, hasEvent: true }, { d: 16, muted: false }, { d: 17, muted: false },
  { d: 18, muted: false }, { d: 19, muted: false }, { d: 20, muted: false, hasEvent: true }, { d: 21, muted: false },
  { d: 22, muted: false }, { d: 23, muted: false }, { d: 24, muted: false }, { d: 25, muted: false },
  { d: 26, muted: false }, { d: 27, muted: false }, { d: 28, muted: false },
];

export function GovUnifiedPortalView() {
  const [topModule, setTopModule] = useState("home");
  const [flowType, setFlowType] = useState<"doc" | "project" | "procurement">("doc");
  const [todoTab, setTodoTab] = useState<"oa" | "finance" | "audit">("oa");
  const [todos, setTodos] = useState<PortalTodo[]>(INITIAL_PORTAL_TODOS);
  const [selectedDay, setSelectedDay] = useState(10);
  const [page, setPage] = useState(1);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");

  const visibleTodos = todos.filter((t) => t.tab === todoTab);

  const handleApproveTodo = (id: string) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: true, tag: "已办结" } : t)));
    toast.success("审批流程已流转至下一节点");
  };

  return (
    <div className="w-gov-sky-canvas flex h-full min-h-0 w-full flex-col text-fg">
      {/* Crisp Sky-Blue Unified Gov Portal Top Navigation Bar (Never Black) */}
      <header className="w-gov-sky-header flex h-13 shrink-0 items-center justify-between gap-3 px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex items-center gap-2 font-semibold tracking-[0.01em] text-fg">
            <span className="flex size-7 items-center justify-center rounded-[6px] bg-accent text-accent-fg">
              <Globe className="size-4" />
            </span>
            <span className="truncate text-[14.5px]">统办门户 · 政务协同</span>
          </div>

          <nav aria-label="门户主导航" className="hidden items-center gap-1 lg:flex">
            {[
              { id: "home", label: "首页" },
              { id: "oa", label: "数字化办公" },
              { id: "supply", label: "政采与资产" },
              { id: "data", label: "数据归集链" },
              { id: "finance", label: "财经与管控" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTopModule(item.id)}
                className={cn(
                  "cursor-pointer rounded-[6px] px-3 py-1.5 text-[12.5px] font-medium transition-colors",
                  topModule === item.id
                    ? "bg-accent text-accent-fg shadow-thumb"
                    : "text-fg-secondary hover:bg-accent-soft hover:text-accent"
                )}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3 text-[12px]">
          <span className="hidden items-center gap-1.5 text-fg-secondary sm:inline-flex">
            <Display className="size-3.5 text-accent" />
            <span>控制台</span>
          </span>
          <span className="relative inline-flex size-7 items-center justify-center rounded-[6px] border border-border bg-surface text-fg-secondary">
            <Bell className="size-3.5" />
            <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-danger text-[9.5px] font-semibold text-accent-fg">
              3
            </span>
          </span>
          <span className="hidden font-mono text-[11.5px] text-fg-secondary md:inline">2408660008</span>
          <Avatar name="陈明远" size="xs" tone="accent" />
        </div>
      </header>

      {/* Main Content */}
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-6 md:py-5">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-4">
          {/* Top Horizontal SSO Common Applications Bar */}
          <section className="w-paper flex flex-col gap-3 rounded-[12px] p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-accent" />
                <h2 className="text-[14px] font-semibold text-fg">通用应用（单点直达）</h2>
              </div>
              <button
                type="button"
                onClick={() => toast.info("已打开全部 24 项政企应用目录")}
                className="cursor-pointer text-[12px] font-medium text-accent hover:underline"
              >
                全部应用
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
              {COMMON_APPS.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => toast.info(`SSO 单点登录：${app.name}`)}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded-[10px] border border-separator bg-canvas px-3 py-2.5 text-left transition-colors hover:border-accent/50 hover:bg-surface"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[12.5px] font-medium text-fg">{app.name}</div>
                    <div className="truncate text-[11px] text-fg-muted">{app.desc}</div>
                  </div>
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-[8px]",
                      app.tone === "success"
                        ? "bg-success-soft text-success-fg"
                        : app.tone === "warning"
                          ? "bg-warning-soft text-warning-fg"
                          : "bg-accent-soft text-accent"
                    )}
                  >
                    {app.icon}
                  </span>
                </button>
              ))}
            </div>
          </section>

          {/* 3-Column Portal Grid */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left + Center (9 cols) */}
            <div className="flex flex-col gap-4 lg:col-span-9">
              {/* Workflow Stepper Template Card (Image 6) */}
              <div className="w-paper flex flex-col gap-3.5 rounded-[12px] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-accent" />
                    <h2 className="text-[14px] font-semibold text-fg">标准办事流程模板</h2>
                  </div>
                  <Segment
                    size="xs"
                    ariaLabel="流程类型"
                    value={flowType}
                    onChange={setFlowType}
                    options={[
                      { value: "doc", label: "公文签发流程" },
                      { value: "project", label: "专项立项流程" },
                      { value: "procurement", label: "采购备案流程" },
                    ]}
                  />
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => toast.success("已发起标准流程表单")}
                    className="flex cursor-pointer items-center gap-3 rounded-[10px] border border-separator bg-canvas p-3 text-left transition-colors hover:border-accent/50"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-accent-soft text-accent">
                      <FilePlus className="size-4" />
                    </span>
                    <div>
                      <div className="text-[13px] font-medium text-fg">快速提单</div>
                      <div className="text-[11.5px] text-fg-muted">一键跳转 OA 发起标准审批单据</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => toast.info("已下载流程标准说明模板包")}
                    className="flex cursor-pointer items-center gap-3 rounded-[10px] border border-separator bg-canvas p-3 text-left transition-colors hover:border-accent/50"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-success-soft text-success-fg">
                      <BookOpen className="size-4" />
                    </span>
                    <div>
                      <div className="text-[13px] font-medium text-fg">规范模板下载</div>
                      <div className="text-[11.5px] text-fg-muted">获取最新办事指南与标准附件模板</div>
                    </div>
                  </button>
                </div>

                {/* 6-Step Horizontal Pipeline */}
                <div className="grid grid-cols-2 gap-2 rounded-[10px] border border-separator bg-canvas p-3 sm:grid-cols-3 lg:grid-cols-6">
                  {FLOW_STEPS[flowType].map((step, i) => (
                    <div key={step} className="flex flex-col items-center gap-1.5 text-center">
                      <span
                        className={cn(
                          "w-num flex size-7 items-center justify-center rounded-full font-mono text-[11.5px] font-semibold",
                          i < 3 ? "bg-accent text-accent-fg" : "bg-surface text-fg-secondary shadow-field"
                        )}
                      >
                        0{i + 1}
                      </span>
                      <span className="text-[12px] font-medium text-fg">{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Middle Row: Top-5 High Frequency Ranking + Common Forms Grid */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <div className="w-paper flex flex-col gap-3 rounded-[12px] p-4 md:col-span-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-accent" />
                      <h2 className="text-[14px] font-semibold text-fg">高频事项排行 (Top 5)</h2>
                    </div>
                    <span className="text-[11px] text-fg-muted">本月办件</span>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    {[
                      { rank: "01", label: "公文拟稿与签发", val: "12,480", pct: 94, tone: "danger" as const },
                      { rank: "02", label: "专项资金核销拨付", val: "9,820", pct: 79, tone: "warning" as const },
                      { rank: "03", label: "政务数据共享审批", val: "8,310", pct: 68, tone: "accent" as const },
                      { rank: "04", label: "政府采购备案登记", val: "6,940", pct: 56, tone: "accent" as const },
                      { rank: "05", label: "会议室与公车统筹", val: "5,210", pct: 43, tone: "default" as const },
                    ].map((item) => (
                      <div key={item.rank} className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-[12px]">
                          <span className="flex items-center gap-2">
                            <span
                              className={cn(
                                "w-num font-mono text-[11px] font-semibold",
                                item.tone === "danger"
                                  ? "text-danger-fg"
                                  : item.tone === "warning"
                                    ? "text-warning-fg"
                                    : "text-accent"
                              )}
                            >
                              {item.rank}
                            </span>
                            <span className="text-fg">{item.label}</span>
                          </span>
                          <span className="w-num font-mono text-[11.5px] text-fg-muted">{item.val}</span>
                        </div>
                        <ProgressBar value={item.pct} tone={item.tone === "danger" ? "accent" : item.tone} />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="w-paper flex flex-col gap-3 rounded-[12px] p-4 md:col-span-7">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-accent" />
                      <h2 className="text-[14px] font-semibold text-fg">常用单据直达</h2>
                    </div>
                    <span className="text-[11.5px] text-fg-muted">点击立即发起</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {QUICK_FORMS.map((formName) => (
                      <button
                        key={formName}
                        type="button"
                        onClick={() => toast.info(`正在打开：${formName}`)}
                        className="flex h-11 cursor-pointer items-center justify-center rounded-[8px] border border-separator bg-canvas px-2 text-center text-[12.5px] font-medium text-fg transition-colors hover:border-accent hover:bg-accent-soft/50 hover:text-accent"
                      >
                        {formName}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Tabbed My Todos List with Pagination (Image 7) */}
              <div className="w-paper flex flex-col gap-3 rounded-[12px] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      <span className="size-2 rounded-full bg-accent" />
                      <h2 className="text-[14px] font-semibold text-fg">我的待办</h2>
                    </div>
                    <Segment
                      size="xs"
                      ariaLabel="待办来源系统"
                      value={todoTab}
                      onChange={setTodoTab}
                      options={[
                        { value: "oa", label: "OA 系统" },
                        { value: "finance", label: "财务共享" },
                        { value: "audit", label: "督查审计" },
                      ]}
                    />
                  </div>
                  <span className="text-[11.5px] text-fg-muted">共 {visibleTodos.length} 条记录</span>
                </div>

                <div className="divide-y divide-separator">
                  {visibleTodos.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[12.5px]"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <Chip tone={item.done ? "success" : "warning"} size="xs">
                          {item.tag}
                        </Chip>
                        <span className={cn("truncate font-medium", item.done ? "text-fg-muted line-through" : "text-fg")}>
                          {item.title}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-3 text-[11.5px] text-fg-muted">
                        <span className="hidden sm:inline">节点：{item.node}</span>
                        <span className="w-num font-mono">{item.time}</span>
                        {!item.done && (
                          <Button variant="secondary" size="xs" onPress={() => handleApproveTodo(item.id)}>
                            签批
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end pt-1">
                  <Pagination page={page} totalPages={5} onChange={setPage} />
                </div>
              </div>
            </div>

            {/* Right 3 cols: Calendar + Feedback Card + Help & Docs */}
            <div className="flex flex-col gap-4 lg:col-span-3">
              <div className="w-paper flex flex-col gap-3 rounded-[12px] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-accent" />
                    <h2 className="text-[14px] font-semibold text-fg">我的日程</h2>
                  </div>
                  <span className="font-mono text-[11.5px] text-fg-muted">2026年 5月</span>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-fg-muted">
                  {["日", "一", "二", "三", "四", "五", "六"].map((w) => (
                    <span key={w} className="py-1">{w}</span>
                  ))}
                  {CALENDAR_DAYS.map((cell) => {
                    const isSel = selectedDay === cell.d;
                    return (
                      <button
                        key={cell.d}
                        type="button"
                        onClick={() => setSelectedDay(cell.d)}
                        className={cn(
                          "w-num relative flex h-7 cursor-pointer items-center justify-center rounded-[6px] text-[12px] transition-colors",
                          isSel
                            ? "bg-accent font-semibold text-accent-fg"
                            : "text-fg hover:bg-surface-muted"
                        )}
                      >
                        {cell.d}
                        {cell.hasEvent && !isSel && (
                          <span className="absolute bottom-0.5 size-1 rounded-full bg-accent" />
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="rounded-[8px] border border-separator bg-canvas p-2.5 text-[11.5px]">
                  <div className="font-medium text-fg">5 月 {selectedDay} 日重点议程</div>
                  <div className="mt-1 text-fg-secondary">10:00 数字化政务周例会 · 3号会议室</div>
                  <div className="mt-0.5 text-fg-muted">15:00 跨委办局数据共享联席会签</div>
                </div>
              </div>

              {/* Feedback Banner */}
              <div className="w-gov-blue-card flex flex-col gap-3 rounded-[12px] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[14px] font-semibold">平台意见反馈</span>
                  <Sparkles className="size-4 opacity-85" />
                </div>
                <p className="text-[12px] leading-[18px] opacity-90">
                  如遇审批流卡顿、权限申请或公文格式问题，可直接提交工单由信息中心专人响应。
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setFeedbackOpen(true)}
                    className="cursor-pointer rounded-[6px] bg-surface px-3 py-1.5 text-[12px] font-medium text-accent transition-opacity hover:opacity-90"
                  >
                    我要反馈
                  </button>
                  <button
                    type="button"
                    onClick={() => toast.info("当前共有 2 条已办结反馈记录")}
                    className="cursor-pointer rounded-[6px] bg-surface/15 px-3 py-1.5 text-[12px] font-medium text-accent-fg hover:bg-surface/25"
                  >
                    历史记录
                  </button>
                </div>
              </div>

              {/* Help & Docs Center */}
              <div className="w-paper flex flex-col gap-2.5 rounded-[12px] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-accent" />
                    <h2 className="text-[14px] font-semibold text-fg">帮助与文档中心</h2>
                  </div>
                </div>
                <div className="flex flex-col gap-2 text-[12px]">
                  {[
                    "【常见问题】统一认证 CA 证书登录指南",
                    "【操作规范】电子公文套红与归档流程说明",
                    "【制度汇编】政务数据共享安全管理办法",
                    "【模板包】2026 年度预算申报标准表格",
                  ].map((doc) => (
                    <button
                      key={doc}
                      type="button"
                      onClick={() => toast.info(`打开文档：${doc}`)}
                      className="truncate text-left text-fg-secondary transition-colors hover:text-accent"
                    >
                      {doc}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={feedbackOpen} onClose={() => setFeedbackOpen(false)} title="提交平台意见反馈" size="sm">
        <div className="flex flex-col gap-3">
          <Textarea
            label="问题描述或建议"
            placeholder="请描述遇到的问题模块与具体现象…"
            value={feedbackText}
            onChange={(e) => setFeedbackText(e.target.value)}
            rows={4}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onPress={() => setFeedbackOpen(false)}>取消</Button>
            <Button
              variant="primary"
              size="sm"
              onPress={() => {
                setFeedbackOpen(false);
                setFeedbackText("");
                toast.success("反馈工单已提交，信息中心将在 2 小时内响应");
              }}
            >
              提交反馈
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

/* ============================================================================
 * 3. 智政中枢 · 政务 AI 智慧调度工作台 (gov-smart-workbench)
 * 吸收 AI 智慧工作台 + 深蓝侧栏欢迎横幅 + 双趋势图 + 效能/环图/实时告警
 * ========================================================================== */

const TREND_7D = [
  { day: "09-10", calls: 162, rate: 94 },
  { day: "09-11", calls: 124, rate: 95 },
  { day: "09-12", calls: 138, rate: 96 },
  { day: "09-13", calls: 171, rate: 97 },
  { day: "09-14", calls: 132, rate: 95 },
  { day: "09-15", calls: 154, rate: 98 },
  { day: "09-16", calls: 168, rate: 99 },
];

const DEPT_METRICS = [
  { dept: "发改", handled: 164, auto: 128 },
  { dept: "人社", handled: 142, auto: 112 },
  { dept: "住建", handled: 118, auto: 95 },
  { dept: "市监", handled: 151, auto: 124 },
  { dept: "卫健", handled: 109, auto: 88 },
  { dept: "税务", handled: 136, auto: 118 },
];

export function GovSmartWorkbenchView() {
  const [nav, setNav] = useState("workbench");
  const [search, setSearch] = useState("");
  const [alerts, setAlerts] = useState([
    { id: "a1", level: "danger" as const, title: "12345 热点诉求积压预警", desc: "城西片区供水维修工单 1 小时新增 46 件，建议调度增援", time: "09:28", ack: false },
    { id: "a2", level: "warning" as const, title: "政务大模型算力配额预警", desc: "公文校核专用节点推理并发已达 88% 阈值", time: "09:15", ack: false },
    { id: "a3", level: "accent" as const, title: "政策法规知识库自动同步", desc: "新增 14 份省级惠企政策文件，向量索引校验通过", time: "08:47", ack: false },
  ]);

  const ackAlert = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, ack: true } : a)));
    toast.success("已签收处置该告警事件");
  };

  return (
    <div className="w-gov-sky-canvas flex h-full min-h-0 w-full overflow-hidden text-fg">
      {/* Authoritative Royal Gov Blue Sidebar (Image 4, Deep Blue - Never Black) */}
      <aside className="w-gov-blue-sidebar hidden w-[212px] shrink-0 flex-col md:flex">
        <div className="flex h-13 items-center gap-2.5 border-b border-surface/15 px-4">
          <span className="flex size-7 items-center justify-center rounded-[7px] bg-surface/15 text-accent-fg">
            <Sparkles className="size-4" />
          </span>
          <span className="truncate text-[14px] font-semibold">智政中枢 AI</span>
        </div>

        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-2.5 py-3">
          {[
            { id: "workbench", label: "工作台总览", icon: <House className="size-3.5" /> },
            { id: "agents", label: "政务智能体", icon: <Sparkles className="size-3.5" />, badge: "312" },
            { id: "kb", label: "政策知识库", icon: <BookOpen className="size-3.5" /> },
            { id: "hotline", label: "12345 热线", icon: <Comment className="size-3.5" />, badge: "8" },
            { id: "records", label: "调用与审计", icon: <FileText className="size-3.5" /> },
            { id: "quota", label: "算力与配额", icon: <ChartColumn className="size-3.5" /> },
            { id: "alerts", label: "监控告警", icon: <Bell className="size-3.5" /> },
            { id: "settings", label: "安全与设置", icon: <Sliders className="size-3.5" /> },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setNav(item.id)}
              className={cn(
                "flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-3 text-left text-[12.5px] transition-colors",
                nav === item.id
                  ? "bg-surface/20 font-medium text-accent-fg shadow-thumb"
                  : "text-accent-fg/80 hover:bg-surface/10 hover:text-accent-fg"
              )}
            >
              <span className="flex items-center gap-2.5">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {item.badge && (
                <span className="w-num rounded-[4px] bg-surface/15 px-1.5 py-0.5 text-[10.5px]">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="border-t border-surface/15 p-3">
          <div className="rounded-[10px] bg-surface/12 p-3 text-[11.5px]">
            <div className="font-medium text-accent-fg">政务 AI 辅助值班</div>
            <p className="mt-1 text-accent-fg/75">支持公文校核、政策速查与工单自动分拨</p>
            <button
              type="button"
              onClick={() => toast.info("已唤起政务智能体对话窗口")}
              className="mt-2 inline-flex cursor-pointer items-center gap-1 font-medium text-accent-fg hover:underline"
            >
              立即咨询 <ArrowRight className="size-3" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Right Column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="w-gov-sky-header flex h-13 shrink-0 items-center justify-between gap-3 px-4 md:px-6">
          <span className="truncate text-[14px] font-semibold text-fg">
            一站式政务智能体与业务运行调度平台
          </span>
          <div className="flex items-center gap-2.5">
            <Chip tone="success" size="xs">内网专有模型在线</Chip>
            <Avatar name="李丽珍" size="xs" tone="accent" />
            <span className="hidden text-[12.5px] font-medium text-fg sm:inline">李丽珍</span>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-6">
          <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-4">
            {/* Sky-Blue Welcome & Global Search Hero Banner (Image 1 & 4) */}
            <div className="w-gov-sky-banner flex flex-col justify-between gap-4 rounded-[12px] p-5 lg:flex-row lg:items-center">
              <div className="flex-1">
                <div className="flex flex-wrap items-baseline gap-2">
                  <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-fg">
                    管控政务大模型智能体
                  </h1>
                  <span className="text-[13px] text-fg-secondary">构建安全可控的数智政务底座</span>
                </div>

                <div className="mt-3 flex max-w-[560px] items-center gap-2">
                  <div className="relative flex-1">
                    <Magnifier className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-fg-muted" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="检索政务智能体、政策知识库、12345 热点工单…"
                      className="h-9 w-full rounded-[8px] border border-border-strong bg-canvas pr-3 pl-9 text-[12.5px] text-fg placeholder:text-fg-muted focus:border-accent focus:bg-surface focus:outline-none"
                    />
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    onPress={() => toast.info(search ? `检索：${search}` : "请输入检索关键词")}
                  >
                    搜索
                  </Button>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[11.5px] text-fg-muted">
                  <span>热门检索：</span>
                  {["公文校核", "12345 热线", "惠企补贴", "政策问答", "督办追踪"].map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => setSearch(kw)}
                      className="cursor-pointer rounded-[5px] bg-fill px-2 py-0.5 text-fg-secondary hover:text-accent"
                    >
                      {kw}
                    </button>
                  ))}
                </div>
              </div>

              <div className="hidden shrink-0 grid-cols-2 gap-2.5 rounded-[10px] border border-separator bg-canvas p-3 sm:grid">
                <div>
                  <div className="text-[11px] text-fg-muted">等保合规状态</div>
                  <div className="mt-0.5 text-[13px] font-semibold text-success-fg">国密全链路</div>
                </div>
                <div>
                  <div className="text-[11px] text-fg-muted">接入委办局</div>
                  <div className="w-num mt-0.5 text-[13px] font-semibold text-fg">38 家单位</div>
                </div>
              </div>
            </div>

            {/* 5 Icon KPI Cards (Image 1) */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              {[
                { label: "活跃智能体", val: "312", unit: "个", delta: "较昨日 ↑ 8.6%", icon: <Sparkles className="size-4" />, tone: "accent" as const },
                { label: "今日办件调用", val: "156.8", unit: "万次", delta: "较昨日 ↑ 6.4%", icon: <Thunderbolt className="size-4" />, tone: "success" as const },
                { label: "知识库核验率", val: "99.7", unit: "%", delta: "零幻觉拦截", icon: <ShieldCheck className="size-4" />, tone: "success" as const },
                { label: "平均响应延迟", val: "1.14", unit: "秒", delta: "较昨日 ↓ 8.6%", icon: <Clock className="size-4" />, tone: "accent" as const },
                { label: "一次办好率", val: "96.4", unit: "%", delta: "全市领先", icon: <Check className="size-4" />, tone: "warning" as const },
              ].map((k) => (
                <div key={k.label} className="w-paper flex items-center gap-3 rounded-[12px] p-3.5">
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-[10px]",
                      k.tone === "success"
                        ? "bg-success-soft text-success-fg"
                        : k.tone === "warning"
                          ? "bg-warning-soft text-warning-fg"
                          : "bg-accent-soft text-accent"
                    )}
                  >
                    {k.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[11.5px] text-fg-muted">{k.label}</div>
                    <div className="flex items-baseline gap-1">
                      <span className="w-num text-[18px] font-semibold text-fg">{k.val}</span>
                      <span className="text-[11px] text-fg-muted">{k.unit}</span>
                    </div>
                    <div className="truncate text-[10.5px] text-fg-secondary">{k.delta}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Dual Charts Row */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <AreaChartCard
                  title="调用量与按期办结趋势（近 7 日）"
                  metric="156.8 万次"
                  trend={{ value: "+8.6%", direction: "up" }}
                  data={TREND_7D}
                  indexKey="day"
                  series={[
                    { key: "calls", label: "办件调用量（千次）", colorIndex: 1 },
                    { key: "rate", label: "一次办好率（%）", colorIndex: 2 },
                  ]}
                  height={196}
                />
              </div>
              <div className="lg:col-span-5">
                <BarChartCard
                  title="各委办局智能协同办件对比"
                  metric="820 千件"
                  data={DEPT_METRICS}
                  indexKey="dept"
                  series={[
                    { key: "handled", label: "总办件", colorIndex: 1 },
                    { key: "auto", label: "AI 辅助办结", colorIndex: 4 },
                  ]}
                  height={196}
                />
              </div>
            </div>

            {/* Bottom 3-Column Operations Row (Image 1) */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {/* Efficiency Analysis */}
              <div className="w-paper flex flex-col justify-between gap-3 rounded-[12px] p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="h-3.5 w-1 rounded-full bg-accent" />
                    <h2 className="text-[14px] font-semibold text-fg">智能体运行效能分析（今日）</h2>
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="w-num text-[26px] font-semibold text-accent">89.6%</span>
                    <span className="text-[12px] text-fg-muted">综合效能指数</span>
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  {[
                    { name: "集群可用率", val: 94.2, tone: "accent" as const },
                    { name: "响应性能率", val: 90.3, tone: "warning" as const },
                    { name: "政策准确率", val: 86.5, tone: "success" as const },
                  ].map((m) => (
                    <div key={m.name} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-fg-secondary">{m.name}</span>
                        <span className="w-num font-mono font-medium text-fg">{m.val}%</span>
                      </div>
                      <ProgressBar value={m.val} tone={m.tone} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Instance Donut */}
              <DonutChartCard
                title="政务智能体实例状态分布"
                centerValue="128"
                centerLabel="运行实例"
                slices={[
                  { name: "运行中", value: 98, tone: "success" },
                  { name: "待机中", value: 18, tone: "accent" },
                  { name: "维护中", value: 8, tone: "warning" },
                  { name: "异常", value: 4, tone: "danger" },
                ]}
              />

              {/* Real-Time Alerts */}
              <div className="w-paper flex flex-col gap-2.5 rounded-[12px] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-3.5 w-1 rounded-full bg-danger" />
                    <h2 className="text-[14px] font-semibold text-fg">实时运行告警</h2>
                  </div>
                  <span className="text-[11px] text-fg-muted">点击签收</span>
                </div>
                <div className="flex flex-col gap-2">
                  {alerts.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => ackAlert(a.id)}
                      className={cn(
                        "flex w-full cursor-pointer flex-col gap-1 rounded-[9px] border border-separator bg-canvas p-2.5 text-left transition-colors hover:border-border-strong",
                        a.ack && "opacity-60"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-[12.5px] font-medium text-fg">
                          <Chip tone={a.ack ? "success" : a.level} size="xs">
                            {a.ack ? "已签收" : a.level === "danger" ? "特急" : a.level === "warning" ? "预警" : "通知"}
                          </Chip>
                          <span className="truncate">{a.title}</span>
                        </span>
                        <span className="w-num shrink-0 font-mono text-[11px] text-fg-muted">{a.time}</span>
                      </div>
                      <p className="text-[11.5px] leading-[17px] text-fg-secondary">{a.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom 4 Quick Service Launch Cards (Image 1) */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { title: "智能体检索", desc: "按业务委办局快速匹配目标模型", cta: "立即检索" },
                { title: "流程编排发布", desc: "可视化配置政务审批流并灰度发布", cta: "立即发布" },
                { title: "基层在线反馈", desc: "提交系统运行问题由专班跟进闭环", cta: "我要留言" },
                { title: "模型合规接入", desc: "提交本地化国密模型评估与接入申请", cta: "立即申请" },
              ].map((card) => (
                <div key={card.title} className="w-paper flex flex-col justify-between gap-3 rounded-[12px] p-4">
                  <div>
                    <div className="text-[13.5px] font-semibold text-fg">{card.title}</div>
                    <p className="mt-1 text-[11.5px] leading-[17px] text-fg-secondary">{card.desc}</p>
                  </div>
                  <Button
                    variant="primary"
                    size="xs"
                    className="w-fit"
                    onPress={() => toast.info(`进入模块：${card.title}`)}
                  >
                    <span>{card.cta}</span>
                    <ArrowRight className="size-3" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. 国资监管台 · 国企多标签综合业务中台 (gov-multi-tab-console)
 * 吸收经典政企/ERP 中台布局：树形折叠侧栏、可关闭多标签顶栏、10 宫格快捷菜单与工单监控
 * ========================================================================== */

interface OpenTab {
  id: string;
  label: string;
  closable?: boolean;
}

const TREE_MENU = [
  {
    group: "资产与项目监管",
    items: [
      { id: "assets", label: "国有资产台账" },
      { id: "projects", label: "重点项目督办" },
      { id: "procurement", label: "招采合规审查" },
      { id: "safety", label: "安全巡检工单" },
    ],
  },
  {
    group: "财务与审计归档",
    items: [
      { id: "budget", label: "年度预算执行" },
      { id: "archive", label: "电子档案中心" },
    ],
  },
];

const DAILY_DOCS_BAR = [
  { date: "05/04", count: 410 },
  { date: "05/05", count: 820 },
  { date: "05/06", count: 590 },
  { date: "05/07", count: 1040 },
  { date: "05/08", count: 1333 },
  { date: "05/09", count: 740 },
  { date: "05/10", count: 960 },
];

const ASSET_ROWS = [
  { code: "GZ-2026-001", name: "高新区智算中心一期机房资产", unit: "市城投集团", value: "¥1.82 亿", state: "合规在运" },
  { code: "GZ-2026-014", name: "轨道交通三号线沿线物业包", unit: "轨道集团", value: "¥4.36 亿", state: "合规在运" },
  { code: "GZ-2026-029", name: "港口冷链物流仓储二期设备", unit: "港务控股", value: "¥6,480 万", state: "年度盘点中" },
  { code: "GZ-2026-041", name: "新能源公交充电场站资产组", unit: "公交集团", value: "¥9,120 万", state: "待审计复核" },
];

export function GovMultiTabConsoleView() {
  const [menuFilter, setMenuFilter] = useState("");
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    "资产与项目监管": true,
    "财务与审计归档": true,
  });
  const [tabs, setTabs] = useState<OpenTab[]>([
    { id: "home", label: "首页", closable: false },
    { id: "assets", label: "国有资产台账", closable: true },
    { id: "projects", label: "重点项目督办", closable: true },
    { id: "procurement", label: "招采合规审查", closable: true },
  ]);
  const [activeTab, setActiveTab] = useState("home");

  const openOrActivateTab = (id: string, label: string) => {
    setTabs((prev) => (prev.some((t) => t.id === id) ? prev : [...prev, { id, label, closable: true }]));
    setActiveTab(id);
  };

  const closeTab = (id: string) => {
    setTabs((prev) => {
      const next = prev.filter((t) => t.id !== id);
      if (activeTab === id) {
        setActiveTab(next[next.length - 1]?.id ?? "home");
      }
      return next;
    });
  };

  return (
    <div className="w-gov-sky-canvas flex h-full min-h-0 w-full overflow-hidden text-fg">
      {/* Light Sky-Blue Collapsible Tree Sidebar (Image 5) */}
      <aside className="w-gov-sky-sidebar hidden w-[214px] shrink-0 flex-col md:flex">
        <div className="flex h-12 items-center gap-2 border-b border-border px-3.5">
          <span className="flex size-6.5 items-center justify-center rounded-[6px] bg-accent text-accent-fg">
            <Layers className="size-3.5" />
          </span>
          <span className="truncate text-[13.5px] font-semibold text-fg">国资监管业务中台</span>
        </div>

        <div className="p-2.5">
          <label className="relative flex items-center">
            <Magnifier className="pointer-events-none absolute left-2.5 size-3.5 text-fg-muted" />
            <input
              type="search"
              value={menuFilter}
              onChange={(e) => setMenuFilter(e.target.value)}
              placeholder="搜索菜单…"
              className="h-8 w-full rounded-[6px] border border-border-strong bg-canvas pr-2 pl-8 text-[12px] text-fg placeholder:text-fg-muted focus:border-accent focus:bg-surface focus:outline-none"
            />
          </label>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-2.5 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab("home")}
            className={cn(
              "flex h-8.5 w-full cursor-pointer items-center gap-2 rounded-[6px] px-2.5 text-left text-[12.5px] font-medium transition-colors",
              activeTab === "home"
                ? "bg-accent text-accent-fg"
                : "text-fg-secondary hover:bg-surface-muted hover:text-fg"
            )}
          >
            <House className="size-3.5" />
            <span>首页总览</span>
          </button>

          {TREE_MENU.map((grp) => {
            const expanded = expandedGroups[grp.group] ?? true;
            const visibleItems = grp.items.filter(
              (it) => !menuFilter.trim() || it.label.includes(menuFilter.trim())
            );
            if (visibleItems.length === 0) return null;
            return (
              <div key={grp.group} className="mt-1">
                <button
                  type="button"
                  onClick={() =>
                    setExpandedGroups((prev) => ({ ...prev, [grp.group]: !expanded }))
                  }
                  className="flex h-8 w-full cursor-pointer items-center justify-between rounded-[6px] px-2.5 text-[12px] font-medium text-fg-secondary hover:bg-surface-muted hover:text-fg"
                >
                  <span>{grp.group}</span>
                  {expanded ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
                </button>
                {expanded && (
                  <div className="mt-0.5 flex flex-col gap-0.5 pl-3">
                    {visibleItems.map((it) => {
                      const active = activeTab === it.id;
                      return (
                        <button
                          key={it.id}
                          type="button"
                          onClick={() => openOrActivateTab(it.id, it.label)}
                          className={cn(
                            "flex h-7.5 w-full cursor-pointer items-center rounded-[6px] px-2.5 text-left text-[12px] transition-colors",
                            active
                              ? "bg-accent-soft font-medium text-accent-soft-fg"
                              : "text-fg-secondary hover:bg-surface-muted hover:text-fg"
                          )}
                        >
                          {it.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>

      {/* Right Main Area with Multi-Tab Bar */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Multi-Tab Strip (Image 5) */}
        <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border bg-surface px-3">
          <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <div
                  key={tab.id}
                  className={cn(
                    "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[6px] border px-2.5 text-[12px] transition-colors",
                    active
                      ? "border-accent/40 bg-accent-soft font-medium text-accent-soft-fg"
                      : "border-transparent bg-canvas text-fg-secondary hover:border-border hover:text-fg"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className="cursor-pointer"
                  >
                    {tab.label}
                  </button>
                  {tab.closable && (
                    <button
                      type="button"
                      aria-label={`关闭 ${tab.label}`}
                      onClick={() => closeTab(tab.id)}
                      className="cursor-pointer rounded p-0.5 text-fg-muted hover:bg-surface hover:text-fg"
                    >
                      <Xmark className="size-3" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Button variant="ghost" size="xs" onPress={() => toast.info("已打开应用配置中心")}>
              应用中心
            </Button>
            <Avatar name="赵国强" size="xs" tone="accent" />
          </div>
        </header>

        {/* Tab Body */}
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          {activeTab === "home" ? (
            <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-4">
              {/* Row 1: Sky-Blue Welcome Banner + 10-Tile Quick Menu */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="w-gov-sky-banner flex flex-col justify-between gap-3 rounded-[12px] p-4 lg:col-span-5">
                  <div>
                    <div className="text-[16px] font-semibold text-fg">下午好，国资监管专员！</div>
                    <p className="mt-0.5 text-[12px] text-fg-secondary">
                      今日下属 18 家市属国企数据上报正常，请及时处置待办审批。
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => openOrActivateTab("safety", "安全巡检工单")}
                      className="w-paper flex cursor-pointer items-center justify-between rounded-[10px] p-3 text-left transition-shadow hover:shadow-raised"
                    >
                      <div>
                        <div className="text-[11.5px] text-fg-muted">未读预警</div>
                        <div className="w-num mt-0.5 text-[20px] font-semibold text-fg">184</div>
                      </div>
                      <Bell className="size-4 text-accent" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openOrActivateTab("procurement", "招采合规审查")}
                      className="w-paper flex cursor-pointer items-center justify-between rounded-[10px] p-3 text-left transition-shadow hover:shadow-raised"
                    >
                      <div>
                        <div className="text-[11.5px] text-fg-muted">流程待办</div>
                        <div className="w-num mt-0.5 text-[20px] font-semibold text-fg">13</div>
                      </div>
                      <FileText className="size-4 text-warning-fg" />
                    </button>
                  </div>
                </div>

                {/* 10-Grid Quick Menu */}
                <div className="w-paper flex flex-col gap-3 rounded-[12px] p-4 lg:col-span-7">
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-semibold text-fg">快捷菜单</span>
                    <button
                      type="button"
                      onClick={() => toast.info("已进入快捷菜单自定义排序")}
                      className="cursor-pointer rounded-[6px] border border-border px-2 py-0.5 text-[11.5px] text-fg-secondary hover:text-fg"
                    >
                      配置
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {[
                      { id: "assets", label: "国有资产台账", tone: "accent" as const },
                      { id: "projects", label: "重点项目督办", tone: "success" as const },
                      { id: "procurement", label: "招采合规审查", tone: "accent" as const },
                      { id: "safety", label: "安全巡检工单", tone: "danger" as const },
                      { id: "budget", label: "年度预算执行", tone: "warning" as const },
                      { id: "archive", label: "电子档案中心", tone: "accent" as const },
                      { id: "audit", label: "三重一大备案", tone: "danger" as const },
                      { id: "kpi", label: "经营考核报表", tone: "success" as const },
                      { id: "hr", label: "干部任免台账", tone: "accent" as const },
                      { id: "risk", label: "债务风险监测", tone: "warning" as const },
                    ].map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => openOrActivateTab(m.id, m.label)}
                        className="flex cursor-pointer flex-col items-center gap-1.5 rounded-[9px] border border-separator bg-canvas px-2 py-2.5 text-center transition-colors hover:border-accent/50 hover:bg-surface"
                      >
                        <span
                          className={cn(
                            "flex size-8 items-center justify-center rounded-[8px]",
                            m.tone === "danger"
                              ? "bg-danger-soft text-danger-fg"
                              : m.tone === "success"
                                ? "bg-success-soft text-success-fg"
                                : m.tone === "warning"
                                  ? "bg-warning-soft text-warning-fg"
                                  : "bg-accent-soft text-accent"
                          )}
                        >
                          <Folder className="size-4" />
                        </span>
                        <span className="line-clamp-1 text-[11.5px] font-medium text-fg">{m.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 2: Project / Asset Status + 6 Work Order Tiles */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="w-paper grid grid-cols-1 gap-4 rounded-[12px] p-4 sm:grid-cols-12 lg:col-span-6">
                  <div className="flex flex-col justify-between gap-3 sm:col-span-5">
                    <div className="text-[14px] font-semibold text-fg">今日监管项目状态</div>
                    <div className="flex flex-col gap-3">
                      {[
                        { label: "纳管项目总数", val: 616, pct: 100, tone: "accent" as const },
                        { label: "正常推进", val: 512, pct: 83, tone: "success" as const },
                        { label: "滞后预警", val: 88, pct: 14, tone: "danger" as const },
                      ].map((row) => (
                        <div key={row.label} className="flex flex-col gap-1">
                          <div className="flex items-center justify-between text-[12px]">
                            <span className="text-fg-secondary">{row.label}</span>
                            <span className="w-num font-mono font-semibold text-fg">{row.val}</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-fill">
                            <div
                              className={cn(
                                "h-full rounded-full",
                                row.tone === "success"
                                  ? "bg-success"
                                  : row.tone === "danger"
                                    ? "bg-danger"
                                    : "bg-accent"
                              )}
                              style={{ width: `${row.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="sm:col-span-7">
                    <DonutChartCard
                      title="项目合规率"
                      centerValue="83%"
                      centerLabel="合规"
                      slices={[
                        { name: "正常", value: 512, tone: "accent" },
                        { name: "整改", value: 88, tone: "danger" },
                        { name: "结项", value: 16, tone: "success" },
                      ]}
                      className="shadow-none"
                    />
                  </div>
                </div>

                {/* 6 Work Order Tiles */}
                <div className="w-paper flex flex-col gap-3 rounded-[12px] p-4 lg:col-span-6">
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-semibold text-fg">督查与巡检工单</span>
                    <span className="text-[11.5px] text-fg-muted">实时联动下属单位</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {[
                      { label: "总工单", val: 64 },
                      { label: "日常点检", val: 27 },
                      { label: "专项巡检", val: 14 },
                      { label: "合规复核", val: 11 },
                      { label: "隐患整改", val: 8 },
                      { label: "抽检销号", val: 4 },
                    ].map((tile) => (
                      <button
                        key={tile.label}
                        type="button"
                        onClick={() => openOrActivateTab("safety", "安全巡检工单")}
                        className="flex cursor-pointer items-center gap-3 rounded-[10px] border border-separator bg-canvas p-3 text-left transition-colors hover:border-accent/50"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-accent-soft text-accent">
                          <ShieldCheck className="size-4" />
                        </span>
                        <div>
                          <div className="w-num text-[17px] font-semibold text-fg">{tile.val}</div>
                          <div className="text-[11.5px] text-fg-muted">{tile.label}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 3: Monthly Doc Donut + Daily Upload Bar Chart */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <DonutChartCard
                    title="本月电子公文与档案操作"
                    centerValue="45%"
                    centerLabel="归档占比"
                    slices={[
                      { name: "归档上报", value: 45, tone: "accent" },
                      { name: "调阅核查", value: 24, tone: "success" },
                      { name: "签发流转", value: 18, tone: "warning" },
                      { name: "作废移交", value: 13, tone: "neutral" },
                    ]}
                  />
                </div>
                <div className="lg:col-span-7">
                  <BarChartCard
                    title="每日档案与台账归集量"
                    metric="5,893 份"
                    trend={{ value: "+14.2%", direction: "up" }}
                    data={DAILY_DOCS_BAR}
                    indexKey="date"
                    series={[{ key: "count", label: "归集份数", colorIndex: 1 }]}
                    height={190}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-4">
              <div className="w-paper flex flex-wrap items-center justify-between gap-3 rounded-[12px] p-4">
                <div>
                  <h2 className="text-[16px] font-semibold text-fg">
                    {tabs.find((t) => t.id === activeTab)?.label ?? "业务台账"}
                  </h2>
                  <p className="mt-0.5 text-[12px] text-fg-secondary">
                    多标签页独立工作区 · 支持随时在顶栏切换或关闭当前业务模块
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="secondary" size="sm" onPress={() => toast.info("已导出当前监管台账 Excel")}>
                    导出台账
                  </Button>
                  <Button variant="primary" size="sm" onPress={() => toast.success("已发起新增备案流程")}>
                    <Plus className="size-3.5" />
                    <span>新增登记</span>
                  </Button>
                </div>
              </div>

              <div className="w-paper rounded-[12px] p-4">
                <DataTable
                  rows={ASSET_ROWS}
                  getRowId={(r) => r.code}
                  columns={[
                    { key: "code", header: "资产编码", render: (r) => <span className="font-mono text-[12px] text-fg">{r.code}</span> },
                    { key: "name", header: "资产 / 项目名称", render: (r) => <span className="font-medium text-fg">{r.name}</span> },
                    { key: "unit", header: "所属监管企业", render: (r) => <span className="text-fg-secondary">{r.unit}</span> },
                    { key: "value", header: "账面估值", render: (r) => <span className="w-num font-mono font-medium text-fg">{r.value}</span> },
                    {
                      key: "state",
                      header: "监管状态",
                      render: (r) => (
                        <Chip tone={r.state === "合规在运" ? "success" : r.state === "年度盘点中" ? "accent" : "warning"} size="xs">
                          {r.state}
                        </Chip>
                      ),
                    },
                  ]}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
