import { useState, type ReactNode } from "react";
import {
  ArrowDownToLine,
  Bell,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Display,
  Ellipsis,
  Envelope,
  FilePlus,
  Gear,
  Globe,
  House,
  Layers,
  Lock,
  Magnifier,
  Moon,
  Person,
  PersonPlus,
  Picture,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  Tag,
  Terminal,
  Ticket,
  TrashBin,
  Tray,
  Video,
} from "@gravity-ui/icons";
import {
  Accordion,
  ActionMenu,
  ActionSheet,
  ActivityRings,
  AgentAvatar,
  AgentProgress,
  Alert,
  AlertDialog,
  AnnouncementBar,
  ApprovalCard,
  AreaChartCard,
  ArtifactCard,
  AutoScrollContainer,
  Avatar,
  AvatarGroup,
  BadgeAnchor,
  BarChartCard,
  BarList,
  BottomTabBar,
  Breadcrumbs,
  Button,
  ButtonGroup,
  Card,
  CategoryBar,
  ChartCard,
  Checkbox,
  Chip,
  CodeBlock,
  ComboBox,
  ComboChartCard,
  CommandMenu,
  ComposerPanel,
  ContextMenu,
  DataTable,
  DatePicker,
  DateRangePicker,
  Descriptions,
  Dialog,
  DiffViewer,
  DonutChartCard,
  Drawer,
  EmptyState,
  FileDropzone,
  GenerativeUIContainer,
  ImageZoom,
  Input,
  KanbanBoard,
  KpiCard,
  Label,
  LineChartCard,
  ListFilterBar,
  Marquee,
  MessageActions,
  MultiSelect,
  NumberField,
  NumberTicker,
  OtpInput,
  PackageManagerCode,
  Pagination,
  PasswordInput,
  PresetDateRangePicker,
  ProgressBar,
  ProgressCircle,
  QRCodeCard,
  QuestionnaireCard,
  RadioGroup,
  ReasoningPanel,
  ScheduleCard,
  SearchField,
  Segment,
  Select,
  Skeleton,
  Slider,
  SourcesBar,
  Spinner,
  Stepper,
  StreamingMarkdown,
  Switch,
  TagList,
  Textarea,
  Timeline,
  TokenQuotaMeter,
  ToolCallCard,
  Tracker,
  TreeView,
  TrendChip,
  VoiceInputBar,
  WelcomePrompts,
  cn,
  toast,
  type EffortLevel,
  type PermissionMode,
  type UploadFileItem,
} from "@washi/web";
import {
  ActivityRail,
  ShortcutBadge,
  SplitPane,
  StatusBar,
  WindowTitlebar,
  WorkbenchTabs,
} from "@washi/pc";
import {
  MobileListGroup,
  MobileShell,
  PullToRefresh,
  ResultView,
  SwipeCell,
} from "@washi/app";
import {
  CapsuleNavbar,
  CascaderPicker,
  GridMenu,
  MiniTabBar,
  NoticeBar,
  PickupCodeCard,
  SkuActionBar,
} from "@washi/mini-app";
import { Area, AreaChart, ResponsiveContainer, XAxis } from "recharts";
import {
  INITIAL_APPROVAL,
  INITIAL_SOURCES,
  INITIAL_STEPS,
  INITIAL_TOOLS,
  MODELS,
} from "../data/demo";

export type ComponentCategory = "basic" | "form" | "feedback" | "data" | "ai" | "platform";

export interface PropRow {
  name: string;
  type: string;
  defaultVal: string;
  desc: string;
}

export interface DocSection {
  id: string;
  title: string;
  description?: string;
  render: () => ReactNode;
  code: string;
}

export interface ComponentDocItem {
  id: string;
  name: string;
  category: ComponentCategory;
  summary: string;
  importLine: string;
  miniPreview: () => ReactNode;
  sections: DocSection[];
  props: PropRow[];
}

export const CATEGORY_ORDER: ComponentCategory[] = ["basic", "form", "feedback", "data", "ai", "platform"];

export const CATEGORY_LABELS: Record<ComponentCategory, string> = {
  basic: "基础组件",
  form: "表单控件",
  feedback: "反馈与浮层",
  data: "数据与工作流",
  ai: "AI 组件",
  platform: "多端模组",
};

/* ---------- Stateful Demo Blocks ---------- */

function SegmentBasicDemo() {
  const [period, setPeriod] = useState<"week" | "month" | "year">("month");
  return (
    <Segment
      ariaLabel="统计周期"
      value={period}
      onChange={setPeriod}
      options={[
        { value: "week", label: "按周" },
        { value: "month", label: "按月" },
        { value: "year", label: "按年" },
      ]}
    />
  );
}

function SegmentBadgeDemo() {
  const [tab, setTab] = useState<"all" | "pending" | "done">("pending");
  return (
    <Segment
      size="sm"
      ariaLabel="订单筛选"
      value={tab}
      onChange={setTab}
      options={[
        { value: "all", label: "全部", badge: 128 },
        { value: "pending", label: "待发货", badge: 14 },
        { value: "done", label: "已完成" },
      ]}
    />
  );
}

function SelectBasicDemo() {
  const [currency, setCurrency] = useState("CNY");
  return (
    <div className="w-full max-w-[280px]">
      <Select
        label="结算币种"
        value={currency}
        onChange={setCurrency}
        options={[
          { value: "CNY", label: "人民币 (CNY)", description: "默认国内结算" },
          { value: "USD", label: "美元 (USD)", description: "海外独立站使用" },
          { value: "JPY", label: "日元 (JPY)", description: "日本区门店结算" },
        ]}
      />
    </div>
  );
}

function SliderDemo() {
  return (
    <div className="w-full max-w-[300px]">
      <Slider defaultValue={64} minValue={0} maxValue={100} className="w-full">
        <div className="mb-1.5 flex items-center justify-between text-[13px]">
          <Label className="font-medium text-fg">并发上限</Label>
          <Slider.Output className="w-num text-fg-secondary" />
        </div>
        <Slider.Track>
          <Slider.Fill />
          <Slider.Thumb />
        </Slider.Track>
      </Slider>
    </div>
  );
}

function SwitchDemo() {
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  return (
    <div className="flex flex-col gap-3.5">
      <Switch checked={a} onChange={setA} label="发货邮件提醒" description="包裹揽收后自动发送运单号给客户" />
      <Switch checked={b} onChange={setB} label="允许货到付款" description="仅对同城当日达订单开放" />
    </div>
  );
}

function CheckboxDemo() {
  const [a, setA] = useState(true);
  const [b, setB] = useState(true);
  const [c, setC] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <Checkbox checked={a} onChange={setA} label="新订单邮件提醒" />
      <Checkbox checked={b} onChange={setB} label="库存低于 20 件时预警" />
      <Checkbox checked={c} onChange={setC} label="仅工作日发送汇总" />
    </div>
  );
}

function DialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="primary" size="sm" onPress={() => setOpen(true)}>
        新建发货单
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="新建发货单"
        description="填写快递单号后将通知客户查收。"
        footer={
          <>
            <Button variant="ghost" size="sm" onPress={() => setOpen(false)}>
              取消
            </Button>
            <Button variant="primary" size="sm" onPress={() => setOpen(false)}>
              确认发货
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-3">
          <Input variant="secondary" label="快递公司" defaultValue="顺丰速运" />
          <Input variant="secondary" label="运单号" placeholder="SF142890123456" />
        </div>
      </Dialog>
    </>
  );
}

function DrawerDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" size="sm" onPress={() => setOpen(true)}>
        查看订单详情
      </Button>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="订单 #10482"
        description="陈思远 · 12/26 21:42 下单"
        footer={
          <Button variant="primary" size="sm" onPress={() => setOpen(false)}>
            保存备注
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          <Input variant="secondary" label="收件人" defaultValue="陈思远" />
          <Input variant="secondary" label="联系电话" defaultValue="138 0013 8000" />
          <Textarea variant="secondary" label="发货备注" defaultValue="工作日白天配送，放前台即可。" />
        </div>
      </Drawer>
    </>
  );
}

function ComposerDemo({ initialStreaming = false }: { initialStreaming?: boolean }) {
  const [text, setText] = useState("");
  const [model, setModel] = useState(MODELS[0].id);
  const [effort, setEffort] = useState<EffortLevel>("balanced");
  const [perm, setPerm] = useState<PermissionMode>("ask");
  const [streaming, setStreaming] = useState(initialStreaming);

  return (
    <div className="w-full">
      <ComposerPanel
        value={text}
        onChange={setText}
        onSubmit={() => setText("")}
        onStop={() => setStreaming(false)}
        status={streaming ? "streaming" : "ready"}
        branch="fix/safari-checkout"
        workspace="shop-web"
        contextPercent={42}
        models={MODELS}
        selectedModel={model}
        onModelChange={setModel}
        effort={effort}
        onEffortChange={setEffort}
        permission={perm}
        onPermissionChange={setPerm}
        mentions={[
          { id: "m1", label: "checkout.tsx", meta: "src/pages/checkout.tsx" },
          { id: "m2", label: "Button.tsx", meta: "packages/web/src/components/Button.tsx" },
        ]}
        commands={[
          { id: "c1", command: "review", description: "审查当前差异并检查回归" },
          { id: "c2", command: "test", description: "生成组件测试用例" },
        ]}
      />
    </div>
  );
}

function DatePickerShowcaseDemo() {
  const [date, setDate] = useState("2026-12-27");
  const [range, setRange] = useState({ start: "2026-12-01", end: "2026-12-27" });
  return (
    <div className="grid w-full max-w-[540px] grid-cols-1 gap-4 sm:grid-cols-2">
      <DatePicker label="发布日期" value={date} onChange={setDate} />
      <DateRangePicker label="账单周期" value={range} onChange={setRange} />
    </div>
  );
}

function OtpShowcaseDemo() {
  const [code, setCode] = useState("482910");
  return (
    <OtpInput
      label="双因素动态口令"
      description="请输入验证器中的 6 位数字"
      value={code}
      onChange={setCode}
      onComplete={(v) => toast.success(`验证码已校验: ${v}`)}
    />
  );
}

function DropzoneDemo() {
  const [files, setFiles] = useState<UploadFileItem[]>([
    { id: "f1", name: "architecture-spec-v2.pdf", size: "2.4 MB", progress: 100, status: "done" },
    { id: "f2", name: "cluster-metrics-2026.csv", size: "8.1 MB", progress: 64, status: "uploading" },
  ]);
  return (
    <div className="w-full max-w-[480px]">
      <FileDropzone
        files={files}
        onFilesAdd={(list) => {
          const added = Array.from(list).map((f, i) => ({
            id: `u-${Date.now()}-${i}`,
            name: f.name,
            size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
            progress: 100,
            status: "done" as const,
          }));
          setFiles((prev) => [...prev, ...added]);
        }}
        onRemove={(id) => setFiles((prev) => prev.filter((x) => x.id !== id))}
      />
    </div>
  );
}

function AlertDialogStepperDemo() {
  const [step, setStep] = useState(1);
  const [open, setOpen] = useState(false);
  return (
    <div className="flex w-full max-w-[580px] flex-col gap-4">
      <Stepper
        activeIndex={step}
        onStepClick={setStep}
        steps={[
          { id: "s1", title: "配置组织", description: "填写空间标识" },
          { id: "s2", title: "绑定凭证", description: "校验 API Key" },
          { id: "s3", title: "确认上线", description: "开启流量路由" },
        ]}
      />
      <div>
        <Button variant="danger-soft" size="sm" onPress={() => setOpen(true)}>
          撤销生产密钥 (AlertDialog)
        </Button>
      </div>
      <AlertDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={() => toast.success("生产密钥已安全吊销")}
        title="确认吊销生产密钥？"
        description="吊销后所有使用该密钥的网关节点将在 5 秒内停止响应，请确认已完成轮换。"
        confirmLabel="确认吊销"
      />
    </div>
  );
}

function MobilePrimitivesDemo() {
  const [tab, setTab] = useState("home");
  const [sheetOpen, setSheetOpen] = useState(false);
  return (
    <div className="flex w-full max-w-[360px] flex-col gap-3">
      <Button variant="secondary" size="sm" onPress={() => setSheetOpen(true)}>
        打开移动端 ActionSheet
      </Button>
      <BottomTabBar
        activeId={tab}
        onChange={setTab}
        items={[
          { id: "home", label: "首页", icon: <House /> },
          { id: "bag", label: "购物袋", icon: <ShoppingBag />, badge: 2 },
          { id: "me", label: "我的", icon: <Person /> },
        ]}
      />
      <ActionSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="选择订单操作"
        items={[
          { id: "share", label: "分享取餐码", description: "发送给微信好友代取", onPress: () => toast.info("已复制分享链接") },
          { id: "cancel", label: "取消并退款", tone: "danger", onPress: () => toast.success("已发起原路退款") },
        ]}
      />
    </div>
  );
}

function TreeChartDemo() {
  const [sel, setSel] = useState("tokens");
  const [checked, setChecked] = useState<string[]>(["tokens"]);
  const [period, setPeriod] = useState<"7d" | "30d">("7d");
  const data = [
    { d: "Mon", v: 18 }, { d: "Tue", v: 26 }, { d: "Wed", v: 22 },
    { d: "Thu", v: 34 }, { d: "Fri", v: 29 },
  ];
  return (
    <div className="grid w-full max-w-[660px] grid-cols-1 gap-4 md:grid-cols-12">
      <div className="w-paper rounded-[12px] p-2 md:col-span-5">
        <TreeView
          checkable
          checkedIds={checked}
          onCheckedChange={(ids) => setChecked(ids)}
          selectedId={sel}
          onSelect={(id) => setSel(id)}
          defaultExpandedIds={["packages", "tokens-dir"]}
          nodes={[
            {
              id: "packages",
              label: "权限菜单",
              locked: true,
              children: [
                {
                  id: "tokens-dir",
                  label: "数据治理",
                  children: [
                    { id: "tokens", label: "数据标准管理" },
                    { id: "build", label: "质量稽核任务" },
                  ],
                },
                { id: "web", label: "资产目录", badge: 42 },
              ],
            },
          ]}
        />
      </div>
      <div className="md:col-span-7">
        <ChartCard
          title="周 API 请求量"
          metric="24,410"
          trend={{ value: "8.2%", direction: "up" }}
          periodValue={period}
          onPeriodChange={setPeriod}
          periods={[
            { value: "7d", label: "7天" },
            { value: "30d", label: "30天" },
          ]}
        >
          <div className="h-28 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <XAxis dataKey="d" tick={{ fontSize: 10, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
                <Area type="monotone" dataKey="v" stroke="var(--w-chart-2)" fill="var(--w-accent-soft)" strokeWidth={1.75} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}

function QuestionnaireGenUiDemo() {
  const [status, setStatus] = useState<"ready" | "loading" | "error">("ready");
  return (
    <div className="flex w-full max-w-[580px] flex-col gap-4">
      <QuestionnaireCard
        onSubmit={() => toast.success("已接收追问全部答案，Agent 继续执行")}
        questions={[
          {
            id: "q1",
            question: "目标交付端优先适配哪些平台？",
            multi: true,
            allowCustom: true,
            options: [
              { id: "web", label: "Web 管理控制台", description: "桌面浏览器 1440px 主视角" },
              { id: "mini", label: "Mini App", description: "390px 竖屏与胶囊导航适配" },
            ],
          },
          {
            id: "q2",
            question: "数据表格是否需要批量勾选操作？",
            options: [
              { id: "yes", label: "是，启用 Bulk 操作栏" },
              { id: "no", label: "否，保持单行详情入口" },
            ],
          },
        ]}
      />
      <div className="flex items-center gap-2">
        <Segment
          size="xs"
          value={status}
          onChange={setStatus}
          options={[
            { value: "ready", label: "已渲染" },
            { value: "loading", label: "加载骨架" },
            { value: "error", label: "降级卡" },
          ]}
        />
      </div>
      <GenerativeUIContainer
        schemaType="cluster-kpi"
        title="生成式集群指标卡"
        status={status}
        data={{ cluster: "ap-east-1", p95Ms: 18 }}
        onRetry={() => setStatus("ready")}
        renderReady={() => (
          <KpiCard compact label="推理集群 P95 延迟" value="18 ms" trend={{ value: "-6ms", direction: "down", positive: true }} />
        )}
      />
    </div>
  );
}

function VoiceQuotaDemo() {
  const [rec, setRec] = useState(true);
  return (
    <div className="flex w-full max-w-[520px] flex-col gap-4">
      <div>
        <TokenQuotaMeter
          usedTokens={54200}
          limitTokens={128000}
          onCompact={() => toast.success("已压缩早期历史上下文，释放 18.4k tokens")}
          segments={[
            { id: "sys", label: "System Prompt", tokens: 8200, tone: "accent" },
            { id: "files", label: "Workspace Files", tokens: 24000, tone: "success" },
            { id: "hist", label: "Chat History", tokens: 22000, tone: "warning" },
          ]}
        />
      </div>
      <VoiceInputBar
        recording={rec}
        durationSec={14}
        transcript="帮我把 DataTable 加上批量多选操作栏，并补充 AI 流式 Markdown 组件…"
        onToggleRecord={() => setRec((r) => !r)}
        onCancel={() => setRec(false)}
        onSubmit={() => toast.success("语音指令已发送")}
      />
    </div>
  );
}

function MultiSelectPasswordDemo() {
  const [tags, setTags] = useState(["web", "pc"]);
  const [pwd, setPwd] = useState("Washi@2026!");
  return (
    <div className="grid w-full max-w-[600px] grid-cols-1 gap-5 md:grid-cols-2">
      <MultiSelect
        label="目标交付端"
        value={tags}
        onChange={setTags}
        options={[
          { value: "web", label: "Web 控制台", hint: "@washi/web" },
          { value: "pc", label: "PC 桌面端", hint: "@washi/pc (Tauri)" },
          { value: "app", label: "移动 App", hint: "@washi/app" },
          { value: "mini-app", label: "Mini App", hint: "@washi/mini-app" },
        ]}
      />
      <PasswordInput label="API 访问密钥" value={pwd} onChange={setPwd} />
    </div>
  );
}

function PcWorkbenchDemo() {
  const [rail, setRail] = useState("files");
  const [tabs, setTabs] = useState([
    { id: "t1", title: "tokens.ts", icon: <Terminal />, dirty: true },
    { id: "t2", title: "AppShell.tsx", icon: <Layers /> },
  ]);
  const [activeTab, setActiveTab] = useState("t1");
  return (
    <div className="w-paper flex w-full max-w-[640px] flex-col overflow-hidden rounded-[12px]">
      <WindowTitlebar
        title="Washi Studio"
        subtitle="v2.0"
        onSearchClick={() => toast.info("已触发桌面命令面板 (⌘K)")}
      />
      <div className="flex h-52">
        <ActivityRail
          activeId={rail}
          onChange={setRail}
          items={[
            { id: "files", label: "文件树", icon: <Layers /> },
            { id: "term", label: "终端", icon: <Terminal />, badge: 2 },
            { id: "sec", label: "策略", icon: <ShieldCheck /> },
          ]}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <WorkbenchTabs
            tabs={tabs}
            activeId={activeTab}
            onSelect={setActiveTab}
            onClose={(id) => setTabs((prev) => prev.filter((t) => t.id !== id))}
            onNewTab={() => toast.info("新建工作区标签")}
          />
          <SplitPane
            className="flex-1"
            defaultLeftPercent={36}
            left={<div className="text-[12px] text-fg-secondary">目录树 · 左侧栏 ({rail})</div>}
            right={<div className="font-mono text-[12px] text-fg">当前编辑器：{activeTab}</div>}
          />
        </div>
      </div>
      <StatusBar
        statusTone="success"
        statusLabel="Tauri IPC 已连接"
        rightItems={["UTF-8", <ShortcutBadge key="kb" keys={["⌘", "S"]} />]}
      />
    </div>
  );
}

function AppMobileDemo() {
  const [tab, setTab] = useState("home");
  const [refreshing, setRefreshing] = useState(false);
  return (
    <MobileShell
      title="审批中心"
      subtitle="Washi Mobile"
      onBack={() => toast.info("返回上一级")}
      bottomSlot={
        <BottomTabBar
          activeId={tab}
          onChange={setTab}
          items={[
            { id: "home", label: "待办", icon: <House />, badge: 3 },
            { id: "bag", label: "资产", icon: <ShoppingBag /> },
            { id: "me", label: "我的", icon: <Person /> },
          ]}
        />
      }
    >
      <PullToRefresh
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          window.setTimeout(() => setRefreshing(false), 600);
        }}
      >
        <div className="flex flex-col gap-3">
          <SwipeCell
            title="生产网关灰度扩容 · 402"
            subtitle="点击展开左滑快捷审批按钮"
            actions={[
              { id: "ok", label: "通过", tone: "accent", onPress: () => toast.success("已批准") },
              { id: "del", label: "驳回", tone: "danger", onPress: () => toast.warning("已驳回") },
            ]}
          />
          <MobileListGroup
            title="系统设置"
            items={[
              { id: "sec", label: "生物识别锁", value: "已启用", icon: <Lock />, onPress: () => {} },
              { id: "msg", label: "推送通道", value: "APNs", icon: <Bell />, onPress: () => {} },
            ]}
          />
          <ResultView
            tone="success"
            title="变更发布已核验"
            description="所有节点健康检查通过"
            primaryActionLabel="完成归档"
            onPrimaryAction={() => toast.success("已归档")}
          />
        </div>
      </PullToRefresh>
    </MobileShell>
  );
}

function MiniAppDemo() {
  const [tab, setTab] = useState("shop");
  return (
    <div className="w-paper mx-auto flex w-full max-w-[390px] flex-col overflow-hidden rounded-[22px] bg-canvas">
      <CapsuleNavbar
        title="鲜序优选"
        subtitle="Mini App · 180m"
        onMenuPress={() => toast.info("点击 Mini App 胶囊菜单")}
      />
      <div className="flex flex-col gap-3 p-3">
        <NoticeBar text="早高峰门店自提立减 ¥5，支持扫码核销" actionLabel="去领券" onAction={() => toast.success("已领券")} />
        <GridMenu
          columns={4}
          items={[
            { id: "g1", label: "门店点单", icon: <ShoppingBag />, badge: "热" },
            { id: "g2", label: "积分兑换", icon: <Star /> },
            { id: "g3", label: "优惠券", icon: <Ticket />, badge: 2 },
            { id: "g4", label: "会员码", icon: <Tag /> },
          ]}
        />
        <PickupCodeCard
          code="A042"
          storeName="上海静安嘉里店 · 自提"
          statusLabel="制作中"
          etaText="预计 3 分钟后取餐"
          onShowQr={() => toast.info("打开取餐核销码")}
        />
        <CascaderPicker
          title="配送区域选择"
          options={[
            {
              value: "sh",
              label: "上海市",
              children: [
                { value: "ja", label: "静安区" },
                { value: "pd", label: "浦东新区" },
              ],
            },
          ]}
        />
        <SkuActionBar
          cartCount={2}
          priceLabel="¥38.00"
          onSecondaryPress={() => toast.info("已加入购物袋")}
          onPrimaryPress={() => toast.success("下单成功")}
        />
      </div>
      <div className="border-t border-separator bg-surface p-2">
        <MiniTabBar
          activeId={tab}
          onChange={setTab}
          items={[
            { id: "shop", label: "点单", icon: <ShoppingBag /> },
            { id: "order", label: "取餐", icon: <Ticket />, badge: 1 },
            { id: "me", label: "我的", icon: <Person /> },
          ]}
        />
      </div>
    </div>
  );
}

function RadioDemo() {
  const [plan, setPlan] = useState("pro");
  return (
    <div className="w-full max-w-[380px]">
      <RadioGroup
        label="订阅方案"
        layout="card"
        value={plan}
        onChange={setPlan}
        options={[
          { value: "free", label: "基础版 · 免费", description: "适合个人独立项目与日常验证" },
          { value: "pro", label: "团队版 · ¥199 / 月", description: "包含成员协作、API 密钥与优先支持" },
        ]}
      />
    </div>
  );
}

function SearchFieldDemo() {
  const [q, setQ] = useState("");
  return (
    <div className="w-full max-w-[340px]">
      <SearchField
        label="商品检索"
        value={q}
        onChange={setQ}
        placeholder="输入 SKU 或商品名…"
        shortcut="⌘K"
      />
    </div>
  );
}

function NumberFieldDemo() {
  const [qty, setQty] = useState(12);
  return (
    <div className="w-full max-w-[240px]">
      <NumberField
        label="单次批处理上限"
        value={qty}
        onChange={setQty}
        minValue={1}
        maxValue={100}
        description="建议设置在 5–50 之间"
      />
    </div>
  );
}

function PaginationDemo() {
  const [page, setPage] = useState(2);
  const [pageSize, setPageSize] = useState(20);
  const totalItems = 286;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  return (
    <Pagination
      page={Math.min(page, totalPages)}
      totalPages={totalPages}
      totalItems={totalItems}
      pageSize={pageSize}
      onPageSizeChange={(next) => {
        setPageSize(next);
        setPage(1);
      }}
      showQuickJumper
      onChange={setPage}
      className="w-full max-w-[680px]"
    />
  );
}

function ListFilterBarDemo() {
  const [keyword, setKeyword] = useState("");
  const [owner, setOwner] = useState("");
  const [selectedCount, setSelectedCount] = useState(3);
  return (
    <div className="w-full max-w-[740px]">
      <ListFilterBar
        onSearch={() => toast("已按条件刷新列表")}
        onReset={() => {
          setKeyword("");
          setOwner("");
        }}
        advancedCount={owner ? 1 : 0}
        actions={
          <Button size="sm" variant="primary" onClick={() => toast("打开新建任务弹窗")}>
            新建任务
          </Button>
        }
        advancedFilters={
          <>
            <Input
              aria-label="责任人"
              placeholder="责任人姓名"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              className="w-44"
            />
            <Select
              aria-label="调度引擎"
              placeholder="调度引擎"
              options={[
                { value: "seatunnel", label: "SeaTunnel" },
                { value: "spark", label: "Spark SQL" },
              ]}
              className="w-40"
            />
          </>
        }
        selectionBar={
          selectedCount > 0 ? (
            <>
              <span className="w-num">已选择 {selectedCount} 项任务</span>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="secondary" onClick={() => setSelectedCount(0)}>
                  取消选择
                </Button>
              </div>
            </>
          ) : undefined
        }
      >
        <SearchField
          aria-label="任务名称"
          placeholder="搜索任务名称或编号"
          value={keyword}
          onChange={setKeyword}
          className="w-56"
        />
        <Select
          aria-label="运行状态"
          placeholder="运行状态"
          options={[
            { value: "running", label: "运行中" },
            { value: "stopped", label: "已暂停" },
            { value: "failed", label: "异常" },
          ]}
          className="w-36"
        />
      </ListFilterBar>
    </div>
  );
}

function TagListDemo() {
  const [selected, setSelected] = useState<string[]>(["web", "tauri"]);
  return (
    <TagList
      label="目标平台"
      selectedIds={selected}
      onSelectionChange={setSelected}
      items={[
        { id: "web", label: "Web 应用" },
        { id: "tauri", label: "Tauri 桌面" },
        { id: "rn", label: "React Native" },
        { id: "agent", label: "AI 工作台" },
      ]}
    />
  );
}

function ApprovalDemo() {
  const [req, setReq] = useState(INITIAL_APPROVAL);
  return (
    <div className="flex w-full max-w-[600px] flex-col gap-2.5">
      <ApprovalCard
        request={req}
        onDecide={(optionId, note) => {
          const opt = req.options.find((o) => o.id === optionId);
          setReq({
            ...req,
            resolved: { optionId, optionLabel: opt?.label ?? optionId, note, decidedAt: "刚刚" },
          });
        }}
        onSkip={() =>
          setReq({
            ...req,
            resolved: { optionId: "skip", optionLabel: "已跳过", skipped: true, decidedAt: "刚刚" },
          })
        }
      />
      {req.resolved && (
        <div className="flex justify-end">
          <Button variant="secondary" size="xs" onPress={() => setReq(INITIAL_APPROVAL)}>
            重置状态
          </Button>
        </div>
      )}
    </div>
  );
}

/* ---------- Full Catalog ---------- */

export const COMPONENT_DOCS: ComponentDocItem[] = [
  {
    id: "button",
    name: "Button",
    category: "basic",
    summary: "基于 @heroui/react 与 React Aria 的按钮组件，内置光学图标微调、按压缩放与按钮组支持。",
    importLine: `import { Button, ButtonGroup } from "@washi/web";`,
    miniPreview: () => (
      <Button variant="primary" size="sm">
        <Globe className="size-4" />
        <span>探索</span>
      </Button>
    ),
    sections: [
      {
        id: "variants",
        title: "变体",
        description: "同一屏内建议只保留一个 primary 实心按钮作为主操作。",
        render: () => (
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Button variant="primary" size="md">保存</Button>
            <Button variant="ink" size="md">开始使用</Button>
            <Button variant="secondary" size="md">取消</Button>
            <Button variant="soft" size="md">次强调</Button>
            <Button variant="outline" size="md">描边</Button>
            <Button variant="ghost" size="md">了解更多</Button>
            <Button variant="danger-soft" size="md">删除</Button>
            <Button variant="danger" size="md">永久删除</Button>
          </div>
        ),
        code: `<Button variant="primary">保存</Button>
<Button variant="ink">开始使用</Button>
<Button variant="secondary">取消</Button>
<Button variant="soft">次强调</Button>
<Button variant="outline">描边</Button>
<Button variant="ghost">了解更多</Button>
<Button variant="danger-soft">删除</Button>
<Button variant="danger">永久删除</Button>`,
      },
      {
        id: "group",
        title: "按钮组 ButtonGroup",
        description: "将强相关的同级操作合并为连续胶囊，自动处理连接处圆角与分割线。",
        render: () => (
          <ButtonGroup>
            <Button variant="secondary" size="sm">
              <Picture className="size-3.5" />
              <span>图片</span>
            </Button>
            <Button variant="secondary" size="sm">
              <ButtonGroup.Separator />
              <Video className="size-3.5" />
              <span>视频</span>
            </Button>
            <Button variant="secondary" size="sm" iconOnly aria-label="更多">
              <ButtonGroup.Separator />
              <Ellipsis className="size-3.5" />
            </Button>
          </ButtonGroup>
        ),
        code: `<ButtonGroup>
  <Button variant="secondary" size="sm"><Picture />图片</Button>
  <Button variant="secondary" size="sm"><ButtonGroup.Separator /><Video />视频</Button>
  <Button variant="secondary" size="sm" iconOnly><ButtonGroup.Separator /><Ellipsis /></Button>
</ButtonGroup>`,
      },
      {
        id: "sizes",
        title: "尺寸",
        description: "四档紧凑高度（26 / 32 / 36 / 40px）随全局紧凑密度自动缩放。",
        render: () => (
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="secondary" size="xs">超小</Button>
            <Button variant="secondary" size="sm">小号</Button>
            <Button variant="secondary" size="md">默认</Button>
            <Button variant="secondary" size="lg">大号</Button>
          </div>
        ),
        code: `<Button size="xs">超小</Button>
<Button size="sm">小号</Button>
<Button size="md">默认</Button>
<Button size="lg">大号</Button>`,
      },
      {
        id: "icons-disabled",
        title: "图标与禁用态",
        render: () => (
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="primary" size="sm">
              <Plus className="size-4" />
              <span>新建订单</span>
            </Button>
            <Button variant="secondary" size="sm">
              <ArrowDownToLine className="size-3.5" />
              <span>导出账单</span>
            </Button>
            <Button variant="danger-soft" size="sm" iconOnly aria-label="删除">
              <TrashBin className="size-3.5" />
            </Button>
            <Button variant="primary" size="sm" isDisabled>
              提交中
            </Button>
          </div>
        ),
        code: `<Button variant="primary" size="sm">
  <Plus />
  <span>新建订单</span>
</Button>
<Button variant="danger-soft" size="sm" iconOnly aria-label="删除">
  <TrashBin />
</Button>
<Button variant="primary" size="sm" isDisabled>提交中</Button>`,
      },
    ],
    props: [
      { name: "variant", type: `"primary" | "ink" | "secondary" | "soft" | "outline" | "ghost" | "danger-soft" | "danger"`, defaultVal: `"secondary"`, desc: "按钮样式变体，底层直通 HeroUI Button" },
      { name: "size", type: `"xs" | "sm" | "md" | "lg"`, defaultVal: `"sm"`, desc: "按钮高度（26 / 32 / 36 / 40px）" },
      { name: "iconOnly", type: "boolean", defaultVal: "false", desc: "纯图标正圆按钮" },
      { name: "isDisabled", type: "boolean", defaultVal: "false", desc: "禁用点击并降低透明度" },
    ],
  },
  {
    id: "card",
    name: "Card",
    category: "basic",
    summary: "纯白微环影卡片容器，提供 Header、Title、Description、Body 和 Footer 组合插槽。",
    importLine: `import { Card } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-paper w-52 rounded-[16px] p-3.5 text-left">
        <div className="text-[11px] text-fg-muted">12 月账单</div>
        <div className="w-num mt-0.5 text-[18px] font-medium tracking-[-0.02em] text-fg">¥4,280.00</div>
        <div className="mt-1 text-[11px] text-fg-secondary">1 月 1 日自动扣款</div>
      </div>
    ),
    sections: [
      {
        id: "basic",
        title: "完整结构",
        render: () => (
          <Card className="w-full max-w-[360px]">
            <Card.Header>
              <div>
                <Card.Title>12 月账单</Card.Title>
                <Card.Description>将于 2027 年 1 月 1 日自动扣款</Card.Description>
              </div>
              <Chip tone="success" size="xs">已开启自动续费</Chip>
            </Card.Header>
            <Card.Body>
              <div className="w-num text-[24px] font-medium tracking-[-0.02em] text-fg">¥4,280.00</div>
              <p className="text-[12.5px] text-fg-secondary">包含 12 个团队席位与 500GB 对象存储。</p>
            </Card.Body>
            <Card.Footer>
              <span className="text-[12px] text-fg-muted">尾号 4821 招商银行</span>
              <Button variant="secondary" size="xs">下载发票</Button>
            </Card.Footer>
          </Card>
        ),
        code: `<Card>
  <Card.Header>
    <div>
      <Card.Title>12 月账单</Card.Title>
      <Card.Description>将于 2027 年 1 月 1 日自动扣款</Card.Description>
    </div>
    <Chip tone="success" size="xs">已开启自动续费</Chip>
  </Card.Header>
  <Card.Body>
    <div className="w-num text-[24px] font-medium">¥4,280.00</div>
  </Card.Body>
  <Card.Footer>
    <span className="text-[12px] text-fg-muted">尾号 4821 招商银行</span>
    <Button variant="secondary" size="xs">下载发票</Button>
  </Card.Footer>
</Card>`,
      },
      {
        id: "elevations",
        title: "高度层级",
        render: () => (
          <div className="grid w-full grid-cols-1 gap-3.5 sm:grid-cols-3">
            <Card elevation="paper">
              <Card.Title>paper</Card.Title>
              <Card.Description>常规静止卡片的默认层级。</Card.Description>
            </Card>
            <Card elevation="raised">
              <Card.Title>raised</Card.Title>
              <Card.Description>浮起输入条或重点面板使用。</Card.Description>
            </Card>
            <Card elevation="muted">
              <Card.Title>muted</Card.Title>
              <Card.Description>用于次级分组或内嵌信息卡。</Card.Description>
            </Card>
          </div>
        ),
        code: `<Card elevation="paper">...</Card>
<Card elevation="raised">...</Card>
<Card elevation="muted">...</Card>`,
      },
    ],
    props: [
      { name: "elevation", type: `"paper" | "raised" | "muted"`, defaultVal: `"paper"`, desc: "表面高度与底色" },
      { name: "padding", type: `"none" | "sm" | "md" | "lg"`, defaultVal: `"md"`, desc: "内边距（0 / 14 / 16 / 20px）" },
    ],
  },
  {
    id: "chip",
    name: "Chip",
    category: "basic",
    summary: "用来标注状态、分类和同比涨跌的胶囊标签，使用柔和半透明语义色保持克制。",
    importLine: `import { Chip, TrendChip } from "@washi/web";`,
    miniPreview: () => (
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <Chip tone="neutral" size="sm">草稿</Chip>
        <Chip tone="success" size="sm">已发货</Chip>
        <TrendChip value="14.2%" direction="up" />
      </div>
    ),
    sections: [
      {
        id: "tones",
        title: "状态色",
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            <Chip tone="neutral">草稿</Chip>
            <Chip tone="accent">配送中</Chip>
            <Chip tone="success">已付款</Chip>
            <Chip tone="warning">库存紧张</Chip>
            <Chip tone="danger">支付失败</Chip>
          </div>
        ),
        code: `<Chip tone="neutral">草稿</Chip>
<Chip tone="accent">配送中</Chip>
<Chip tone="success">已付款</Chip>
<Chip tone="warning">库存紧张</Chip>
<Chip tone="danger">支付失败</Chip>`,
      },
      {
        id: "trend",
        title: "趋势胶囊 TrendChip",
        description: "如耗时、退款率这类「下降为好」的指标，可传 positive 覆盖颜色。",
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            <TrendChip value="14.2%" direction="up" />
            <TrendChip value="3.1%" direction="down" />
            <TrendChip value="0.3%" direction="down" positive />
            <TrendChip value="持平" direction="flat" />
          </div>
        ),
        code: `<TrendChip value="14.2%" direction="up" />
<TrendChip value="3.1%" direction="down" />
<TrendChip value="0.3%" direction="down" positive />
<TrendChip value="持平" direction="flat" />`,
      },
    ],
    props: [
      { name: "tone", type: `"neutral" | "accent" | "success" | "warning" | "danger"`, defaultVal: `"neutral"`, desc: "语义底色" },
      { name: "size", type: `"xs" | "sm"`, defaultVal: `"sm"`, desc: "高度（20 / 24px）" },
      { name: "direction", type: `"up" | "down" | "flat"`, defaultVal: `"up"`, desc: "TrendChip 箭头方向" },
      { name: "positive", type: "boolean", defaultVal: "auto", desc: "覆盖红绿语义" },
    ],
  },
  {
    id: "segment",
    name: "Segment",
    category: "basic",
    summary: "基于 HeroUI Tabs 的分段控件，4.5% 半透明油墨轨道配合平滑原生 SelectionIndicator 滑块。",
    importLine: `import { Segment } from "@washi/web";`,
    miniPreview: () => (
      <div className="inline-flex rounded-full bg-fill p-0.5 text-[12px]">
        <span className="rounded-full bg-surface px-3 py-1 font-medium text-fg shadow-thumb">按周</span>
        <span className="px-3 py-1 text-fg-secondary">按月</span>
        <span className="px-3 py-1 text-fg-secondary">按年</span>
      </div>
    ),
    sections: [
      {
        id: "basic",
        title: "基础用法",
        render: () => <SegmentBasicDemo />,
        code: `<Segment
  value={period}
  onChange={setPeriod}
  options={[
    { value: "week", label: "按周" },
    { value: "month", label: "按月" },
    { value: "year", label: "按年" },
  ]}
/>`,
      },
      {
        id: "with-badge",
        title: "带计数徽标",
        render: () => <SegmentBadgeDemo />,
        code: `<Segment
  value={tab}
  onChange={setTab}
  options={[
    { value: "all", label: "全部", badge: 128 },
    { value: "pending", label: "待发货", badge: 14 },
    { value: "done", label: "已完成" },
  ]}
/>`,
      },
    ],
    props: [
      { name: "options", type: "SegmentOption<T>[]", defaultVal: "—", desc: "选项列表（value / label / icon / badge）" },
      { name: "value / onChange", type: "T / (v: T) => void", defaultVal: "—", desc: "受控当前选中值" },
      { name: "size", type: `"xs" | "sm" | "md"`, defaultVal: `"sm"`, desc: "控件高度" },
    ],
  },
  {
    id: "avatar",
    name: "Avatar",
    category: "basic",
    summary: "基于 HeroUI Avatar，展示用户头像或姓名缩写，支持在线状态点和头像组堆叠。",
    importLine: `import { Avatar, AvatarGroup } from "@washi/web";`,
    miniPreview: () => (
      <AvatarGroup maxLabel="+5">
        <Avatar name="陈思远" size="sm" tone="accent" />
        <Avatar name="林可欣" size="sm" tone="success" />
        <Avatar name="王浩然" size="sm" tone="warning" />
      </AvatarGroup>
    ),
    sections: [
      {
        id: "sizes",
        title: "尺寸与在线状态",
        render: () => (
          <div className="flex flex-wrap items-center gap-4">
            <Avatar name="思远" size="xs" />
            <Avatar name="思远" size="sm" status="online" />
            <Avatar name="可欣" size="md" tone="success" status="busy" />
            <Avatar name="浩然" size="lg" tone="neutral" status="offline" />
          </div>
        ),
        code: `<Avatar name="思远" size="sm" status="online" />
<Avatar name="可欣" size="md" tone="success" status="busy" />
<Avatar name="浩然" size="lg" tone="neutral" status="offline" />`,
      },
      {
        id: "group",
        title: "头像组 AvatarGroup",
        render: () => (
          <AvatarGroup maxLabel="+5">
            <Avatar name="思远" size="sm" tone="accent" />
            <Avatar name="可欣" size="sm" tone="success" />
            <Avatar name="浩然" size="sm" tone="warning" />
            <Avatar name="雨桐" size="sm" tone="neutral" />
          </AvatarGroup>
        ),
        code: `<AvatarGroup maxLabel="+5">
  <Avatar name="思远" size="sm" />
  <Avatar name="可欣" size="sm" tone="success" />
  <Avatar name="浩然" size="sm" tone="warning" />
</AvatarGroup>`,
      },
    ],
    props: [
      { name: "name", type: "string", defaultVal: "—", desc: "姓名，无头像图时自动取缩写" },
      { name: "src", type: "string", defaultVal: "—", desc: "头像图片地址" },
      { name: "size", type: `"xs" | "sm" | "md" | "lg"`, defaultVal: `"md"`, desc: "直径（24 / 32 / 40 / 48px）" },
      { name: "status", type: `"online" | "busy" | "offline"`, defaultVal: "—", desc: "右下角状态圆点" },
    ],
  },
  {
    id: "breadcrumbs",
    name: "Breadcrumbs",
    category: "basic",
    summary: "展示当前所在层级路径，使用光学右箭头分隔，支持点击返回上级。",
    importLine: `import { Breadcrumbs } from "@washi/web";`,
    miniPreview: () => (
      <Breadcrumbs
        items={[
          { label: "工作区" },
          { label: "北屿商城" },
          { label: "订单设置" },
        ]}
      />
    ),
    sections: [
      {
        id: "basic",
        title: "层级路径",
        render: () => (
          <Breadcrumbs
            items={[
              { label: "首页", onPress: () => toast.info("已点击首页") },
              { label: "店铺管理", onPress: () => toast.info("已点击店铺管理") },
              { label: "模板与主题" },
            ]}
          />
        ),
        code: `<Breadcrumbs
  items={[
    { label: "首页", onPress: goHome },
    { label: "店铺管理", onPress: goStore },
    { label: "模板与主题" },
  ]}
/>`,
      },
    ],
    props: [
      { name: "items", type: "BreadcrumbItemData[]", defaultVal: "—", desc: "路径节点数组，末项自动高亮为当前页" },
    ],
  },
  {
    id: "accordion",
    name: "Accordion",
    category: "basic",
    summary: "基于 HeroUI Accordion 的平滑手风琴面板，适合 FAQ、配置分组和详情折叠。",
    importLine: `import { Accordion } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-paper w-56 rounded-[16px] px-3.5 py-2.5 text-left">
        <div className="flex items-center justify-between text-[12.5px] font-medium text-fg">
          <span>如何配置紧凑密度？</span>
          <ChevronDown className="size-3.5 text-fg-muted" />
        </div>
        <div className="mt-1 text-[11px] text-fg-secondary">在 html 设置 data-density</div>
      </div>
    ),
    sections: [
      {
        id: "basic",
        title: "分组折叠面板",
        render: () => (
          <div className="w-full max-w-[480px]">
            <Accordion
              defaultExpandedKeys={["q1"]}
              items={[
                {
                  id: "q1",
                  title: "如何在 Tauri 桌面端启用紧凑密度？",
                  subtitle: "默认 36px 控件可一键收紧至 32px",
                  content: "在根 html 元素设置 data-density=\"compact\"，所有 Button、Input 与表格会自动切换到紧凑令牌。",
                },
                {
                  id: "q2",
                  title: "暗色主题如何切换？",
                  content: "设置 document.documentElement.dataset.theme = \"dark\"，所有组件与图表变量会同步响应。",
                },
                {
                  id: "q3",
                  title: "多端项目如何复用色板和圆角？",
                  content: "运行 pnpm tokens 会同步输出 packages/tokens/dist/tokens.json 供 React Native、Flutter 与 uni-app 读取。",
                },
              ]}
            />
          </div>
        ),
        code: `<Accordion
  defaultExpandedKeys={["q1"]}
  items={[
    { id: "q1", title: "如何启用紧凑密度？", content: "..." },
    { id: "q2", title: "暗色主题如何切换？", content: "..." },
  ]}
/>`,
      },
    ],
    props: [
      { name: "items", type: "AccordionItemData[]", defaultVal: "—", desc: "折叠项列表（id / title / subtitle / content）" },
      { name: "allowsMultipleExpanded", type: "boolean", defaultVal: "false", desc: "是否允许同时展开多项" },
      { name: "variant", type: `"surface" | "default"`, defaultVal: `"surface"`, desc: "白色卡片外观或透明嵌入模式" },
    ],
  },
  {
    id: "input",
    name: "Input",
    category: "form",
    summary: "基于 HeroUI TextField 与 InputGroup，默认纯白微环影表单，卡片内可切换半透明 secondary 变体。",
    importLine: `import { Input, Textarea } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-48">
        <Input size="sm" shape="pill" placeholder="搜索订单或客户…" startContent={<Magnifier className="size-3.5" />} readOnly />
      </div>
    ),
    sections: [
      {
        id: "basic",
        title: "基础与胶囊形态",
        render: () => (
          <div className="grid w-full max-w-[540px] grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="收件邮箱"
              placeholder="name@beiyu.shop"
              startContent={<Envelope className="size-3.5" />}
              description="订单发票会发送到这个地址"
            />
            <Input
              label="站内搜索"
              shape="pill"
              placeholder="搜索订单号或手机号…"
              startContent={<Magnifier className="size-3.5" />}
            />
          </div>
        ),
        code: `<Input
  label="收件邮箱"
  placeholder="name@beiyu.shop"
  startContent={<Envelope />}
  description="订单发票会发送到这个地址"
/>
<Input
  label="站内搜索"
  shape="pill"
  placeholder="搜索订单号或手机号…"
  startContent={<Magnifier />}
/>`,
      },
      {
        id: "validation-textarea",
        title: "错误提示与多行文本",
        render: () => (
          <div className="grid w-full max-w-[540px] grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="手机号"
              defaultValue="1380013"
              error="请输入 11 位大陆手机号"
            />
            <Textarea
              label="发货备注"
              rows={2}
              placeholder="选填，例如配送时间要求"
            />
          </div>
        ),
        code: `<Input label="手机号" defaultValue="1380013" error="请输入 11 位大陆手机号" />
<Textarea label="发货备注" rows={2} placeholder="选填，例如配送时间要求" />`,
      },
    ],
    props: [
      { name: "variant", type: `"primary" | "secondary"`, defaultVal: `"primary"`, desc: "primary 为纯白微环影，secondary 为半透明油墨底（适合白卡片内）" },
      { name: "label / description / error", type: "string", defaultVal: "—", desc: "字段标题、辅助说明或错误文案" },
      { name: "size", type: `"sm" | "md" | "lg"`, defaultVal: `"md"`, desc: "输入框高度（32 / 36 / 40px）" },
      { name: "shape", type: `"rounded" | "pill"`, defaultVal: `"rounded"`, desc: "12px 字段圆角或全圆角胶囊" },
    ],
  },
  {
    id: "select",
    name: "Select",
    category: "form",
    summary: "基于 HeroUI Select 与 React Aria ListBox 的浮层选择器，支持 Portal 渲染与键盘导航。",
    importLine: `import { Select } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-field-surface flex w-48 items-center justify-between rounded-[12px] px-3 py-2 text-[12.5px] text-fg">
        <span>人民币 (CNY)</span>
        <ChevronDown className="size-3.5 text-fg-muted" />
      </div>
    ),
    sections: [
      {
        id: "basic",
        title: "基础用法",
        render: () => <SelectBasicDemo />,
        code: `<Select
  label="结算币种"
  value={currency}
  onChange={setCurrency}
  options={[
    { value: "CNY", label: "人民币 (CNY)", description: "默认国内结算" },
    { value: "USD", label: "美元 (USD)", description: "海外独立站使用" },
  ]}
/>`,
      },
    ],
    props: [
      { name: "options", type: "SelectOption<T>[]", defaultVal: "—", desc: "选项数组，支持可选 description" },
      { name: "variant", type: `"primary" | "secondary"`, defaultVal: `"primary"`, desc: "画布白底微环影或卡片内半透明填充" },
      { name: "value / onChange", type: "T / (v: T) => void", defaultVal: "—", desc: "受控选中项" },
      { name: "size", type: `"sm" | "md"`, defaultVal: `"md"`, desc: "触发按钮高度" },
    ],
  },
  {
    id: "search-field",
    name: "SearchField",
    category: "form",
    summary: "带光学搜索图标、一键清空按钮与快捷键徽标的专用检索输入框。",
    importLine: `import { SearchField } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-52">
        <SearchField size="sm" placeholder="搜索 SKU…" shortcut="⌘K" />
      </div>
    ),
    sections: [
      {
        id: "basic",
        title: "实时清除与快捷键提示",
        render: () => <SearchFieldDemo />,
        code: `<SearchField
  label="商品检索"
  value={query}
  onChange={setQuery}
  placeholder="输入 SKU 或商品名…"
  shortcut="⌘K"
/>`,
      },
    ],
    props: [
      { name: "value / onChange", type: "string / (v: string) => void", defaultVal: "—", desc: "受控搜索关键词" },
      { name: "shortcut", type: "string", defaultVal: "—", desc: "输入为空时右侧显示的快捷键提示" },
      { name: "shape", type: `"pill" | "rounded"`, defaultVal: `"pill"`, desc: "胶囊全圆角或 12px 字段圆角" },
    ],
  },
  {
    id: "number-field",
    name: "NumberField",
    category: "form",
    summary: "基于 HeroUI NumberField 的数值步进器，强制开启等宽数字对齐（.w-num）。",
    importLine: `import { NumberField } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-44">
        <NumberField size="sm" defaultValue={12} minValue={1} maxValue={99} />
      </div>
    ),
    sections: [
      {
        id: "basic",
        title: "步进与范围限制",
        render: () => <NumberFieldDemo />,
        code: `<NumberField
  label="单次批处理上限"
  value={qty}
  onChange={setQty}
  minValue={1}
  maxValue={100}
/>`,
      },
    ],
    props: [
      { name: "value / onChange", type: "number / (v: number) => void", defaultVal: "—", desc: "受控数值" },
      { name: "minValue / maxValue / step", type: "number", defaultVal: "—", desc: "最小最大值与步进增量" },
      { name: "variant", type: `"primary" | "secondary"`, defaultVal: `"primary"`, desc: "纯白微环影或半透明底" },
    ],
  },
  {
    id: "radio-group",
    name: "RadioGroup",
    category: "form",
    summary: "支持常规单选列表与卡片式选项行的单选组，适合套餐选择与配置切换。",
    importLine: `import { RadioGroup } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-52">
        <RadioGroup
          layout="card"
          value="pro"
          onChange={() => {}}
          options={[
            { value: "free", label: "基础版 · 免费" },
            { value: "pro", label: "团队版 · ¥199/月" },
          ]}
        />
      </div>
    ),
    sections: [
      {
        id: "card-layout",
        title: "卡片式单选",
        render: () => <RadioDemo />,
        code: `<RadioGroup
  label="订阅方案"
  layout="card"
  value={plan}
  onChange={setPlan}
  options={[
    { value: "free", label: "基础版 · 免费", description: "适合个人项目" },
    { value: "pro", label: "团队版 · ¥199 / 月", description: "包含成员协作与优先支持" },
  ]}
/>`,
      },
    ],
    props: [
      { name: "options", type: "RadioOption<T>[]", defaultVal: "—", desc: "可选项数组（支持 description）" },
      { name: "layout", type: `"list" | "card"`, defaultVal: `"list"`, desc: "紧凑列表或带选中高亮的卡片行" },
      { name: "orientation", type: `"vertical" | "horizontal"`, defaultVal: `"vertical"`, desc: "排列方向" },
    ],
  },
  {
    id: "switch",
    name: "Switch & Checkbox",
    category: "form",
    summary: "基于 HeroUI Switch / Checkbox，内置 150ms SVG 描边勾选动画与无障碍焦点环。",
    importLine: `import { Switch, Checkbox, Slider } from "@washi/web";`,
    miniPreview: () => (
      <div className="flex items-center gap-4">
        <Switch size="sm" checked={true} onChange={() => {}} label="通知" />
        <Checkbox checked={true} onChange={() => {}} label="自动续费" />
      </div>
    ),
    sections: [
      {
        id: "switch",
        title: "开关 Switch",
        render: () => <SwitchDemo />,
        code: `<Switch
  checked={enabled}
  onChange={setEnabled}
  label="发货邮件提醒"
  description="包裹揽收后自动发送运单号给客户"
/>`,
      },
      {
        id: "checkbox",
        title: "复选框 Checkbox",
        render: () => <CheckboxDemo />,
        code: `<Checkbox checked={checked} onChange={setChecked} label="新订单邮件提醒" />`,
      },
      {
        id: "slider",
        title: "滑块 Slider",
        description: "直接复用透出的 HeroUI 原生 Slider 复合原语。",
        render: () => <SliderDemo />,
        code: `<Slider defaultValue={64} minValue={0} maxValue={100}>
  <Label>并发上限</Label>
  <Slider.Output />
  <Slider.Track>
    <Slider.Fill />
    <Slider.Thumb />
  </Slider.Track>
</Slider>`,
      },
    ],
    props: [
      { name: "checked / onChange", type: "boolean / (v: boolean) => void", defaultVal: "—", desc: "受控勾选状态" },
      { name: "label / description", type: "string", defaultVal: "—", desc: "主标题与副说明" },
      { name: "disabled", type: "boolean", defaultVal: "false", desc: "禁用态" },
    ],
  },
  {
    id: "alert",
    name: "Alert",
    category: "feedback",
    summary: "HeroUI 风格的纯白浮起提示卡，仅由语义图标与标题着色，避免刺眼整块糖果底色。",
    importLine: `import { Alert } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-56">
        <Alert tone="success" title="发货单已创建" />
      </div>
    ),
    sections: [
      {
        id: "tones",
        title: "四种语义",
        render: () => (
          <div className="flex w-full max-w-[520px] flex-col gap-2.5">
            <Alert tone="info" title="对账单将在每日 08:00 自动生成" />
            <Alert tone="success" title="发货单已创建" description="顺丰单号已通过短信发送给收件人。" />
            <Alert tone="warning" title="3 件商品库存低于警戒线" description="城市通勤双肩包 · 雾灰 仅剩 6 件。" />
            <Alert
              tone="danger"
              title="扣款失败"
              description="尾号 4821 的银行卡余额不足，请更换付款方式。"
              action={<Button variant="danger-soft" size="xs">去更新</Button>}
            />
          </div>
        ),
        code: `<Alert tone="info" title="对账单将在每日 08:00 自动生成" />
<Alert tone="success" title="发货单已创建" description="顺丰单号已通过短信发送给收件人。" />
<Alert tone="warning" title="3 件商品库存低于警戒线" />
<Alert tone="danger" title="扣款失败" action={<Button variant="danger-soft" size="xs">去更新</Button>} />`,
      },
    ],
    props: [
      { name: "tone", type: `"default" | "info" | "success" | "warning" | "danger"`, defaultVal: `"info"`, desc: "状态语义色" },
      { name: "title / description", type: "string", defaultVal: "—", desc: "标题与补充说明" },
      { name: "action", type: "ReactNode", defaultVal: "—", desc: "右侧操作按钮" },
    ],
  },
  {
    id: "dialog",
    name: "Dialog & Drawer",
    category: "feedback",
    summary: "基于 HeroUI Modal / Drawer，支持 React Aria Portal、焦点陷阱与 GPU 进出场过渡。",
    importLine: `import { Dialog, Drawer } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-paper w-48 rounded-[16px] p-3.5 text-left">
        <div className="text-[12.5px] font-medium text-fg">删除这篇草稿？</div>
        <div className="mt-3 flex justify-end gap-1.5">
          <span className="rounded-full bg-fill px-2.5 py-0.5 text-[10.5px] text-fg">取消</span>
          <span className="w-btn-danger rounded-full px-2.5 py-0.5 text-[10.5px]">删除</span>
        </div>
      </div>
    ),
    sections: [
      {
        id: "dialog",
        title: "弹窗 Dialog",
        render: () => <DialogDemo />,
        code: `<Dialog
  open={open}
  onClose={() => setOpen(false)}
  title="新建发货单"
  description="填写快递单号后将通知客户查收。"
  footer={
    <>
      <Button variant="ghost" onPress={() => setOpen(false)}>取消</Button>
      <Button variant="primary" onPress={submit}>确认发货</Button>
    </>
  }
>
  <Input variant="secondary" label="运单号" placeholder="SF142890123456" />
</Dialog>`,
      },
      {
        id: "drawer",
        title: "侧边抽屉 Drawer",
        render: () => <DrawerDemo />,
        code: `<Drawer open={open} onClose={() => setOpen(false)} title="订单 #10482">
  <Input variant="secondary" label="收件人" defaultValue="陈思远" />
</Drawer>`,
      },
    ],
    props: [
      { name: "open / onClose", type: "boolean / () => void", defaultVal: "—", desc: "受控显隐" },
      { name: "title / description", type: "string", defaultVal: "—", desc: "头部标题与说明" },
      { name: "size", type: `"sm" | "md" | "lg"`, defaultVal: `"md"`, desc: "Dialog 宽度" },
      { name: "side", type: `"right" | "left"`, defaultVal: `"right"`, desc: "Drawer 滑出方向" },
    ],
  },
  {
    id: "action-menu",
    name: "ActionMenu",
    category: "feedback",
    summary: "基于 HeroUI Dropdown 与 Menu 的浮层操作菜单，支持分组、图标、快捷键与危险操作。",
    importLine: `import { ActionMenu } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-overlay w-48 rounded-[16px] p-1.5 text-left">
        <div className="flex items-center justify-between rounded-[10px] bg-fill px-2.5 py-1.5 text-[12px] font-medium text-fg">
          <span>导出周报</span>
          <span className="font-mono text-[10px] text-fg-muted">⌘E</span>
        </div>
        <div className="px-2.5 py-1.5 text-[12px] text-danger-fg">归档项目</div>
      </div>
    ),
    sections: [
      {
        id: "basic",
        title: "分组下拉菜单",
        render: () => (
          <ActionMenu
            trigger={
              <Button variant="secondary" size="sm">
                <span>操作菜单</span>
                <Ellipsis className="size-4" />
              </Button>
            }
            sections={[
              {
                id: "common",
                title: "项目操作",
                items: [
                  { id: "export", label: "导出本周周报", icon: <ArrowDownToLine />, shortcut: "⌘E", onAction: () => toast.info("已触发导出") },
                  { id: "prefs", label: "通知设置", icon: <Gear />, shortcut: "⌘,", onAction: () => toast.info("打开通知设置") },
                ],
              },
              {
                id: "danger",
                items: [
                  { id: "delete", label: "归档该项目", icon: <TrashBin />, tone: "danger", onAction: () => toast.warning("项目已移入归档") },
                ],
              },
            ]}
          />
        ),
        code: `<ActionMenu
  trigger={<Button variant="secondary">操作菜单</Button>}
  sections={[
    {
      id: "common",
      title: "项目操作",
      items: [
        { id: "export", label: "导出本周周报", shortcut: "⌘E", onAction: handleExport },
      ],
    },
  ]}
/>`,
      },
    ],
    props: [
      { name: "trigger", type: "ReactNode", defaultVal: "—", desc: "触发按钮" },
      { name: "sections", type: "ActionMenuSection[]", defaultVal: "—", desc: "分组菜单项（含图标、快捷键、danger 语义）" },
      { name: "placement", type: "PopoverPlacement", defaultVal: `"bottom end"`, desc: "弹出位置" },
    ],
  },
  {
    id: "toast-progress",
    name: "Toast & Progress",
    category: "feedback",
    summary: "轻提示队列 Toast、进度条 ProgressBar、加载骨架与角标徽章 BadgeAnchor、标签筛选 TagList。",
    importLine: `import { toast, ProgressBar, ProgressCircle, BadgeAnchor, TagList, Skeleton, Spinner } from "@washi/web";`,
    miniPreview: () => (
      <div className="flex w-52 flex-col gap-3">
        <ProgressBar label="打包上传" value={76} size="sm" />
        <div className="flex items-center justify-between">
          <Spinner size="sm" />
          <BadgeAnchor count={3} tone="accent">
            <Button variant="secondary" size="xs" iconOnly aria-label="通知">
              <Bell className="size-3.5" />
            </Button>
          </BadgeAnchor>
        </div>
      </div>
    ),
    sections: [
      {
        id: "toast",
        title: "轻量提示队列 Toast",
        description: "点击按钮在右下角触发 HeroUI 堆叠轻提示。",
        render: () => (
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="primary" size="sm" onPress={() => toast.success("订单已同步至仓库")}>
              成功提示
            </Button>
            <Button variant="secondary" size="sm" onPress={() => toast.info("正在生成对账明细", { description: "预计 5 秒内完成" })}>
              信息提示
            </Button>
            <Button variant="danger-soft" size="sm" onPress={() => toast.danger("接口调用配额已达 90%")}>
              警告提示
            </Button>
          </div>
        ),
        code: `// 应用根节点挂载 <Toast.Provider placement="bottom end" />
toast.success("订单已同步至仓库");
toast.info("正在生成对账明细", { description: "预计 5 秒内完成" });`,
      },
      {
        id: "progress-loading",
        title: "进度、加载与标签筛选",
        render: () => (
          <div className="flex w-full max-w-[480px] flex-col gap-5">
            <ProgressBar label="资源构建进度" value={78} tone="accent" />
            <div className="flex flex-wrap items-center gap-5">
              <div className="flex items-center gap-2 text-[12.5px] text-fg-secondary">
                <ProgressCircle value={68} size="md" aria-label="同步进度" />
                <span className="w-num">68%</span>
              </div>
              <Spinner size="sm" />
              <BadgeAnchor count={5} tone="danger">
                <Button variant="secondary" size="sm" iconOnly aria-label="消息通知">
                  <Bell className="size-4" />
                </Button>
              </BadgeAnchor>
              <Skeleton className="h-7 w-28 rounded-full" />
            </div>
            <TagListDemo />
          </div>
        ),
        code: `<ProgressBar label="资源构建进度" value={78} tone="accent" />
<BadgeAnchor count={5} tone="danger"><Button iconOnly><Bell /></Button></BadgeAnchor>
<TagList label="目标平台" selectedIds={selected} onSelectionChange={setSelected} items={items} />`,
      },
    ],
    props: [
      { name: "toast.success / info / warning / danger", type: "fn(title, opts?)", defaultVal: "—", desc: "命令式触发轻提示" },
      { name: "ProgressBar.value", type: "number", defaultVal: "0", desc: "0–100 进度值，设为 indeterminate 可无限扫光" },
      { name: "TagList.items", type: "TagItemData[]", defaultVal: "—", desc: "支持多选与移除的交互标签" },
    ],
  },
  {
    id: "empty-state",
    name: "EmptyState",
    category: "feedback",
    summary: "列表无数据或首次使用时给出明确解释和下一步操作。",
    importLine: `import { EmptyState } from "@washi/web";`,
    miniPreview: () => (
      <div className="flex flex-col items-center text-center">
        <span className="flex size-9 items-center justify-center rounded-[10px] bg-fill text-fg-secondary">
          <Tray className="size-4" />
        </span>
        <span className="mt-2 text-[12.5px] font-medium text-fg">暂无收藏商品</span>
      </div>
    ),
    sections: [
      {
        id: "basic",
        title: "基础用法",
        render: () => (
          <EmptyState
            className="w-full max-w-[440px]"
            icon={<Tray className="size-4" />}
            title="还没有退货申请"
            description="客户发起售后时，申请单会按提交时间出现在这里。"
            action={<Button variant="secondary" size="sm">查看历史售后</Button>}
          />
        ),
        code: `<EmptyState
  icon={<Tray />}
  title="还没有退货申请"
  description="客户发起售后时，申请单会按提交时间出现在这里。"
  action={<Button variant="secondary" size="sm">查看历史售后</Button>}
/>`,
      },
    ],
    props: [
      { name: "icon", type: "ReactNode", defaultVal: "—", desc: "上方图标" },
      { name: "title / description", type: "string", defaultVal: "—", desc: "空状态标题与说明" },
      { name: "action", type: "ReactNode", defaultVal: "—", desc: "引导操作按钮" },
    ],
  },
  {
    id: "kpi-card",
    name: "KpiCard",
    category: "data",
    summary: "仪表盘顶部关键指标卡，数字自动等宽对齐，可选趋势胶囊与迷你折线图。",
    importLine: `import { KpiCard } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-paper w-52 rounded-[16px] p-3.5 text-left">
        <div className="flex items-center justify-between text-[12px] text-fg-secondary">
          <span>本月收入</span>
          <TrendChip value="14.2%" direction="up" />
        </div>
        <div className="w-num mt-1.5 text-[20px] font-medium tracking-[-0.02em] text-fg">¥128,430</div>
      </div>
    ),
    sections: [
      {
        id: "basic",
        title: "基础指标行",
        render: () => (
          <div className="grid w-full grid-cols-1 gap-3.5 sm:grid-cols-3">
            <KpiCard label="本月收入" value="¥128,430" trend={{ value: "14.2%", direction: "up" }} />
            <KpiCard label="成交订单" value="3,482" trend={{ value: "8.1%", direction: "up" }} />
            <KpiCard label="退款率" value="1.8%" trend={{ value: "0.3%", direction: "down", positive: true }} />
          </div>
        ),
        code: `<KpiCard label="本月收入" value="¥128,430" trend={{ value: "14.2%", direction: "up" }} />
<KpiCard label="退款率" value="1.8%" trend={{ value: "0.3%", direction: "down", positive: true }} />`,
      },
      {
        id: "sparkline",
        title: "带迷你折线图",
        render: () => (
          <div className="grid w-full grid-cols-1 gap-3.5 sm:grid-cols-2">
            <KpiCard
              label="日均访问"
              value="24,890"
              trend={{ value: "6.4%", direction: "up" }}
              footnote="近 7 天均值"
              sparkline={[18200, 19400, 21000, 20400, 23100, 24890]}
            />
            <KpiCard
              label="支付转化率"
              value="4.32%"
              trend={{ value: "0.5%", direction: "up" }}
              footnote="较上月同期"
              tone="success"
              sparkline={[3.8, 3.9, 4.0, 4.1, 4.25, 4.32]}
            />
          </div>
        ),
        code: `<KpiCard
  label="日均访问"
  value="24,890"
  trend={{ value: "6.4%", direction: "up" }}
  sparkline={[18200, 19400, 21000, 20400, 23100, 24890]}
/>`,
      },
    ],
    props: [
      { name: "label / value", type: "string", defaultVal: "—", desc: "指标名和主数值" },
      { name: "trend", type: "{ value, direction?, positive? }", defaultVal: "—", desc: "右上角趋势胶囊" },
      { name: "sparkline", type: "(number | null)[]", defaultVal: "—", desc: "右下角走势折线，null 自动断线" },
      { name: "compact", type: "boolean", defaultVal: "false", desc: "紧凑字号和内边距" },
    ],
  },
  {
    id: "data-table",
    name: "DataTable",
    category: "data",
    summary: "双层表圈托盘表头 + 内层白色数据行的嵌套式表格，支持搜索筛选和点击列排序。",
    importLine: `import { DataTable } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-52 rounded-[14px] bg-fill p-1 text-left">
        <div className="flex justify-between px-2 py-1 text-[10.5px] text-fg-muted">
          <span>客户</span>
          <span>金额</span>
        </div>
        <div className="w-paper divide-y divide-separator rounded-[10px] text-[11.5px] text-fg">
          <div className="flex justify-between px-2 py-1.5">
            <span>陈思远</span>
            <span className="w-num">¥599</span>
          </div>
          <div className="flex justify-between px-2 py-1.5">
            <span>林可欣</span>
            <span className="w-num">¥458</span>
          </div>
        </div>
      </div>
    ),
    sections: [
      {
        id: "basic",
        title: "搜索与排序",
        render: () => (
          <DataTable
            className="w-full"
            searchable
            searchPlaceholder="搜索客户或商品"
            searchFilter={(r, q) => r.customer.includes(q) || r.product.includes(q)}
            getRowId={(r) => r.id}
            rows={[
              { id: "#10482", customer: "陈思远", product: "城市通勤双肩包", amount: 599, status: "已付款" },
              { id: "#10481", customer: "林可欣", product: "羊毛混纺围巾", amount: 458, status: "配送中" },
              { id: "#10480", customer: "王浩然", product: "轻量羽绒服 · L", amount: 1299, status: "已付款" },
            ]}
            columns={[
              { key: "id", header: "订单", render: (r) => <span className="w-num text-fg-secondary">{r.id}</span> },
              { key: "customer", header: "客户", sortValue: (r) => r.customer, render: (r) => <span className="font-medium">{r.customer}</span> },
              { key: "product", header: "商品", render: (r) => <span className="text-fg-secondary">{r.product}</span> },
              { key: "amount", header: "金额", align: "right", sortValue: (r) => r.amount, render: (r) => <span className="w-num">¥{r.amount}</span> },
              { key: "status", header: "状态", align: "right", render: (r) => <Chip tone={r.status === "已付款" ? "success" : "accent"} size="xs">{r.status}</Chip> },
            ]}
          />
        ),
        code: `<DataTable
  searchable
  rows={orders}
  getRowId={(r) => r.id}
  columns={[
    { key: "customer", header: "客户", sortValue: (r) => r.customer, render: (r) => r.customer },
    { key: "amount", header: "金额", align: "right", sortValue: (r) => r.amount, render: (r) => \`¥\${r.amount}\` },
  ]}
/>`,
      },
    ],
    props: [
      { name: "rows / columns", type: "T[] / DataTableColumn<T>[]", defaultVal: "—", desc: "数据源和列定义" },
      { name: "searchable / searchFilter", type: "boolean / fn", defaultVal: "false", desc: "开启顶部搜索筛选" },
      { name: "sortValue", type: "(row: T) => string | number", defaultVal: "—", desc: "在列配置后点击表头自动排序" },
    ],
  },
  {
    id: "pagination",
    name: "Pagination",
    category: "data",
    summary: "基于 HeroUI Pagination 的企业分页控件，支持自动折叠页码、每页条数切换、快速跳页与等宽数字排版。",
    importLine: `import { Pagination } from "@washi/web";`,
    miniPreview: () => (
      <div className="flex items-center gap-1 text-[12px]">
        <span className="inline-flex size-7 items-center justify-center rounded-full text-fg-muted">1</span>
        <span className="inline-flex size-7 items-center justify-center rounded-full bg-fill font-medium text-fg">2</span>
        <span className="inline-flex size-7 items-center justify-center rounded-full text-fg-muted">3</span>
      </div>
    ),
    sections: [
      {
        id: "basic",
        title: "企业分页（页码 + 每页条数 + 快速跳页）",
        render: () => <PaginationDemo />,
        code: `<Pagination
  page={page}
  totalPages={totalPages}
  totalItems={286}
  pageSize={pageSize}
  onPageSizeChange={setPageSize}
  showQuickJumper
  onChange={setPage}
/>`,
      },
    ],
    props: [
      { name: "page / totalPages / totalItems", type: "number", defaultVal: "—", desc: "当前页码、总页数与总记录条数" },
      { name: "pageSize / onPageSizeChange", type: "number / (n) => void", defaultVal: "[10,20,50,100]", desc: "每页条数切换器" },
      { name: "showQuickJumper", type: "boolean", defaultVal: "false", desc: "显示跳至第 N 页快速跳转框" },
      { name: "onChange", type: "(page: number) => void", defaultVal: "—", desc: "切换页码回调" },
    ],
  },
  {
    id: "list-filter-bar",
    name: "ListFilterBar",
    category: "data",
    summary: "中后台与政务列表页标准筛选条：首行筛选 + 可折叠高级筛选 + 右侧主操作栏 + 批量选择提示条。",
    importLine: `import { ListFilterBar } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-56 rounded-[10px] bg-surface p-2.5 text-[11.5px] text-fg-muted shadow-paper">
        首行 3 筛选 · 高级筛选折叠 · 批量操作条
      </div>
    ),
    sections: [
      {
        id: "list-filter-bar-demo",
        title: "多维筛选 + 折叠高级条件 + 批量操作条",
        render: () => <ListFilterBarDemo />,
        code: `<ListFilterBar
  onSearch={handleSearch}
  onReset={handleReset}
  advancedFilters={<Input placeholder="责任人" />}
  actions={<Button variant="primary">新建任务</Button>}
>
  <SearchField placeholder="搜索任务名称" />
</ListFilterBar>`,
      },
    ],
    props: [
      { name: "children", type: "ReactNode", defaultVal: "—", desc: "首行常驻筛选控件" },
      { name: "advancedFilters", type: "ReactNode", defaultVal: "—", desc: "可折叠高级筛选区域" },
      { name: "actions / selectionBar", type: "ReactNode", defaultVal: "—", desc: "右侧主操作区与批量选中栏" },
      { name: "flat", type: "boolean", defaultVal: "false", desc: "嵌入式无外层阴影卡片模式" },
    ],
  },
  {
    id: "command-menu",
    name: "CommandMenu",
    category: "data",
    summary: "键盘优先的命令面板，支持模糊搜索、分组列表和物理按键风格快捷键提示。",
    importLine: `import { CommandMenu } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-paper w-56 overflow-hidden rounded-[14px] text-left">
        <div className="border-b border-separator px-3 py-2 text-[11px] text-fg-muted">搜索命令…</div>
        <div className="p-1.5">
          <div className="flex items-center justify-between rounded-[8px] bg-fill px-2.5 py-1.5 text-[11.5px] font-medium text-fg">
            <span>新建订单</span>
            <kbd className="rounded-[5px] bg-surface px-1 font-mono text-[10px] text-fg-muted shadow-thumb">⌘N</kbd>
          </div>
          <div className="flex items-center justify-between px-2.5 py-1.5 text-[11.5px] text-fg-secondary">
            <span>导出账单</span>
            <kbd className="rounded-[5px] bg-surface px-1 font-mono text-[10px] text-fg-muted shadow-thumb">⌘E</kbd>
          </div>
        </div>
      </div>
    ),
    sections: [
      {
        id: "basic",
        title: "实时搜索与快捷键",
        render: () => (
          <div className="w-full max-w-[440px]">
            <CommandMenu
              items={[
                { id: "c1", group: "常用操作", label: "新建订单", icon: <FilePlus className="size-3.5" />, shortcut: ["⌘", "N"] },
                { id: "c2", group: "常用操作", label: "邀请团队成员", icon: <PersonPlus className="size-3.5" />, shortcut: ["⌘", "I"] },
                { id: "c3", group: "常用操作", label: "导出本月账单", icon: <ArrowDownToLine className="size-3.5" />, shortcut: ["⌘", "E"] },
                { id: "c4", group: "系统偏好", label: "切换暗色主题", icon: <Moon className="size-3.5" />, shortcut: ["⌘", "D"] },
              ]}
            />
          </div>
        ),
        code: `<CommandMenu
  items={[
    { id: "new", group: "常用操作", label: "新建订单", shortcut: ["⌘", "N"] },
    { id: "export", group: "常用操作", label: "导出本月账单", shortcut: ["⌘", "E"] },
  ]}
/>`,
      },
    ],
    props: [
      { name: "items", type: "CommandItem[]", defaultVal: "—", desc: "命令项数组（含 group、icon、shortcut、onSelect）" },
      { name: "placeholder", type: "string", defaultVal: `"输入命令或搜索…"`, desc: "顶部搜索占位文案" },
      { name: "compact", type: "boolean", defaultVal: "false", desc: "紧凑高度，适合嵌入弹层或卡片" },
    ],
  },
  {
    id: "kanban-board",
    name: "KanbanBoard",
    category: "data",
    summary: "多列任务看板，半透明列托盘配浮起白色任务卡，支持计数、评论附件与负责人头像。",
    importLine: `import { KanbanBoard } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-paper w-56 rounded-[14px] p-3 text-left">
        <div className="text-[12px] font-medium text-fg">重构移动端结账流程</div>
        <div className="mt-1 text-[11px] text-fg-secondary">将三步结算合并为单页</div>
        <div className="mt-2.5 flex items-center justify-between">
          <span className="rounded-full bg-fill px-2 py-0.5 text-[10px] text-fg-secondary">进行中</span>
          <Avatar name="陈思远" size="xs" tone="accent" />
        </div>
      </div>
    ),
    sections: [
      {
        id: "basic",
        title: "三列任务看板",
        render: () => (
          <div className="w-full">
            <KanbanBoard
              columns={[
                {
                  id: "todo",
                  title: "待处理",
                  tasks: [
                    { id: "t1", title: "重构移动端结账流程", description: "合并收货地址与支付确认页", comments: 5, attachments: 2, assignee: "陈思远", assigneeTone: "accent" },
                    { id: "t2", title: "补充 Safari 回归测试", description: "覆盖 iOS 17 点击与手势", comments: 2, assignee: "林可欣", assigneeTone: "success" },
                  ],
                },
                {
                  id: "doing",
                  title: "进行中",
                  tasks: [
                    { id: "t3", title: "升级 OAuth 登录回调", description: "迁移至统一会话中间件", comments: 4, attachments: 1, assignee: "王浩然", assigneeTone: "warning" },
                  ],
                },
                {
                  id: "done",
                  title: "已完成",
                  tasks: [
                    { id: "t4", title: "导出 12 月对账报表", tag: "财务", assignee: "周雨桐", assigneeTone: "neutral" },
                  ],
                },
              ]}
            />
          </div>
        ),
        code: `<KanbanBoard columns={columns} onTaskClick={handleOpen} onAddClick={handleAdd} />`,
      },
    ],
    props: [
      { name: "columns", type: "KanbanColumn[]", defaultVal: "—", desc: "看板列及下属任务数组" },
      { name: "onTaskClick", type: "(taskId, colId) => void", defaultVal: "—", desc: "点击任务卡回调" },
      { name: "onAddClick", type: "(colId) => void", defaultVal: "—", desc: "点击列头 + 按钮回调" },
    ],
  },
  {
    id: "schedule-card",
    name: "ScheduleCard",
    category: "data",
    summary: "紧凑日程议程卡，左侧大号日期、右侧色标会议条、当前时间虚线与快捷加入按钮。",
    importLine: `import { ScheduleCard } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-paper flex w-56 items-center gap-3 rounded-[14px] p-3 text-left">
        <div className="text-center">
          <div className="text-[10px] text-fg-muted">周日</div>
          <div className="w-num text-[20px] font-medium leading-tight text-fg">27</div>
        </div>
        <div className="flex flex-1 flex-col gap-1.5">
          <div className="flex items-center gap-2 rounded-[8px] bg-fill px-2 py-1 text-[11px] font-medium text-fg">
            <span className="h-3.5 w-[2.5px] rounded-full bg-accent" />
            <span>设计评审 1:1</span>
          </div>
          <div className="flex items-center gap-2 rounded-[8px] bg-fill px-2 py-1 text-[11px] text-fg-secondary">
            <span className="h-3.5 w-[2.5px] rounded-full bg-success" />
            <span>版本同步</span>
          </div>
        </div>
      </div>
    ),
    sections: [
      {
        id: "basic",
        title: "今日议程",
        render: () => (
          <div className="w-full max-w-[440px]">
            <ScheduleCard
              weekday="周日"
              day="27"
              events={[
                { id: "e1", title: "每日站会", time: "09:30 – 10:00", tone: "accent" },
                { id: "e2", title: "设计评审 1:1", time: "14:00 – 15:00", tone: "success", joinable: true, liveNow: true },
                { id: "e3", title: "版本发布同步", time: "16:30 – 17:00", tone: "danger" },
              ]}
            />
          </div>
        ),
        code: `<ScheduleCard
  weekday="周日"
  day="27"
  events={[
    { id: "1", title: "设计评审 1:1", time: "14:00 – 15:00", tone: "success", joinable: true, liveNow: true },
  ]}
/>`,
      },
    ],
    props: [
      { name: "weekday / day", type: "string", defaultVal: "—", desc: "左侧星期与大号日期" },
      { name: "events", type: "ScheduleEvent[]", defaultVal: "—", desc: "日程项（支持 joinable 与 liveNow 时间线）" },
    ],
  },
  {
    id: "activity-rings",
    name: "ActivityRings",
    category: "data",
    summary: "多层圆角端点活动环与指标明细卡，适用于目标达成、健康得分或交付 SLA 概览。",
    importLine: `import { ActivityRings } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-paper flex w-56 items-center gap-3 rounded-[14px] p-3 text-left">
        <svg width="54" height="54" viewBox="0 0 56 56" className="-rotate-90 shrink-0">
          <circle cx="28" cy="28" r="22" fill="none" stroke="var(--w-chart-1)" strokeOpacity="0.14" strokeWidth="5" />
          <circle cx="28" cy="28" r="22" fill="none" stroke="var(--w-chart-1)" strokeWidth="5" strokeLinecap="round" strokeDasharray="138" strokeDashoffset="18" />
          <circle cx="28" cy="28" r="14" fill="none" stroke="var(--w-chart-2)" strokeOpacity="0.16" strokeWidth="5" />
          <circle cx="28" cy="28" r="14" fill="none" stroke="var(--w-chart-2)" strokeWidth="5" strokeLinecap="round" strokeDasharray="88" strokeDashoffset="14" />
        </svg>
        <div>
          <div className="text-[11px] text-fg-muted">交付评分</div>
          <div className="w-num text-[21px] font-medium leading-tight text-fg">94</div>
        </div>
      </div>
    ),
    sections: [
      {
        id: "basic",
        title: "多环指标卡",
        render: () => (
          <div className="w-full max-w-[400px]">
            <ActivityRings
              title="本周交付指标"
              score="94"
              subtitle="综合分"
              rings={[
                { label: "按期上线", value: "18", target: "20", percent: 90, color: "var(--w-chart-1)" },
                { label: "单测覆盖", value: "92%", target: "95%", percent: 94, color: "var(--w-chart-2)" },
                { label: "问题清零", value: "14", target: "16", percent: 84, color: "var(--w-chart-3)" },
              ]}
            />
          </div>
        ),
        code: `<ActivityRings
  title="本周交付指标"
  score="94"
  subtitle="综合评分"
  rings={[
    { label: "按期上线", value: "18", target: "20", percent: 90, color: "var(--w-accent)" },
    { label: "单测覆盖", value: "92%", target: "95%", percent: 94, color: "var(--w-success)" },
  ]}
/>`,
      },
    ],
    props: [
      { name: "title / score / subtitle", type: "string", defaultVal: "—", desc: "标题、居中大数字与副标题" },
      { name: "rings", type: "RingMetric[]", defaultVal: "—", desc: "最多 3 圈活动环指标（percent 0–100）" },
    ],
  },
  {
    id: "composer-panel",
    name: "ComposerPanel",
    category: "ai",
    summary: "带分支/目录/上下文用量条的浮动对话输入框，集成附件、权限模式、模型和推理深度切换。",
    importLine: `import { ComposerPanel } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-52 text-left">
        <div className="mx-2 flex justify-between rounded-t-[8px] bg-fill px-2.5 py-1 text-[10px] text-fg-muted">
          <span className="font-mono">main</span>
          <span className="w-num">42%</span>
        </div>
        <div className="w-paper flex items-center justify-between rounded-[14px] px-3 py-2">
          <span className="text-[11.5px] text-fg-muted">输入问题…</span>
          <span className="w-btn-primary size-5 rounded-full" />
        </div>
      </div>
    ),
    sections: [
      {
        id: "ready",
        title: "默认状态",
        render: () => <ComposerDemo />,
        code: `<ComposerPanel
  value={draft}
  onChange={setDraft}
  onSubmit={handleSend}
  branch="fix/safari-checkout"
  workspace="shop-web"
  contextPercent={42}
  models={models}
  selectedModel={model}
  onModelChange={setModel}
  effort={effort}
  onEffortChange={setEffort}
  permission={permission}
  onPermissionChange={setPermission}
/>`,
      },
      {
        id: "streaming",
        title: "运行中与停止",
        description: "空输入时右下角显示停止按钮，输入文字后自动变为入队发送。",
        render: () => <ComposerDemo initialStreaming />,
        code: `<ComposerPanel status="streaming" onStop={handleStop} ... />`,
      },
    ],
    props: [
      { name: "status", type: `"ready" | "streaming" | "awaiting"`, defaultVal: `"ready"`, desc: "控制停止/入队按钮与边框态" },
      { name: "branch / workspace / contextPercent", type: "string / number", defaultVal: "—", desc: "顶部状态条信息" },
      { name: "models / effort / permission", type: "ModelOption[] / ...", defaultVal: "—", desc: "底部工具条选择器" },
    ],
  },
  {
    id: "agent-progress",
    name: "AgentProgress",
    category: "ai",
    summary: "折叠式多步骤任务进度卡，把正在进行的步骤和剩余数量清楚标出来。",
    importLine: `import { AgentProgress } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-paper w-52 rounded-[14px] p-3 text-left">
        <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-fg">
          <span className="w-iris-spinner size-3 rounded-full" />
          <span>还剩 2 步</span>
        </div>
        <div className="mt-2 rounded-full bg-fill px-2.5 py-1 text-[10.5px] font-medium text-fg">
          等待确认写入 2 个文件
        </div>
      </div>
    ),
    sections: [
      {
        id: "basic",
        title: "步骤列表",
        render: () => (
          <div className="w-full max-w-[540px]">
            <AgentProgress steps={INITIAL_STEPS} />
          </div>
        ),
        code: `<AgentProgress
  steps={[
    { id: "1", label: "在 iOS Safari 17 上复现", detail: "1.8s", status: "done" },
    { id: "2", label: "写入 2 个文件", detail: "待确认", status: "waiting" },
    { id: "3", label: "跑单元测试", detail: "待执行", status: "pending" },
  ]}
/>`,
      },
    ],
    props: [
      { name: "steps", type: "AgentStep[]", defaultVal: "—", desc: "步骤列表（done / active / waiting / pending）" },
      { name: "defaultOpen", type: "boolean", defaultVal: "true", desc: "初始是否展开" },
    ],
  },
  {
    id: "tool-call",
    name: "ToolCallCard",
    category: "ai",
    summary: "展示工具名称、摘要和执行耗时，点击可展开查看原始入参和返回结果。",
    importLine: `import { ToolCallCard } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-paper flex w-52 items-center justify-between rounded-[12px] px-3 py-2.5 text-[11.5px]">
        <span className="font-mono font-medium text-fg">browser.run</span>
        <span className="w-num text-fg-muted">1820ms</span>
      </div>
    ),
    sections: [
      {
        id: "basic",
        title: "折叠与展开",
        render: () => (
          <div className="flex w-full max-w-[560px] flex-col gap-2.5">
            {INITIAL_TOOLS.map((t) => (
              <ToolCallCard key={t.id} tool={t} defaultOpen={t.id === "t1"} />
            ))}
          </div>
        ),
        code: `<ToolCallCard tool={toolItem} defaultOpen />`,
      },
    ],
    props: [
      { name: "tool", type: "ToolCallItem", defaultVal: "—", desc: "工具名、状态、耗时及 input/output" },
      { name: "defaultOpen", type: "boolean", defaultVal: "false", desc: "是否默认展开详情" },
    ],
  },
  {
    id: "approval-card",
    name: "ApprovalCard",
    category: "ai",
    summary: "在对话流里直接让用户确认关键操作，支持数字键 1–9 选选项，确认后原地变成回执。",
    importLine: `import { ApprovalCard } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-paper w-52 overflow-hidden rounded-[14px] text-left">
        <div className="flex items-center gap-1.5 border-b border-separator px-3 py-2 text-[11px] font-medium text-fg">
          <span className="size-1.5 rounded-full bg-warning" />
          <span>写入修复补丁？</span>
        </div>
        <div className="flex items-center justify-between p-2.5 text-[11px] text-fg-secondary">
          <span>2 个文件</span>
          <span className="w-btn-ink rounded-full px-2.5 py-0.5 text-[10.5px]">确认执行</span>
        </div>
      </div>
    ),
    sections: [
      {
        id: "interactive",
        title: "交互确认与回执",
        description: "点一下「确认执行」或按键盘 1–3 体验原地回执态。",
        render: () => <ApprovalDemo />,
        code: `<ApprovalCard request={approval} onDecide={handleDecide} onSkip={handleSkip} />`,
      },
    ],
    props: [
      { name: "request", type: "ApprovalRequest", defaultVal: "—", desc: "待确认内容及决定后的 resolved 字段" },
      { name: "onDecide / onSkip", type: "callback", defaultVal: "—", desc: "确认或跳过回调，组件本身不执行副作用" },
      { name: "enableHotkeys", type: "boolean", defaultVal: "true", desc: "启用数字键 1–9 切换选项" },
    ],
  },
  {
    id: "reasoning-sources",
    name: "Reasoning & Sources",
    category: "ai",
    summary: "可折叠的推理过程、来源引用列表与助手头像。",
    importLine: `import { ReasoningPanel, SourcesBar, AgentAvatar } from "@washi/web";`,
    miniPreview: () => (
      <div className="flex items-center gap-2.5">
        <AgentAvatar size="sm" active />
        <span className="text-[12.5px] text-fg-secondary">已思考 12 秒 · 3 个来源</span>
      </div>
    ),
    sections: [
      {
        id: "reasoning",
        title: "推理折叠与流式态",
        render: () => (
          <div className="flex w-full max-w-[560px] flex-col gap-3">
            <div className="flex items-center gap-2.5">
              <AgentAvatar size="sm" active />
              <ReasoningPanel streaming summary="正在复现 Safari 上的点击事件…" />
            </div>
            <ReasoningPanel
              durationSec={12}
              defaultOpen
              summary="CheckoutButton 用的是 onPointerUp，而外层弹层设置了 touch-action: none，iOS Safari 会把点击当成手势取消。"
            />
          </div>
        ),
        code: `<ReasoningPanel streaming summary="..." />
<ReasoningPanel durationSec={12} defaultOpen summary="..." />`,
      },
      {
        id: "sources",
        title: "来源列表 SourcesBar",
        render: () => (
          <div className="w-full max-w-[560px]">
            <SourcesBar sources={INITIAL_SOURCES} />
          </div>
        ),
        code: `<SourcesBar sources={sources} />`,
      },
    ],
    props: [
      { name: "streaming", type: "boolean", defaultVal: "false", desc: "流式推理指示状态" },
      { name: "durationSec", type: "number", defaultVal: "12", desc: "已完成时的思考秒数" },
      { name: "sources", type: "SourceItem[]", defaultVal: "—", desc: "引用来源列表" },
    ],
  },

  /* ---------- Newly Added Traditional & Modern AI Components ---------- */
  {
    id: "date-picker",
    name: "DatePicker & Range",
    category: "form",
    summary: "单日与日期区间选择器，基于 HeroUI v3 日历浮层与 ISO 日期值封装。",
    importLine: `import { DatePicker, DateRangePicker } from "@washi/web";`,
    miniPreview: () => (
      <div className="pointer-events-none flex items-center gap-2 rounded-[8px] border border-border bg-surface px-3 py-1.5 text-[12.5px] text-fg shadow-paper">
        <Calendar className="size-3.5 text-accent" />
        <span className="w-num font-mono">2026-12-27</span>
      </div>
    ),
    sections: [
      {
        id: "date-single",
        title: "单日期与区间选择",
        render: () => <DatePickerShowcaseDemo />,
        code: `<DatePicker label="发布日期" defaultValue="2026-12-27" />
<DateRangePicker label="账单周期" defaultValue={{ start: "2026-12-01", end: "2026-12-27" }} />`,
      },
    ],
    props: [
      { name: "value / defaultValue", type: "string | DateRangeValue", defaultVal: "—", desc: "ISO YYYY-MM-DD 日期字符串或区间对象" },
      { name: "onChange", type: "(val) => void", defaultVal: "—", desc: "日期变更回调" },
    ],
  },
  {
    id: "combo-box",
    name: "ComboBox",
    category: "form",
    summary: "支持输入检索与描述辅助文本的自动完成下拉选择器。",
    importLine: `import { ComboBox } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-48">
        <ComboBox
          defaultValue="ap-east-1"
          options={[
            { value: "ap-east-1", label: "ap-east-1 · 上海" },
            { value: "us-west-2", label: "us-west-2 · 俄勒冈" },
          ]}
        />
      </div>
    ),
    sections: [
      {
        id: "combo-basic",
        title: "可检索下拉框",
        render: () => (
          <div className="w-full max-w-[300px]">
            <ComboBox
              label="部署集群可用区"
              defaultValue="ap-east-1"
              options={[
                { value: "ap-east-1", label: "华东 · 上海一区", description: "低延迟 GPU 推理主集群" },
                { value: "ap-north-1", label: "华北 · 北京二区", description: "政务金融合规可用区" },
                { value: "eu-central-1", label: "欧洲 · 法兰克福", description: "GDPR 数据驻留节点" },
              ]}
            />
          </div>
        ),
        code: `<ComboBox label="部署集群可用区" options={regions} />`,
      },
    ],
    props: [
      { name: "options", type: "ComboBoxOption[]", defaultVal: "—", desc: "选项列表（含 value / label / description）" },
      { name: "value / onChange", type: "string / callback", defaultVal: "—", desc: "受控选中项" },
    ],
  },
  {
    id: "otp-input",
    name: "OtpInput",
    category: "form",
    summary: "4 位或 6 位分段数字验证码输入框，支持自动聚焦推进与完成回调。",
    importLine: `import { OtpInput } from "@washi/web";`,
    miniPreview: () => <OtpInput defaultValue="4821" length={4} />,
    sections: [
      {
        id: "otp-basic",
        title: "6 位安全验证码",
        render: () => <OtpShowcaseDemo />,
        code: `<OtpInput label="双因素动态口令" length={6} onComplete={(code) => toast.success(code)} />`,
      },
    ],
    props: [
      { name: "length", type: "4 | 6", defaultVal: "6", desc: "验证码位数" },
      { name: "onComplete", type: "(code: string) => void", defaultVal: "—", desc: "全部输入完成触发回调" },
    ],
  },
  {
    id: "file-dropzone",
    name: "FileDropzone",
    category: "form",
    summary: "支持拖拽与点击选中的文件上传区，内置进度条与状态徽标。",
    importLine: `import { FileDropzone } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-56 rounded-[10px] border border-dashed border-border-strong bg-surface p-3 text-center text-[11.5px] text-fg-secondary">
        拖拽或点击上传知识库文档
      </div>
    ),
    sections: [
      {
        id: "dropzone-basic",
        title: "队列上传演示",
        render: () => <DropzoneDemo />,
        code: `<FileDropzone files={files} onFilesAdd={handleAdd} onRemove={handleRemove} />`,
      },
    ],
    props: [
      { name: "files", type: "UploadFileItem[]", defaultVal: "[]", desc: "当前上传文件队列" },
      { name: "onFilesAdd / onRemove", type: "callback", defaultVal: "—", desc: "新增与移除回调" },
    ],
  },
  {
    id: "alert-dialog",
    name: "AlertDialog & Stepper",
    category: "feedback",
    summary: "危险操作二次确认弹窗与多步流程向导条。",
    importLine: `import { AlertDialog, Stepper } from "@washi/web";`,
    miniPreview: () => (
      <div className="flex items-center gap-2">
        <Chip tone="success" size="xs">1. 基本信息</Chip>
        <Chip tone="accent" size="xs">2. 权限确认</Chip>
      </div>
    ),
    sections: [
      {
        id: "alert-dialog-demo",
        title: "危险确认 AlertDialog 与 Stepper",
        render: () => <AlertDialogStepperDemo />,
        code: `<Stepper steps={steps} activeIndex={step} onStepClick={setStep} />
<AlertDialog open={open} onClose={...} onConfirm={...} title="删除生产密钥" description="..." />`,
      },
    ],
    props: [
      { name: "open / onClose / onConfirm", type: "boolean / callback", defaultVal: "—", desc: "AlertDialog 控制属性" },
      { name: "activeIndex", type: "number", defaultVal: "0", desc: "Stepper 当前激活步骤索引" },
    ],
  },
  {
    id: "mobile-primitives",
    name: "BottomTabBar & ActionSheet",
    category: "feedback",
    summary: "面向移动 App 与 Mini App 的底部标签导航及操作菜单面板。",
    importLine: `import { BottomTabBar, ActionSheet } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-60">
        <BottomTabBar
          activeId="home"
          onChange={() => {}}
          items={[
            { id: "home", label: "首页", icon: <House /> },
            { id: "bag", label: "购物袋", icon: <ShoppingBag />, badge: 2 },
            { id: "me", label: "我的", icon: <Person /> },
          ]}
        />
      </div>
    ),
    sections: [
      {
        id: "mobile-demo",
        title: "移动端 TabBar 与底部 ActionSheet",
        render: () => <MobilePrimitivesDemo />,
        code: `<BottomTabBar items={tabs} activeId={tab} onChange={setTab} />
<ActionSheet open={open} onClose={() => setOpen(false)} items={actions} />`,
      },
    ],
    props: [
      { name: "items", type: "BottomTabItem[] | ActionSheetItem[]", defaultVal: "—", desc: "导航项或底部操作项" },
      { name: "activeId / onChange", type: "string / callback", defaultVal: "—", desc: "BottomTabBar 当前激活项" },
    ],
  },
  {
    id: "code-diff",
    name: "CodeBlock & DiffViewer",
    category: "data",
    summary: "带行号与一键复制的代码展示块，以及增量代码变更 Diff 视图。",
    importLine: `import { CodeBlock, DiffViewer } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-60">
        <CodeBlock code={`const radius = 8;`} language="ts" showLineNumbers={false} />
      </div>
    ),
    sections: [
      {
        id: "code-diff-demo",
        title: "代码块与代码变更 Diff",
        render: () => (
          <div className="flex w-full max-w-[600px] flex-col gap-4">
            <CodeBlock
              filename="packages/tokens/src/tokens.ts"
              language="ts"
              code={`export const radius = {\n  xs: 4,\n  sm: 8,\n  xl: 14,\n} as const;`}
            />
            <DiffViewer
              filename="Button.tsx"
              lines={[
                { type: "context", oldLine: 62, newLine: 62, content: "  return (" },
                { type: "removed", oldLine: 63, content: '    <HeroButton className="rounded-full">' },
                { type: "added", newLine: 63, content: '    <HeroButton className="rounded-[8px] font-medium">' },
              ]}
            />
          </div>
        ),
        code: `<CodeBlock filename="tokens.ts" language="ts" code={code} />
<DiffViewer filename="Button.tsx" lines={diffLines} />`,
      },
    ],
    props: [
      { name: "code / lines", type: "string / DiffLine[]", defaultVal: "—", desc: "代码文本或变更行数组" },
      { name: "showLineNumbers", type: "boolean", defaultVal: "true", desc: "是否显示行号" },
    ],
  },
  {
    id: "timeline-descriptions",
    name: "Timeline & Descriptions",
    category: "data",
    summary: "垂直时间线事件流与多列键值详情属性网格。",
    importLine: `import { Timeline, Descriptions } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-56 text-[12px] text-fg-secondary">
        <div className="flex items-center gap-2"><span className="size-2 rounded-full bg-accent" /><span>14:20 发布完成</span></div>
        <div className="mt-1 flex items-center gap-2"><span className="size-2 rounded-full bg-success" /><span>14:15 构建通过</span></div>
      </div>
    ),
    sections: [
      {
        id: "timeline-desc-demo",
        title: "审批时间线与详情属性表",
        render: () => (
          <div className="flex w-full max-w-[600px] flex-col gap-5">
            <Descriptions
              title="集群节点属性"
              items={[
                { label: "实例 ID", value: "ins-ap-east-01", copyText: "ins-ap-east-01" },
                { label: "规格配置", value: "8x H100 · 640GB" },
                { label: "内网地址", value: "10.24.18.92", copyText: "10.24.18.92" },
                { label: "运行态", value: <Chip tone="success" size="xs">健康运行</Chip> },
              ]}
            />
            <Timeline
              items={[
                { id: "t1", title: "生产流量切至 v2.14.0", actor: "林知遥", time: "14:20", tone: "success", description: "全量节点健康检查 HTTP 200 通过。" },
                { id: "t2", title: "审批通过并触发灰度发布", actor: "周予安", time: "14:12", tone: "accent" },
              ]}
            />
          </div>
        ),
        code: `<Descriptions title="集群节点属性" items={items} />
<Timeline items={events} />`,
      },
    ],
    props: [
      { name: "items", type: "TimelineItem[] | DescriptionItem[]", defaultVal: "—", desc: "事件节点或属性键值对" },
      { name: "columns", type: "1 | 2 | 3", defaultVal: "2", desc: "Descriptions 列数" },
    ],
  },
  {
    id: "tree-chart",
    name: "TreeView & ChartCard",
    category: "data",
    summary: "可折叠树形目录与带周期切换的统一图表外壳。",
    importLine: `import { TreeView, ChartCard } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-52">
        <TreeView
          defaultExpandedIds={["src"]}
          nodes={[
            {
              id: "src",
              label: "src",
              children: [{ id: "tok", label: "tokens.ts" }],
            },
          ]}
        />
      </div>
    ),
    sections: [
      {
        id: "tree-chart-demo",
        title: "树形目录与 ChartCard",
        render: () => <TreeChartDemo />,
        code: `<TreeView nodes={nodes} selectedId={sel} onSelect={setSel} />
<ChartCard title="周请求吞吐" metric="24,410" trend={{ value: "8.2%", direction: "up" }} periods={...} />`,
      },
    ],
    props: [
      { name: "nodes", type: "TreeNodeData[]", defaultVal: "—", desc: "递归树节点定义" },
      { name: "periods / periodValue", type: "SegmentOption[] / string", defaultVal: "—", desc: "ChartCard 周期切换选项" },
    ],
  },
  {
    id: "ai-streaming-artifact",
    name: "StreamingMarkdown & Artifact",
    category: "ai",
    summary: "带行内引用溯源角的流式 Markdown 渲染器与右侧画布 Artifact 卡片。",
    importLine: `import { StreamingMarkdown, ArtifactCard } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-60 rounded-[10px] bg-surface p-3 text-[12px] text-fg-secondary shadow-paper">
        已完成令牌收敛 [1]，点击右侧查看预览…
      </div>
    ),
    sections: [
      {
        id: "streaming-md",
        title: "流式 Markdown + 行内引用 + ArtifactCard",
        render: () => (
          <div className="flex w-full max-w-[620px] flex-col gap-4">
            <StreamingMarkdown
              streaming
              sources={INITIAL_SOURCES}
              content={`### 排版与微环影修改结论\n\n已将控制圆角收敛为 **8px**，卡片阴影采用 \`5.2%\` 微环影 [1]，并通过无障碍对比校验 [2]。`}
            />
            <ArtifactCard
              title="Washi 令牌预览卡"
              kind="ui"
              version="v2"
              summary="可交互组件产物"
              preview={<Button variant="ink" size="sm">实时预览按钮</Button>}
              code={`<Button variant="ink" size="sm">实时预览按钮</Button>`}
              onOpenCanvas={() => toast.info("已在右侧画布展开产物")}
            />
          </div>
        ),
        code: `<StreamingMarkdown streaming sources={sources} content={markdown} />
<ArtifactCard title="令牌预览卡" kind="ui" preview={...} code={...} />`,
      },
    ],
    props: [
      { name: "content / streaming", type: "string / boolean", defaultVal: "— / false", desc: "Markdown 文本与流式打字光标" },
      { name: "kind / version", type: "'ui' | 'code' | 'document' | 'table'", defaultVal: "— / 'v1'", desc: "Artifact 产物类型与版本" },
    ],
  },
  {
    id: "ai-questionnaire-genui",
    name: "Questionnaire & GenerativeUI",
    category: "ai",
    summary: "多题结构化追问卡与 Schema 驱动动态组件容器（带骨架与降级态）。",
    importLine: `import { QuestionnaireCard, GenerativeUIContainer } from "@washi/web";`,
    miniPreview: () => (
      <div className="flex items-center gap-2 text-[12px] text-fg-secondary">
        <Sparkles className="size-3.5 text-accent" />
        <span>1 / 2 · 选择目标终端与部署区域</span>
      </div>
    ),
    sections: [
      {
        id: "questionnaire-genui-demo",
        title: "多题追问与生成式 UI 容器",
        render: () => <QuestionnaireGenUiDemo />,
        code: `<QuestionnaireCard questions={questions} onSubmit={handleSubmit} />
<GenerativeUIContainer schemaType="cluster-kpi" status={status} renderReady={...} />`,
      },
    ],
    props: [
      { name: "questions", type: "QuestionnaireItem[]", defaultVal: "—", desc: "结构化问答列表" },
      { name: "status", type: "'loading' | 'ready' | 'error'", defaultVal: "—", desc: "生成式 UI 渲染状态机" },
    ],
  },
  {
    id: "ai-voice-quota",
    name: "VoiceInputBar & TokenQuota",
    category: "ai",
    summary: "实时语音波形输入条与上下文明细配额弹窗。",
    importLine: `import { VoiceInputBar, TokenQuotaMeter } from "@washi/web";`,
    miniPreview: () => (
      <TokenQuotaMeter
        usedTokens={54200}
        limitTokens={128000}
        segments={[{ id: "s1", label: "System", tokens: 8200 }]}
      />
    ),
    sections: [
      {
        id: "voice-quota-demo",
        title: "语音输入与 Token 明细",
        render: () => <VoiceQuotaDemo />,
        code: `<TokenQuotaMeter usedTokens={54200} limitTokens={128000} segments={segments} onCompact={...} />
<VoiceInputBar recording={rec} durationSec={14} transcript="..." onToggleRecord={...} />`,
      },
    ],
    props: [
      { name: "usedTokens / limitTokens", type: "number", defaultVal: "—", desc: "上下文已用与上限 Token 数" },
      { name: "recording / transcript", type: "boolean / string", defaultVal: "false / —", desc: "语音录音态与转写文字" },
    ],
  },
  {
    id: "multi-select-password",
    name: "MultiSelect & PasswordInput",
    category: "form",
    summary: "Origin UI 风格多选标签输入框与实时密码强度校验控件。",
    importLine: `import { MultiSelect, PasswordInput, PresetDateRangePicker } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-60">
        <PasswordInput defaultValue="Washi@2026!" showStrengthMeter />
      </div>
    ),
    sections: [
      {
        id: "multiselect-pwd-demo",
        title: "多选下拉、密码强度与快捷日期区间",
        render: () => (
          <div className="flex w-full max-w-[620px] flex-col gap-5">
            <MultiSelectPasswordDemo />
            <PresetDateRangePicker label="统计报表周期（带快捷预设）" />
          </div>
        ),
        code: `<MultiSelect label="目标交付端" options={options} value={tags} onChange={setTags} />
<PasswordInput label="API 访问密钥" showStrengthMeter />
<PresetDateRangePicker label="统计报表周期" />`,
      },
    ],
    props: [
      { name: "options / value", type: "MultiSelectOption[] / string[]", defaultVal: "—", desc: "多选选项列表与已选值" },
      { name: "showStrengthMeter", type: "boolean", defaultVal: "true", desc: "是否显示四档强度条与规则检查" },
    ],
  },
  {
    id: "tracker-donut",
    name: "Tracker, CategoryBar & Donut",
    category: "data",
    summary: "Tremor 风格服务可用性状态条、多段占比进度条与环图统计卡。",
    importLine: `import { Tracker, CategoryBar, DonutChartCard } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-60">
        <Tracker
          title="API 网关 SLA"
          uptimeLabel="99.98%"
          data={Array.from({ length: 16 }, (_, i) => ({
            key: String(i),
            tone: i === 10 ? "warning" : "success",
            tooltip: `Day ${i + 1}: 正常`,
          }))}
        />
      </div>
    ),
    sections: [
      {
        id: "tracker-donut-demo",
        title: "SLA 状态条、占比条与 DonutChartCard",
        render: () => (
          <div className="flex w-full max-w-[620px] flex-col gap-4">
            <Tracker
              title="近 30 天推理集群 SLA"
              uptimeLabel="99.96%"
              data={Array.from({ length: 24 }, (_, i) => ({
                key: String(i),
                tone: i === 14 ? "warning" : i === 19 ? "danger" : "success",
                tooltip: `第 ${i + 1} 天 · ${i === 19 ? "抖动 42s" : "100% 正常"}`,
              }))}
            />
            <CategoryBar
              title="算力配额构成"
              markerPercent={78}
              segments={[
                { label: "推理 API", value: 48, tone: "accent" },
                { label: "离线批处理", value: 27, tone: "success" },
                { label: "微调训练", value: 15, tone: "warning" },
                { label: "空闲预留", value: 10, tone: "neutral" },
              ]}
            />
            <DonutChartCard
              title="多端流量占比"
              subtitle="过去 7 日活跃会话分布"
              centerValue="128.4k"
              centerLabel="总会话"
              trend={{ value: "+14.2%", direction: "up" }}
              slices={[
                { name: "Web 控制台", value: 58, tone: "accent" },
                { name: "PC 桌面端", value: 24, tone: "neutral" },
                { name: "移动 App", value: 12, tone: "success" },
                { name: "Mini App", value: 6, tone: "warning" },
              ]}
            />
          </div>
        ),
        code: `<Tracker title="近 30 天 SLA" uptimeLabel="99.96%" data={slots} />
<CategoryBar segments={segments} markerPercent={78} />
<DonutChartCard title="多端流量占比" centerValue="128.4k" slices={slices} />`,
      },
    ],
    props: [
      { name: "data / segments / slices", type: "Array", defaultVal: "—", desc: "周期槽位、占比分段或环图切片数据" },
      { name: "markerPercent", type: "number", defaultVal: "—", desc: "CategoryBar 阈值警戒竖线" },
    ],
  },
  {
    id: "charts-suite",
    name: "Area, Bar, Line, Combo & BarList",
    category: "data",
    summary: "Tremor 风格标准数据图表家族（AreaChartCard / BarChartCard / LineChartCard / ComboChartCard / BarList），默认低饱和岩灰主色。",
    importLine: `import { AreaChartCard, BarChartCard, LineChartCard, ComboChartCard, BarList } from "@washi/web/charts";`,
    miniPreview: () => (
      <div className="w-60">
        <BarList
          items={[
            { name: "Web 控制台", value: 1240 },
            { name: "PC 桌面端", value: 820 },
            { name: "Mini App", value: 540 },
          ]}
        />
      </div>
    ),
    sections: [
      {
        id: "charts-suite-demo",
        title: "面积图、柱状图、折线图、组合图与排行 BarList",
        render: () => {
          const seriesData = [
            { day: "周一", req: 320, err: 12, p95: 42 },
            { day: "周二", req: 410, err: 9, p95: 38 },
            { day: "周三", req: 380, err: 15, p95: 44 },
            { day: "周四", req: 520, err: 7, p95: 34 },
            { day: "周五", req: 610, err: 8, p95: 31 },
          ];
          return (
            <div className="grid w-full max-w-[640px] grid-cols-1 gap-4">
              <AreaChartCard
                title="推理吞吐趋势"
                metric="2,240"
                trend={{ value: "+18.4%", direction: "up" }}
                data={seriesData}
                indexKey="day"
                series={[
                  { key: "req", label: "请求量 (k)", colorIndex: 0 },
                  { key: "p95", label: "P95 延迟 (ms)", colorIndex: 1 },
                ]}
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <BarChartCard
                  title="日请求分布"
                  data={seriesData}
                  indexKey="day"
                  height={160}
                  series={[{ key: "req", label: "请求量", colorIndex: 0 }]}
                />
                <LineChartCard
                  title="延迟收敛曲线"
                  data={seriesData}
                  indexKey="day"
                  height={160}
                  series={[{ key: "p95", label: "P95 (ms)", colorIndex: 1 }]}
                />
              </div>
              <ComboChartCard
                title="吞吐与错误数双指标对比"
                data={seriesData}
                indexKey="day"
                height={170}
                barSeries={{ key: "req", label: "请求量 (k)", colorIndex: 0 }}
                lineSeries={{ key: "err", label: "错误数", colorIndex: 4 }}
              />
              <BarList
                title="热门多端入口排行"
                subtitle="按近 7 日活跃会话降序"
                items={[
                  { name: "Web 控制台", value: 58420, formattedValue: "58.4k" },
                  { name: "PC 桌面端 (Tauri)", value: 24180, formattedValue: "24.2k" },
                  { name: "移动 App", value: 12650, formattedValue: "12.7k" },
                  { name: "Mini App", value: 6410, formattedValue: "6.4k" },
                ]}
              />
            </div>
          );
        },
        code: `<AreaChartCard title="推理吞吐趋势" data={data} indexKey="day" series={series} />
<BarChartCard title="日请求分布" data={data} indexKey="day" series={series} />
<ComboChartCard title="吞吐与错误对比" data={data} indexKey="day" barSeries={...} lineSeries={...} />
<BarList title="热门入口排行" items={items} />`,
      },
    ],
    props: [
      { name: "data / indexKey", type: "Record[] / string", defaultVal: "—", desc: "图表数据源与 X 轴字段键名" },
      { name: "series", type: "ChartSeriesSpec[]", defaultVal: "—", desc: "数据系列定义与冷静色板索引" },
    ],
  },
  {
    id: "dev-dx-widgets",
    name: "PackageManager, QR & Ticker",
    category: "data",
    summary: "Kibo UI / Magic UI 风格的包管理器切换命令条、二维码卡片、图片放大、动态数字与公告横幅。",
    importLine: `import { PackageManagerCode, QRCodeCard, ImageZoom, NumberTicker, Marquee, AnnouncementBar } from "@washi/web";`,
    miniPreview: () => (
      <div className="flex flex-col items-center gap-2">
        <AnnouncementBar tag="2.0" text="支持 pnpm washi:add" />
        <NumberTicker value={49280} prefix="¥" className="text-[20px] font-medium text-fg" />
      </div>
    ),
    sections: [
      {
        id: "dx-widgets-demo",
        title: "开发者安装器、二维码、动态计数器与图片放大",
        render: () => (
          <div className="flex w-full max-w-[620px] flex-col gap-4">
            <AnnouncementBar
              tag="NEW"
              text="Washi 多端 Registry CLI 现已支持一键拷贝 @washi/pc 与 @washi/mini-app 源码"
              actionLabel="查看命令"
              onAction={() => toast.info("运行 pnpm washi:add list")}
            />
            <PackageManagerCode
              commands={[
                { manager: "pnpm", command: "pnpm washi:add mini-app --to src/washi" },
                { manager: "npm", command: "npx washi-add mini-app --to src/washi" },
                { manager: "bun", command: "bun run washi:add mini-app --to src/washi" },
              ]}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <QRCodeCard
                value="https://washi.ui/mini-app/retail"
                title="真机体验码"
                subtitle="微信 / Taro 扫码预览"
                sizePx={96}
              />
              <div className="w-paper flex flex-col justify-between rounded-[12px] p-4">
                <div className="text-[12px] text-fg-muted">本月累计生成式渲染请求</div>
                <NumberTicker value={1284920} suffix=" 次" className="text-[24px] font-medium text-fg" />
                <Marquee items={["Web", "Tauri PC", "App", "Mini App"]} />
              </div>
            </div>
            <ImageZoom
              alt="Washi 多端架构图"
              caption="Washi Core -> Web / PC / App / Mini App"
              fallback={
                <div className="flex flex-col items-center gap-1 text-[12px] text-fg-secondary">
                  <Display className="size-6 text-accent" />
                  <span>@washi/core → @washi/web + pc + app + mini-app</span>
                </div>
              }
            />
          </div>
        ),
        code: `<PackageManagerCode commands={commands} />
<QRCodeCard value="https://washi.ui/mini-app/retail" />
<NumberTicker value={1284920} suffix=" 次" />`,
      },
    ],
    props: [
      { name: "commands", type: "PackageManagerCommand[]", defaultVal: "—", desc: "pnpm/npm/bun/yarn 安装命令列表" },
      { name: "value", type: "string | number", defaultVal: "—", desc: "二维码内容或 Ticker 目标数字" },
    ],
  },
  {
    id: "ai-ecosystem",
    name: "WelcomePrompts & MessageActions",
    category: "ai",
    summary: "Ant Design X / Vercel AI Elements / assistant-ui 风格的欢迎推荐卡、消息分支动作栏、智能粘底滚动容器及 Mermaid/Math 渲染。",
    importLine: `import { WelcomePrompts, MessageActions, AutoScrollContainer, StreamingMarkdown } from "@washi/web";`,
    miniPreview: () => (
      <div className="w-60">
        <MessageActions contentToCopy="demo" branchIndex={2} branchCount={3} onRegenerate={() => {}} />
      </div>
    ),
    sections: [
      {
        id: "ai-eco-demo",
        title: "欢迎推荐卡、消息操作条与 Mermaid/公式渲染",
        render: () => (
          <div className="flex w-full max-w-[620px] flex-col gap-4">
            <WelcomePrompts
              prompts={[
                { id: "p1", title: "生成多端后台模板", description: "按 @washi/pc 与 @washi/web 输出双布局代码", prompt: "生成后台模板", tag: "PC + Web" },
                { id: "p2", title: "构建 Mini App 点单页", description: "含胶囊导航与 SKU 底部结算条", prompt: "构建点单页", tag: "Mini App" },
              ]}
              onSelect={(item) => toast.success(`已填入指令：${item.title}`)}
            />
            <AutoScrollContainer maxHeightClass="max-h-56" className="w-paper rounded-[12px] p-3.5">
              <StreamingMarkdown
                content={"```mermaid\nflowchart LR\n  Core[@washi/core] --> Web[@washi/web]\n  Web --> PC[@washi/pc]\n  Web --> MiniApp[@washi/mini-app]\n```\n\n$$\n\\text{Radius}_{\\text{control}} = 8\\text{px}, \\quad \\text{Radius}_{\\text{card}} = 14\\text{px}\n$$"}
              />
            </AutoScrollContainer>
            <MessageActions
              contentToCopy="Washi AI 生态结论"
              branchIndex={1}
              branchCount={2}
              onBranchChange={(idx) => toast.info(`切换到第 ${idx} 版回答`)}
              onRegenerate={() => toast.info("正在重新生成回答…")}
            />
          </div>
        ),
        code: `<WelcomePrompts prompts={prompts} onSelect={handleSelect} />
<StreamingMarkdown content={mermaidAndMathMd} />
<MessageActions contentToCopy={text} branchIndex={1} branchCount={2} onRegenerate={...} />`,
      },
    ],
    props: [
      { name: "prompts", type: "WelcomePromptItem[]", defaultVal: "—", desc: "欢迎页快捷提示卡片" },
      { name: "branchIndex / branchCount", type: "number", defaultVal: "1 / 1", desc: "多版本回复分支切换" },
    ],
  },
  {
    id: "pc-workbench",
    name: "PC 桌面工作台 (@washi/pc)",
    category: "platform",
    summary: "面向 Tauri / Electron 桌面软件的窗口标题栏、主活动图标栏、多文档标签页、可调分栏、右键上下文菜单（ContextMenu）与底部状态条。",
    importLine: `import { WindowTitlebar, ActivityRail, WorkbenchTabs, SplitPane, StatusBar, ContextMenu } from "@washi/pc";`,
    miniPreview: () => (
      <div className="flex items-center gap-2 text-[12px] text-fg-secondary">
        <Display className="size-4 text-accent" />
        <span>Titlebar · Rail · SplitPane · ContextMenu</span>
      </div>
    ),
    sections: [
      {
        id: "pc-workbench-demo",
        title: "Tauri / Electron 桌面工作台与右键 ContextMenu 组合",
        render: () => (
          <ContextMenu
            sections={[
              {
                id: "edit",
                title: "工作区操作",
                items: [
                  { id: "copy", label: "复制文件路径", shortcut: "⌘C", onSelect: () => toast.success("已复制路径") },
                  { id: "split", label: "向右拆分编辑器", shortcut: "⌘\\", onSelect: () => toast.info("已拆分分栏") },
                ],
              },
              {
                id: "danger",
                items: [
                  { id: "del", label: "关闭全部标签", tone: "danger", shortcut: "⌘W", onSelect: () => toast.warning("已触发关闭") },
                ],
              },
            ]}
          >
            <div className="w-full">
              <PcWorkbenchDemo />
            </div>
          </ContextMenu>
        ),
        code: `<ContextMenu sections={menuSections}>
  <WindowTitlebar title="Washi Studio" subtitle="v2.0" onSearchClick={openCmd} />
  <ActivityRail items={items} activeId={rail} onChange={setRail} />
  <WorkbenchTabs tabs={tabs} activeId={activeTab} onSelect={setActiveTab} />
  <SplitPane left={tree} right={editor} />
  <StatusBar statusLabel="Tauri IPC 已连接" />
</ContextMenu>`,
      },
    ],
    props: [
      { name: "platform", type: "'macos' | 'windows'", defaultVal: "'macos'", desc: "WindowTitlebar 窗口控制风格" },
      { name: "defaultLeftPercent", type: "number", defaultVal: "34", desc: "SplitPane 初始左侧百分比" },
    ],
  },
  {
    id: "app-mobile-kit",
    name: "移动 App 套件 (@washi/app)",
    category: "platform",
    summary: "Vant / TDesign 风格的 390px 移动外壳、分组列表、左滑操作行、下拉刷新条与结果状态页。",
    importLine: `import { MobileShell, MobileListGroup, SwipeCell, PullToRefresh, ResultView } from "@washi/app";`,
    miniPreview: () => (
      <div className="flex items-center gap-2 text-[12px] text-fg-secondary">
        <Smartphone className="size-4 text-accent" />
        <span>MobileShell · SwipeCell · ResultView</span>
      </div>
    ),
    sections: [
      {
        id: "app-mobile-demo",
        title: "移动 App 原生感控件组合",
        render: () => <AppMobileDemo />,
        code: `<MobileShell title="审批中心" bottomSlot={<BottomTabBar ... />}>
  <PullToRefresh onRefresh={refresh}>
    <SwipeCell title="生产网关灰度扩容" actions={actions} />
    <MobileListGroup title="系统设置" items={items} />
    <ResultView tone="success" title="变更发布已核验" />
  </PullToRefresh>
</MobileShell>`,
      },
    ],
    props: [
      { name: "framed", type: "boolean", defaultVal: "true", desc: "MobileShell 是否包裹 390px 真机框" },
      { name: "actions", type: "SwipeCellAction[]", defaultVal: "—", desc: "SwipeCell 右侧展开动作钮" },
    ],
  },
  {
    id: "mini-app-kit",
    name: "Mini App 套件 (@washi/mini-app)",
    category: "platform",
    summary: "支持 Taro React 19 与纯 WXSS/uni-app（mini-app.css）的双轨 Mini App 套件，内置胶囊导航、金刚区、取餐核销码、SKU 结算条与地区级联选择。",
    importLine: `import { CapsuleNavbar, NoticeBar, GridMenu, PickupCodeCard, SkuActionBar, CascaderPicker, MiniTabBar } from "@washi/mini-app";`,
    miniPreview: () => (
      <div className="w-60">
        <CapsuleNavbar title="鲜序优选" subtitle="Mini App" />
      </div>
    ),
    sections: [
      {
        id: "mini-app-demo",
        title: "Mini App 全链路闭环组件（Taro React + @washi/mini-app/css）",
        render: () => <MiniAppDemo />,
        code: `import "@washi/mini-app/css";
import { CapsuleNavbar, NoticeBar, GridMenu, PickupCodeCard, SkuActionBar, CascaderPicker, MiniTabBar } from "@washi/mini-app";`,
      },
    ],
    props: [
      { name: "columns", type: "4 | 5", defaultVal: "4", desc: "GridMenu 金刚区列数" },
      { name: "code / statusLabel", type: "string", defaultVal: "—", desc: "PickupCodeCard 核销码与状态标签" },
    ],
  },
];

/* ---------- Example Block (HeroUI v3 Double-Bezel Playground) ---------- */

function ExampleBlock({ section }: { section: DocSection }) {
  const [codeOpen, setCodeOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(section.code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const lines = section.code.split("\n");

  return (
    <section id={section.id} className="scroll-mt-6">
      <div className="mb-3">
        <h2 className="text-[15.5px] font-medium tracking-[-0.01em] text-fg">{section.title}</h2>
        {section.description && (
          <p className="mt-1 text-[13px] text-fg-secondary">{section.description}</p>
        )}
      </div>

      {/* Refined Preview Stage + bottom collapsible code */}
      <div className="w-bezel-lg">
        <div className="w-bezel-stage m-1.5 mb-0 flex min-h-[208px] items-center justify-center p-6 sm:p-10">
          {section.render()}
        </div>

        <div className="relative bg-surface px-4 pt-3 pb-3">
          <div className="absolute top-2.5 right-3 z-10">
            <Button variant="ghost" size="xs" iconOnly aria-label="复制代码" onPress={handleCopy}>
              {copied ? <Check className="size-3.5 text-success-fg" /> : <Copy className="size-3.5" />}
            </Button>
          </div>

          <div
            className={cn(
              "overflow-x-auto pr-8 font-mono text-[12px] leading-[20px] text-fg-secondary",
              !codeOpen && "w-code-fade max-h-[68px] overflow-hidden select-none"
            )}
          >
            {lines.map((line, i) => (
              <div key={i} className="flex gap-4 whitespace-pre">
                <span className="w-num w-4 shrink-0 text-right text-fg-muted/55 select-none">
                  {i + 1}
                </span>
                <span>{line}</span>
              </div>
            ))}
          </div>

          <div className="mt-2 flex justify-center">
            <button
              type="button"
              onClick={() => setCodeOpen((v) => !v)}
              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-[6px] border border-border bg-surface-muted px-3 text-[12px] font-medium text-fg-secondary transition-colors hover:border-border-strong hover:text-fg"
            >
              <span>{codeOpen ? "收起代码" : "查看代码"}</span>
              {codeOpen ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Main View ---------- */

export function ComponentDocsView({
  selectedId,
  onSelect,
}: {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  const [catFilter, setCatFilter] = useState<"all" | ComponentCategory>("all");
  const [copiedImport, setCopiedImport] = useState(false);

  const activeDoc = selectedId ? COMPONENT_DOCS.find((c) => c.id === selectedId) : null;

  if (activeDoc) {
    return (
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-6 pb-16 md:px-8">
        <div className="mx-auto flex w-full max-w-[1040px] gap-10">
          {/* Primary reading column */}
          <div className="flex min-w-0 flex-1 flex-col gap-9">
            <div>
              <div className="flex items-center gap-1.5 text-[12px] text-fg-muted">
                <button
                  type="button"
                  onClick={() => onSelect(null)}
                  className="cursor-pointer transition-colors hover:text-fg"
                >
                  组件
                </button>
                <span>/</span>
                <span>{CATEGORY_LABELS[activeDoc.category]}</span>
              </div>

              <h1 className="mt-2 text-[28px] font-medium tracking-[-0.022em] text-fg">
                {activeDoc.name}
              </h1>
              <p className="mt-1.5 max-w-[640px] text-[14px] leading-[22px] text-fg-secondary">
                {activeDoc.summary}
              </p>

              {/* Import snippet */}
              <div className="mt-4 flex items-center justify-between gap-3 rounded-[8px] border border-border bg-surface px-4 py-2.5">
                <code className="truncate font-mono text-[12.5px] text-fg">{activeDoc.importLine}</code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(activeDoc.importLine).catch(() => {});
                    setCopiedImport(true);
                    window.setTimeout(() => setCopiedImport(false), 1500);
                  }}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[6px] border border-border bg-surface-muted px-2.5 py-1 text-[12px] text-fg-secondary transition-colors hover:text-fg"
                >
                  {copiedImport ? <Check className="size-3.5 text-success-fg" /> : <Copy className="size-3.5" />}
                  <span>{copiedImport ? "已复制" : "复制"}</span>
                </button>
              </div>
            </div>

            {activeDoc.sections.map((sec) => (
              <ExampleBlock key={`${activeDoc.id}-${sec.id}`} section={sec} />
            ))}

            {/* Props API Table */}
            <section id="api" className="scroll-mt-6">
              <h2 className="mb-3 text-[15.5px] font-medium tracking-[-0.012em] text-fg">API</h2>
              <DataTable
                rows={activeDoc.props}
                getRowId={(r) => r.name}
                columns={[
                  {
                    key: "name",
                    header: "属性",
                    render: (r) => <span className="font-mono text-[12.5px] font-medium text-fg">{r.name}</span>,
                  },
                  {
                    key: "type",
                    header: "类型",
                    render: (r) => <span className="font-mono text-[12px] text-fg-secondary">{r.type}</span>,
                  },
                  {
                    key: "defaultVal",
                    header: "默认",
                    render: (r) => <span className="font-mono text-[12px] text-fg-muted">{r.defaultVal}</span>,
                  },
                  {
                    key: "desc",
                    header: "说明",
                    render: (r) => <span className="text-[12.5px] text-fg-secondary">{r.desc}</span>,
                  },
                ]}
              />
            </section>
          </div>

          {/* Right sticky TOC on wide desktop */}
          <aside className="hidden w-40 shrink-0 xl:block">
            <div className="sticky top-6 flex flex-col gap-1.5 border-l border-separator pl-4">
              <div className="pb-1 text-[12px] font-medium text-fg">本页目录</div>
              {activeDoc.sections.map((sec) => (
                <a
                  key={sec.id}
                  href={`#${sec.id}`}
                  className="py-0.5 text-[12.5px] text-fg-muted transition-colors hover:text-fg"
                >
                  {sec.title}
                </a>
              ))}
              <a
                href="#api"
                className="py-0.5 text-[12.5px] text-fg-muted transition-colors hover:text-fg"
              >
                API
              </a>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  /* ---------- HeroUI v3 Double-Bezel Grouped Overview ---------- */
  const groups = catFilter === "all" ? CATEGORY_ORDER : [catFilter];

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-6 pb-16 md:px-8">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-[26px] font-medium tracking-[-0.02em] text-fg">组件</h1>
            <p className="mt-1.5 text-[14px] text-fg-secondary">
              {COMPONENT_DOCS.length} 组 React 组件，覆盖基础控件、表单、数据展示和 AI 交互。
            </p>
          </div>

          <Segment
            size="sm"
            ariaLabel="组件分类"
            value={catFilter}
            onChange={setCatFilter}
            options={[
              { value: "all", label: "全部" },
              { value: "basic", label: "基础" },
              { value: "form", label: "表单" },
              { value: "feedback", label: "反馈" },
              { value: "data", label: "数据" },
              { value: "ai", label: "AI" },
              { value: "platform", label: "多端模组" },
            ]}
          />
        </div>

        <div className="flex flex-col gap-10">
          {groups.map((cat) => {
            const items = COMPONENT_DOCS.filter((c) => c.category === cat);
            return (
              <section key={cat}>
                <div className="mb-3.5 flex items-baseline gap-2">
                  <h2 className="text-[14.5px] font-medium text-fg">{CATEGORY_LABELS[cat]}</h2>
                  <span className="w-num text-[12px] text-fg-muted">{items.length}</span>
                </div>

                <div className="grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => onSelect(item.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelect(item.id);
                        }
                      }}
                      className="group flex cursor-pointer flex-col text-left"
                    >
                      <div className="w-bezel transition-shadow duration-[var(--w-dur-fast)] group-hover:shadow-raised">
                        <div className="w-bezel-stage m-1.5 mb-0 flex h-44 items-center justify-center overflow-hidden p-5">
                          <div className="pointer-events-none flex items-center justify-center">
                            {item.miniPreview()}
                          </div>
                        </div>
                        <div className="flex items-center justify-between bg-surface px-4 py-3">
                          <span className="text-[13.5px] font-medium text-fg transition-colors group-hover:text-accent">
                            {item.name}
                          </span>
                          <span className="text-[11px] text-fg-muted">{CATEGORY_LABELS[item.category]}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
