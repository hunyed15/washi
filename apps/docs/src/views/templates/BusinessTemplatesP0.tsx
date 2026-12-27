import { useState, type ReactNode } from "react";
import {
  ArrowRight,
  Bell,
  Calendar,
  ChartColumn,
  Check,
  Comment,
  Envelope,
  FileText,
  Folder,
  House,
  Lock,
  Person,
  PersonPlus,
  Persons,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Thunderbolt,
} from "@gravity-ui/icons";
import {
  Avatar,
  Button,
  Card,
  Checkbox,
  Chip,
  DataTable,
  Dialog,
  Drawer,
  Input,
  KanbanBoard,
  KpiCard,
  Segment,
  Select,
  Switch,
  Textarea,
  cn,
  toast,
} from "@washi/web";
import { BrandTile, EnterpriseShell, MetricTile } from "./TemplateChrome";

/** Shared 390px phone / WeChat MiniProgram frame so mobile templates render faithfully */
function MobileDeviceFrame({
  appName,
  miniProgram = false,
  bottomTabs,
  activeTab,
  onTabChange,
  children,
}: {
  appName: string;
  miniProgram?: boolean;
  bottomTabs: Array<{ id: string; label: string; icon: ReactNode; badge?: number }>;
  activeTab: string;
  onTabChange: (id: string) => void;
  children: ReactNode;
}) {
  return (
    <div className="flex h-full min-h-0 w-full items-center justify-center bg-canvas p-4">
      <div className="flex h-full max-h-[680px] w-full max-w-[388px] flex-col overflow-hidden rounded-[22px] border border-border-strong bg-surface shadow-studio">
        {/* Status Bar + MiniProgram Capsule / App Title Bar */}
        <div className="flex shrink-0 flex-col border-b border-border bg-surface px-4 pt-2 pb-2.5">
          <div className="flex items-center justify-between font-mono text-[10.5px] font-medium text-fg-muted">
            <span>14:20</span>
            <span>5G · 92%</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between">
            <span className="text-[14.5px] font-semibold text-fg">{appName}</span>
            {miniProgram ? (
              <div className="inline-flex h-6 items-center gap-2 rounded-full border border-border-strong bg-surface-muted px-2.5 text-[11px] font-bold text-fg">
                <span>•••</span>
                <span className="h-3 w-[1px] bg-border-strong" />
                <span className="flex size-3 items-center justify-center rounded-full border border-fg">
                  <span className="size-1 rounded-full bg-fg" />
                </span>
              </div>
            ) : (
              <Bell className="size-4 text-fg-secondary" />
            )}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 overflow-y-auto bg-canvas p-3.5">{children}</div>

        {/* Mobile Bottom TabBar */}
        <nav className="grid shrink-0 grid-cols-3 border-t border-border bg-surface px-2 py-1.5">
          {bottomTabs.map((t) => {
            const active = t.id === activeTab;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onTabChange(t.id)}
                className={cn(
                  "relative flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[6px] py-1 text-[11px] transition-colors",
                  active ? "font-semibold text-accent" : "text-fg-muted hover:text-fg"
                )}
              >
                <span className="[&_svg]:size-4">{t.icon}</span>
                <span>{t.label}</span>
                {t.badge !== undefined && t.badge > 0 && (
                  <span className="absolute top-0.5 right-6 flex size-4 items-center justify-center rounded-full bg-danger text-[9.5px] font-semibold text-accent-fg">
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

/* ==================== P0-1. cloud-portal: 千帆智算云官网与定价 ==================== */
export function CloudPortalView() {
  const [capTab, setCapTab] = useState<"infer" | "compute" | "rag">("infer");
  const [billing, setBilling] = useState<"monthly" | "yearly">("yearly");
  const [consultOpen, setConsultOpen] = useState(false);

  const capabilities = {
    infer: {
      badge: "全栈大模型推理",
      title: "毫秒级首字响应，支持千亿参数并发调度",
      points: ["兼容 OpenAI 与 Anthropic 标准协议", "智能路由自动切换高可用推理节点", "单集群支持 10万+ QPS 弹性扩缩"],
    },
    compute: {
      badge: "异构智算底座",
      title: "万卡级 RoCE 高速互联，训练效率提升 35%",
      points: ["GPU / NPU 混部池化与秒级抢占回收", "RDMA 零拷贝存储直连对象集群", "可视化拓扑监控与自动断点续训"],
    },
    rag: {
      badge: "企业知识引擎",
      title: "多模态解析 + 权限隔离的企业级 RAG 底座",
      points: ["PDF / 表格 / 图纸自动结构化切片", "行级 RBAC 文档权限与审计追溯", "内置向量重排与幻觉拦截护栏"],
    },
  }[capTab];

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas text-fg">
      {/* Enterprise Portal Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1120px] items-center justify-between gap-4 px-5">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <BrandTile letter="千" tone="accent" />
              <span className="text-[15px] font-semibold tracking-[-0.015em] text-fg">千帆智算云</span>
            </div>
            <nav className="hidden items-center gap-5 text-[13px] font-medium text-fg-secondary md:flex">
              <span className="text-fg">产品矩阵</span>
              <span>行业方案</span>
              <span>定价</span>
              <span>开发者文档</span>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="xs" onPress={() => setConsultOpen(true)}>预约演示</Button>
            <Button variant="ink" size="xs" onPress={() => toast.success("已进入控制台免费试用")}>免费体验</Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="border-b border-border bg-surface px-5 py-10">
        <div className="mx-auto grid max-w-[1120px] grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Chip tone="accent" size="xs">新一代 AI 原生云基础设施</Chip>
            <h1 className="mt-3 text-[32px] font-medium leading-[1.18] tracking-[-0.025em] text-fg sm:text-[38px]">
              全栈可控的企业级智能云平台
            </h1>
            <p className="mt-3 max-w-[540px] text-[14.5px] leading-[23px] text-fg-secondary">
              从异构算力调度、模型精调托管到行业 Agent 工作台，以 99.99% 可用性与金融级安全合规能力交付生产。
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Button variant="ink" size="md" onPress={() => toast.success("已开通 1000 万免费推理额度")}>
                <span>立即开通控制台</span>
                <ArrowRight className="size-4" />
              </Button>
              <Button variant="secondary" size="md" onPress={() => setConsultOpen(true)}>
                架构师咨询
              </Button>
            </div>
          </div>

          <Card elevation="paper" className="lg:col-span-5">
            <div className="flex items-center justify-between border-b border-border pb-2.5">
              <span className="text-[12.5px] font-semibold text-fg">全球算力枢纽实时运行态</span>
              <Chip tone="success" size="xs">SLA 99.99%</Chip>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <MetricTile label="集群推理延迟" value="18 ms" delta="ap-east" tone="accent" />
              <MetricTile label="服务企业客户" value="12,800+" delta="+24% YoY" tone="success" />
            </div>
          </Card>
        </div>
      </section>

      {/* Core Capability Switcher + Solutions */}
      <section className="mx-auto flex max-w-[1120px] flex-col gap-8 px-5 py-8">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[20px] font-semibold text-fg">核心平台能力</h2>
            <Segment
              size="sm"
              value={capTab}
              onChange={setCapTab}
              options={[
                { value: "infer", label: "大模型推理" },
                { value: "compute", label: "算力调度" },
                { value: "rag", label: "企业知识库" },
              ]}
            />
          </div>

          <Card elevation="paper">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
              <div className="md:col-span-7">
                <Chip tone="accent" size="xs">{capabilities.badge}</Chip>
                <h3 className="mt-2 text-[18px] font-semibold text-fg">{capabilities.title}</h3>
                <ul className="mt-3 flex flex-col gap-2 text-[13px] text-fg-secondary">
                  {capabilities.points.map((pt) => (
                    <li key={pt} className="flex items-center gap-2">
                      <Check className="size-3.5 shrink-0 text-accent" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-col justify-between rounded-[8px] border border-border bg-surface-muted/50 p-4 md:col-span-5">
                <div className="font-mono text-[11.5px] text-fg-muted">PRODUCTION METRICS</div>
                <div className="my-3 text-[26px] font-semibold tracking-[-0.02em] text-fg">99.995%</div>
                <Button variant="secondary" size="xs" onPress={() => toast.info(`查看 ${capabilities.badge} 白皮书`)}>
                  查看技术架构图
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* 3-Tier Pricing */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[20px] font-semibold text-fg">透明计费方案</h2>
              <p className="text-[12.5px] text-fg-secondary">按需弹性扩容，无隐藏网关流量费</p>
            </div>
            <Segment
              size="xs"
              value={billing}
              onChange={setBilling}
              options={[
                { value: "monthly", label: "按月付费" },
                { value: "yearly", label: "年付 8 折" },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              { name: "标准开发版", price: billing === "yearly" ? "¥0" : "¥0", desc: "个人验证与原型接入", cta: "免费开通", primary: false, feats: ["每月 100 万 Token", "基础监控面板", "社区工单支持"] },
              { name: "企业专业版", price: billing === "yearly" ? "¥1,599" : "¥1,999", desc: "高并发生产与团队协作", cta: "立即订阅", primary: true, feats: ["无限项目与 RBAC 席位", "99.99% SLA 保障", "专享低延迟推理路由"] },
              { name: "专属私有云", price: "定制报价", desc: "金融政务与本地集群部署", cta: "联系商务", primary: false, feats: ["物理隔离算力池", "国密与审计全合规", "7×24 现场驻场支持"] },
            ].map((tier) => (
              <Card key={tier.name} elevation="paper" className={cn(tier.primary && "border-accent")}>
                <div className="flex items-center justify-between">
                  <span className="text-[14.5px] font-semibold text-fg">{tier.name}</span>
                  {tier.primary && <Chip tone="accent" size="xs">推荐</Chip>}
                </div>
                <div className="w-num mt-2 text-[26px] font-semibold text-fg">{tier.price}</div>
                <p className="text-[12px] text-fg-muted">{tier.desc}</p>
                <div className="my-3 flex flex-col gap-1.5 border-t border-separator pt-3 text-[12.5px] text-fg-secondary">
                  {tier.feats.map((f) => (
                    <div key={f} className="flex items-center gap-1.5">
                      <Check className="size-3.5 text-success-fg" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
                <Button variant={tier.primary ? "primary" : "secondary"} size="sm" className="w-full" onPress={() => setConsultOpen(true)}>
                  {tier.cta}
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Enterprise Dark Footer */}
      <footer className="bg-fg px-5 py-8 text-surface">
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-4 text-[12px] opacity-85">
          <span>千帆智算云 · 企业级全栈 AI 基础设施</span>
          <span>ISO 27001 · SOC2 Type II · 等保三级认证</span>
        </div>
      </footer>

      <Dialog
        open={consultOpen}
        onClose={() => setConsultOpen(false)}
        title="预约方案架构师演示"
        footer={<Button variant="primary" onPress={() => { setConsultOpen(false); toast.success("预约申请已提交，顾问将在 2 小时内联系"); }}>提交预约</Button>}
      >
        <div className="flex flex-col gap-3">
          <Input label="企业邮箱" placeholder="name@company.com" />
          <Input label="预计并发规模 / 算力需求" placeholder="如：8x H100 推理集群" />
        </div>
      </Dialog>
    </div>
  );
}

/* ==================== P0-2. crm-pipeline: Horizon CRM 销售管道 ==================== */
interface DealRow {
  id: string;
  company: string;
  contact: string;
  stage: "初步接洽" | "方案报价" | "商务谈判";
  amount: string;
  owner: string;
  prob: string;
  lastTouch: string;
}

const CRM_DEALS: DealRow[] = [
  { id: "dl1", company: "星辰数科（华东金融）", contact: "陈志明 · CTO", stage: "商务谈判", amount: "¥480,000", owner: "周予安", prob: "85%", lastTouch: "今天 11:20" },
  { id: "dl2", company: "云脉物流科技", contact: "林静 · 研发VP", stage: "方案报价", amount: "¥260,000", owner: "林知遥", prob: "60%", lastTouch: "昨天 16:40" },
  { id: "dl3", company: "远景能源装备", contact: "王海 · 信息总监", stage: "初步接洽", amount: "¥620,000", owner: "陈思远", prob: "35%", lastTouch: "3 天前" },
  { id: "dl4", company: "瑞安新零售集团", contact: "赵敏 · 架构师", stage: "商务谈判", amount: "¥195,000", owner: "周予安", prob: "90%", lastTouch: "今天 09:05" },
];

export function CrmPipelineView() {
  const [nav, setNav] = useState("pipeline");
  const [mode, setMode] = useState<"board" | "table">("board");
  const [drawerDeal, setDrawerDeal] = useState<DealRow | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  return (
    <EnterpriseShell
      brand={<BrandTile letter="H" tone="accent" />}
      brandSub="Horizon CRM"
      headerLeft={<span className="text-[12.5px] text-fg-secondary">Q4 企业大客户管道</span>}
      headerRight={
        <div className="flex items-center gap-2">
          <Segment
            size="xs"
            value={mode}
            onChange={setMode}
            options={[
              { value: "board", label: "看板视图" },
              { value: "table", label: "列表视图" },
            ]}
          />
          <Button variant="primary" size="xs" onPress={() => toast.success("已打开新建商机表单")}>
            <Plus className="size-3.5" />
            <span>新建商机</span>
          </Button>
        </div>
      }
      activeNav={nav}
      onNavChange={setNav}
      sidebarItems={[
        { id: "pipeline", label: "销售管道", group: "CRM", icon: <ChartColumn />, badge: CRM_DEALS.length },
        { id: "accounts", label: "客户档案", group: "CRM", icon: <Persons /> },
        { id: "activities", label: "跟进日程", group: "CRM", icon: <Calendar /> },
      ]}
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <KpiCard compact label="管道总金额" value="¥1.55M" trend={{ value: "22%", direction: "up" }} tone="accent" />
          <KpiCard compact label="本月预计回款" value="¥675,000" tone="success" />
          <KpiCard compact label="线索转化率" value="31.4%" trend={{ value: "4.2%", direction: "up" }} />
          <KpiCard compact label="平均成单周期" value="28 天" footnote="较上季缩短 5 天" />
        </div>

        {mode === "board" ? (
          <KanbanBoard
            onTaskClick={(taskId) => {
              const found = CRM_DEALS.find((d) => d.id === taskId);
              if (found) setDrawerDeal(found);
            }}
            columns={(["初步接洽", "方案报价", "商务谈判"] as const).map((st) => ({
              id: st,
              title: st,
              tasks: CRM_DEALS.filter((d) => d.stage === st).map((d) => ({
                id: d.id,
                title: d.company,
                description: `${d.contact} · 预计 ${d.amount}`,
                tag: `赢单率 ${d.prob}`,
                assignee: d.owner,
                assigneeTone: st === "商务谈判" ? "success" : "accent",
              })),
            }))}
          />
        ) : (
          <DataTable
            rows={CRM_DEALS}
            getRowId={(r) => r.id}
            columns={[
              { key: "company", header: "客户名称", render: (r) => <span className="font-medium">{r.company}</span> },
              { key: "contact", header: "关键决策人", render: (r) => <span className="text-fg-secondary">{r.contact}</span> },
              { key: "stage", header: "阶段", render: (r) => <Chip tone="accent" size="xs">{r.stage}</Chip> },
              { key: "amount", header: "商机金额", align: "right", render: (r) => <span className="w-num font-mono font-semibold">{r.amount}</span> },
              { key: "op", header: "操作", align: "right", render: (r) => <Button variant="secondary" size="xs" onPress={() => setDrawerDeal(r)}>跟进</Button> },
            ]}
          />
        )}
      </div>

      <Drawer
        open={Boolean(drawerDeal)}
        onClose={() => setDrawerDeal(null)}
        title={drawerDeal?.company ?? ""}
        description={drawerDeal ? `${drawerDeal.contact} · ${drawerDeal.amount}` : undefined}
        footer={
          <Button
            variant="primary"
            size="sm"
            onPress={() => {
              setNoteDraft("");
              setDrawerDeal(null);
              toast.success("已记录客户跟进纪要");
            }}
          >
            保存跟进记录
          </Button>
        }
      >
        {drawerDeal && (
          <div className="flex flex-col gap-3">
            <div className="rounded-[8px] border border-border bg-surface-muted/40 p-3 text-[12.5px]">
              <div>当前阶段：<strong className="text-fg">{drawerDeal.stage}</strong>（赢单概率 {drawerDeal.prob}）</div>
              <div className="mt-1 text-fg-muted">最近联系：{drawerDeal.lastTouch}</div>
            </div>
            <Textarea label="新增沟通纪要" placeholder="记录商务谈判关键条款或客户诉求…" value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} />
          </div>
        )}
      </Drawer>
    </EnterpriseShell>
  );
}

/* ==================== P0-3. rbac-admin: ShieldAuth 权限与安全中心 ==================== */
export function RbacAdminView() {
  const [nav, setNav] = useState<"members" | "roles" | "keys" | "audit">("roles");
  const [inviteOpen, setInviteOpen] = useState(false);
  const [matrix, setMatrix] = useState([
    { perm: "控制台与监控只读", admin: true, dev: true, viewer: true },
    { perm: "创建 / 回滚生产发布", admin: true, dev: true, viewer: false },
    { perm: "管理 API Keys 与密钥", admin: true, dev: false, viewer: false },
    { perm: "变更组织账单与席位", admin: true, dev: false, viewer: false },
  ]);

  const toggleCell = (idx: number, role: "admin" | "dev" | "viewer") => {
    setMatrix((prev) => prev.map((r, i) => (i === idx ? { ...r, [role]: !r[role] } : r)));
  };

  return (
    <EnterpriseShell
      brand={<BrandTile letter="S" tone="ink" />}
      brandSub="ShieldAuth"
      headerLeft={<span className="text-[12.5px] text-fg-secondary">多租户组织与 RBAC 安全中心</span>}
      headerRight={
        <Button variant="primary" size="xs" onPress={() => setInviteOpen(true)}>
          <PersonPlus className="size-3.5" />
          <span>邀请成员</span>
        </Button>
      }
      activeNav={nav}
      onNavChange={(id) => setNav(id as typeof nav)}
      sidebarItems={[
        { id: "members", label: "组织成员", group: "访问控制", icon: <Persons />, badge: 24 },
        { id: "roles", label: "角色权限矩阵", group: "访问控制", icon: <ShieldCheck /> },
        { id: "keys", label: "API Keys", group: "开发者凭证", icon: <Lock />, badge: 5 },
        { id: "audit", label: "安全审计日志", group: "合规", icon: <FileText /> },
      ]}
    >
      <div className="flex flex-col gap-4 p-5">
        {nav === "roles" && (
          <Card elevation="paper" padding="none">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div>
                <h2 className="text-[14.5px] font-semibold text-fg">角色权限矩阵（RBAC）</h2>
                <p className="text-[12px] text-fg-muted">勾选即实时生效，关键权限变更将写入审计日志</p>
              </div>
              <Button variant="secondary" size="xs" onPress={() => toast.success("权限矩阵已下发全集群")}>发布策略</Button>
            </div>
            <div className="divide-y divide-separator">
              <div className="grid grid-cols-12 bg-surface-muted/60 px-4 py-2 text-[12px] font-semibold text-fg-secondary">
                <span className="col-span-6">权限点</span>
                <span className="col-span-2 text-center">管理员</span>
                <span className="col-span-2 text-center">研发工程师</span>
                <span className="col-span-2 text-center">只读访客</span>
              </div>
              {matrix.map((row, idx) => (
                <div key={row.perm} className="grid grid-cols-12 items-center px-4 py-3 text-[13px]">
                  <span className="col-span-6 font-medium text-fg">{row.perm}</span>
                  <div className="col-span-2 flex justify-center">
                    <Checkbox checked={row.admin} onChange={() => toggleCell(idx, "admin")} />
                  </div>
                  <div className="col-span-2 flex justify-center">
                    <Checkbox checked={row.dev} onChange={() => toggleCell(idx, "dev")} />
                  </div>
                  <div className="col-span-2 flex justify-center">
                    <Checkbox checked={row.viewer} onChange={() => toggleCell(idx, "viewer")} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {nav === "members" && (
          <DataTable
            rows={[
              { id: "m1", name: "周予安", email: "zhou@acme.cn", role: "Owner", mfa: "硬件密钥" },
              { id: "m2", name: "林知遥", email: "lin@acme.cn", role: "Developer", mfa: "TOTP" },
              { id: "m3", name: "陈思远", email: "chen@acme.cn", role: "SRE", mfa: "TOTP" },
            ]}
            getRowId={(r) => r.id}
            columns={[
              { key: "name", header: "成员", render: (r) => <span className="font-medium">{r.name}</span> },
              { key: "email", header: "企业邮箱", render: (r) => <span className="font-mono text-[12px]">{r.email}</span> },
              { key: "role", header: "角色", render: (r) => <Chip tone="accent" size="xs">{r.role}</Chip> },
              { key: "mfa", header: "双因素认证", align: "right", render: (r) => <Chip tone="success" size="xs">{r.mfa}</Chip> },
            ]}
          />
        )}

        {nav === "keys" && (
          <DataTable
            rows={[
              { id: "k1", name: "ci-cd-deployer", prefix: "sk_live_89a1…", scope: "deployments:write", lastUsed: "4 分钟前" },
              { id: "k2", name: "telemetry-reader", prefix: "sk_live_4c02…", scope: "metrics:read", lastUsed: "今天 10:12" },
            ]}
            getRowId={(r) => r.id}
            columns={[
              { key: "name", header: "凭证名称", render: (r) => <span className="font-medium">{r.name}</span> },
              { key: "prefix", header: "Token 前缀", render: (r) => <span className="font-mono text-[12px]">{r.prefix}</span> },
              { key: "scope", header: "作用域", render: (r) => <Chip tone="neutral" size="xs">{r.scope}</Chip> },
              { key: "lastUsed", header: "最近使用", align: "right", render: (r) => <span className="text-[12px] text-fg-muted">{r.lastUsed}</span> },
            ]}
          />
        )}

        {nav === "audit" && (
          <DataTable
            rows={[
              { id: "au1", actor: "zhou@acme.cn", action: "role.policy.updated", ip: "10.24.18.9", time: "14:15:22" },
              { id: "au2", actor: "lin@acme.cn", action: "apikey.created", ip: "10.24.19.44", time: "11:02:09" },
            ]}
            getRowId={(r) => r.id}
            columns={[
              { key: "actor", header: "操作者", render: (r) => <span className="font-mono text-[12px]">{r.actor}</span> },
              { key: "action", header: "事件类型", render: (r) => <Chip tone="accent" size="xs">{r.action}</Chip> },
              { key: "ip", header: "来源 IP", render: (r) => <span className="font-mono text-[12px] text-fg-muted">{r.ip}</span> },
              { key: "time", header: "时间", align: "right", render: (r) => <span className="w-num font-mono text-[12px]">{r.time}</span> },
            ]}
          />
        )}
      </div>

      <Dialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="邀请团队成员"
        footer={<Button variant="primary" onPress={() => { setInviteOpen(false); toast.success("邀请邮件已发送"); }}>发送邀请</Button>}
      >
        <div className="flex flex-col gap-3">
          <Input label="工作邮箱" placeholder="colleague@company.com" />
          <Select
            label="初始角色"
            value="dev"
            onChange={() => {}}
            options={[
              { value: "admin", label: "管理员" },
              { value: "dev", label: "研发工程师" },
              { value: "viewer", label: "只读访客" },
            ]}
          />
        </div>
      </Dialog>
    </EnterpriseShell>
  );
}

/* ==================== P0-4. mail-client: Dispatch 三栏邮箱客户端 ==================== */
const MAIL_THREADS = [
  {
    id: "ml1",
    from: "林知遥",
    email: "lin@relay.cloud",
    subject: "Re: Washi 2.0 大厂发丝边框设计令牌验收",
    snippet: "已合并 tokens.ts 到主干，移动端 390px 实机截屏无横向溢出…",
    time: "14:08",
    unread: true,
    body: "Hi 团队，\n\n我已经将新的 6px 控件圆角与 1px 冷灰发丝边框令牌合并进主仓库，所有 49 套模板均通过了 Check 与 Playwright 验证。\n\n请大家在今天下班前确认首页 Hero 文案。",
  },
  {
    id: "ml2",
    from: "千帆云账单中心",
    email: "billing@qianfan.cloud",
    subject: "2026 年 12 月生产集群结算电子发票已生成",
    snippet: "本月 GPU 推理集群合计 ¥18,420.00，已自动扣款并附 PDF…",
    time: "10:42",
    unread: true,
    body: "您好，您账户下的华东推理集群 12 月结算账单已出账，明细及增值税电子普通发票可在财务控制台下载。",
  },
  {
    id: "ml3",
    from: "陈思远",
    email: "chen@aster.ai",
    subject: "周四下午架构评审议程更新",
    snippet: "新增 Agent 审批卡片超时策略讨论与数据库迁移检查…",
    time: "昨天",
    unread: false,
    body: "明天的架构评审增加了 Agent ToolCall 权限降级策略，请提前审阅附带的 RFC 草案。",
  },
];

export function DispatchMailView() {
  const [folder, setFolder] = useState("inbox");
  const [selectedId, setSelectedId] = useState("ml1");
  const [reply, setReply] = useState("");
  const [query, setQuery] = useState("");

  const list = MAIL_THREADS.filter(
    (m) => !query.trim() || m.subject.toLowerCase().includes(query.trim().toLowerCase()) || m.from.includes(query.trim())
  );
  const current = MAIL_THREADS.find((m) => m.id === selectedId) ?? MAIL_THREADS[0];

  return (
    <EnterpriseShell
      brand={<BrandTile letter="D" tone="accent" />}
      brandSub="Dispatch Mail"
      searchValue={query}
      onSearchChange={setQuery}
      searchPlaceholder="搜索发件人或邮件主题…"
      headerRight={
        <Button variant="primary" size="xs" onPress={() => toast.info("已打开新邮件编辑器")}>
          <Plus className="size-3.5" />
          <span>写邮件</span>
        </Button>
      }
      activeNav={folder}
      onNavChange={setFolder}
      sidebarWidth="w-[184px]"
      sidebarItems={[
        { id: "inbox", label: "收件箱", group: "邮件夹", icon: <Envelope />, badge: 2 },
        { id: "starred", label: "已加星标", group: "邮件夹", icon: <Star /> },
        { id: "sent", label: "已发送", group: "邮件夹", icon: <Folder /> },
      ]}
    >
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
        {/* Middle Mail List */}
        <div className="divide-y divide-separator border-b border-border bg-surface lg:col-span-5 lg:border-r lg:border-b-0">
          {list.map((m) => {
            const active = m.id === current.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedId(m.id)}
                className={cn(
                  "flex w-full cursor-pointer flex-col gap-1 px-4 py-3.5 text-left transition-colors",
                  active ? "border-l-[3px] border-l-accent bg-accent-soft/50" : "hover:bg-surface-muted/50"
                )}
              >
                <div className="flex items-center justify-between text-[12px]">
                  <span className="flex items-center gap-1.5 font-semibold text-fg">
                    {m.unread && <span className="size-1.5 rounded-full bg-accent" />}
                    {m.from}
                  </span>
                  <span className="w-num font-mono text-[11px] text-fg-muted">{m.time}</span>
                </div>
                <div className="truncate text-[13px] font-medium text-fg">{m.subject}</div>
                <div className="line-clamp-1 text-[12px] text-fg-muted">{m.snippet}</div>
              </button>
            );
          })}
        </div>

        {/* Right Mail Reader + Quick Reply */}
        <div className="flex flex-col justify-between gap-4 bg-canvas p-5 lg:col-span-7">
          <Card elevation="paper">
            <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
              <div>
                <h2 className="text-[16px] font-semibold text-fg">{current.subject}</h2>
                <div className="mt-1 text-[12px] text-fg-muted">
                  发件人：<span className="font-medium text-fg">{current.from}</span> &lt;{current.email}&gt; · {current.time}
                </div>
              </div>
              <Chip tone="neutral" size="xs">收件箱</Chip>
            </div>
            <div className="mt-4 whitespace-pre-wrap text-[13.5px] leading-[22px] text-fg-secondary">
              {current.body}
            </div>
          </Card>

          <Card elevation="paper">
            <Textarea
              label={`快速回复 ${current.from}`}
              rows={3}
              placeholder="输入回复内容…"
              value={reply}
              onChange={(e) => setReply(e.target.value)}
            />
            <div className="mt-3 flex justify-end gap-2">
              <Button variant="secondary" size="xs" onPress={() => toast.info("已转发给团队成员")}>转发</Button>
              <Button
                variant="primary"
                size="xs"
                onPress={() => {
                  setReply("");
                  toast.success(`已发送回复给 ${current.from}`);
                }}
              >
                发送回复
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </EnterpriseShell>
  );
}

/* ==================== P0-5. mini-retail: 鲜序优选 · 微信小程序零售点单 ==================== */
const MINI_GOODS = [
  { id: "g1", name: "高山冷萃茉莉绿茶", spec: "500ml · 少冰", price: 18, cat: "茶饮" },
  { id: "g2", name: "丹东九九红颜草莓盒", spec: "500g 精选大果", price: 39, cat: "鲜果" },
  { id: "g3", name: "全麦火鸡牛油果轻食碗", spec: "420g · 低卡", price: 32, cat: "轻食" },
];

export function MiniRetailView() {
  const [tab, setTab] = useState<"home" | "cart" | "orders">("home");
  const [cart, setCart] = useState<Record<string, number>>({ g1: 1, g2: 1 });
  const [cat, setCat] = useState<"全部" | "茶饮" | "鲜果" | "轻食">("全部");

  const totalCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const totalPrice = MINI_GOODS.reduce((sum, g) => sum + (cart[g.id] ?? 0) * g.price, 0);

  return (
    <MobileDeviceFrame
      appName="鲜序优选 · 门店点单"
      miniProgram
      activeTab={tab}
      onTabChange={(id) => setTab(id as typeof tab)}
      bottomTabs={[
        { id: "home", label: "点单", icon: <House /> },
        { id: "cart", label: "购物袋", icon: <ShoppingBag />, badge: totalCount },
        { id: "orders", label: "订单", icon: <FileText /> },
      ]}
    >
      {tab === "home" && (
        <div className="flex flex-col gap-3">
          <div className="rounded-[8px] border border-border bg-surface p-3">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-semibold text-fg">中关村软件园二期店</span>
              <Chip tone="success" size="xs">自提免排队</Chip>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-2 text-center text-[11px] font-medium text-fg-secondary">
              {["时令鲜果", "现制茶饮", "轻食餐盒", "企业团购"].map((k) => (
                <div key={k} className="rounded-[6px] border border-border bg-surface-muted/50 py-2">{k}</div>
              ))}
            </div>
          </div>

          <Segment
            size="xs"
            value={cat}
            onChange={setCat}
            options={[
              { value: "全部", label: "全部" },
              { value: "茶饮", label: "茶饮" },
              { value: "鲜果", label: "鲜果" },
              { value: "轻食", label: "轻食" },
            ]}
          />

          <div className="flex flex-col gap-2">
            {MINI_GOODS.filter((g) => cat === "全部" || g.cat === cat).map((g) => (
              <div key={g.id} className="flex items-center justify-between rounded-[8px] border border-border bg-surface p-3">
                <div>
                  <div className="text-[13px] font-semibold text-fg">{g.name}</div>
                  <div className="text-[11.5px] text-fg-muted">{g.spec}</div>
                  <div className="w-num mt-1 font-mono text-[13.5px] font-bold text-accent">¥{g.price}</div>
                </div>
                <div className="flex items-center gap-1.5">
                  {(cart[g.id] ?? 0) > 0 && (
                    <>
                      <Button variant="secondary" size="xs" onPress={() => setCart((c) => ({ ...c, [g.id]: Math.max(0, (c[g.id] ?? 0) - 1) }))}>-</Button>
                      <span className="w-num w-5 text-center font-mono text-[12px] font-semibold">{cart[g.id]}</span>
                    </>
                  )}
                  <Button variant="primary" size="xs" onPress={() => setCart((c) => ({ ...c, [g.id]: (c[g.id] ?? 0) + 1 }))}>+</Button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between rounded-[8px] bg-fg px-3.5 py-2.5 text-surface">
            <div>
              <div className="text-[11px] opacity-75">已选 {totalCount} 件</div>
              <div className="w-num font-mono text-[15px] font-bold">¥{totalPrice}</div>
            </div>
            <Button variant="primary" size="xs" onPress={() => { setTab("orders"); toast.success("Mini App 下单成功，取餐码 A042"); }}>
              去结算
            </Button>
          </div>
        </div>
      )}

      {tab === "cart" && (
        <div className="flex flex-col gap-3">
          <div className="text-[13px] font-semibold text-fg">当前购物袋 ({totalCount})</div>
          {MINI_GOODS.filter((g) => (cart[g.id] ?? 0) > 0).map((g) => (
            <div key={g.id} className="flex items-center justify-between rounded-[8px] border border-border bg-surface p-3 text-[13px]">
              <span>{g.name} × {cart[g.id]}</span>
              <span className="w-num font-mono font-semibold">¥{g.price * (cart[g.id] ?? 0)}</span>
            </div>
          ))}
          <Button variant="primary" size="sm" onPress={() => { setTab("orders"); toast.success("支付成功，已生成取餐码"); }}>
            微信支付 ¥{totalPrice}
          </Button>
        </div>
      )}

      {tab === "orders" && (
        <div className="flex flex-col gap-3">
          <div className="rounded-[8px] border border-border bg-surface p-4 text-center">
            <Chip tone="success" size="xs">制作完成 · 待取餐</Chip>
            <div className="w-num mt-2 font-mono text-[28px] font-bold text-fg">A042</div>
            <div className="text-[12px] text-fg-muted">中关村软件园二期店 · 自提核销码</div>
          </div>
        </div>
      )}
    </MobileDeviceFrame>
  );
}

/* ==================== P0-6. app-workspace: Pulse Mobile 移动审批与个人中心 ==================== */
export function MobileAppWorkspaceView() {
  const [tab, setTab] = useState<"approvals" | "messages" | "me">("approvals");
  const [pushOn, setPushOn] = useState(true);
  const [items, setItems] = useState([
    { id: "ma1", title: "生产网关 v2.14 灰度发布", applicant: "林知遥", amount: "核心服务", status: "pending" as "pending" | "approved" },
    { id: "ma2", title: "Q4 云资源预算补充申请", applicant: "陈思远", amount: "¥42,000", status: "pending" as "pending" | "approved" },
  ]);

  return (
    <MobileDeviceFrame
      appName="Pulse 移动工作台"
      activeTab={tab}
      onTabChange={(id) => setTab(id as typeof tab)}
      bottomTabs={[
        { id: "approvals", label: "审批", icon: <Thunderbolt />, badge: items.filter((i) => i.status === "pending").length },
        { id: "messages", label: "消息", icon: <Comment /> },
        { id: "me", label: "我的", icon: <Person /> },
      ]}
    >
      {tab === "approvals" && (
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between text-[12px] text-fg-muted">
            <span>待我审批</span>
            <span className="w-num font-mono">{items.filter((i) => i.status === "pending").length} 条</span>
          </div>
          {items.map((item) => (
            <div key={item.id} className="rounded-[8px] border border-border bg-surface p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div className="text-[13.5px] font-semibold text-fg">{item.title}</div>
                <Chip tone={item.status === "approved" ? "success" : "warning"} size="xs">
                  {item.status === "approved" ? "已同意" : "待审批"}
                </Chip>
              </div>
              <div className="mt-1 text-[12px] text-fg-muted">发起人：{item.applicant} · {item.amount}</div>
              {item.status === "pending" && (
                <div className="mt-3 flex gap-2">
                  <Button variant="secondary" size="xs" className="flex-1" onPress={() => toast.info("已转交主管复核")}>转交</Button>
                  <Button
                    variant="primary"
                    size="xs"
                    className="flex-1"
                    onPress={() => {
                      setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, status: "approved" } : x)));
                      toast.success("移动审批已通过");
                    }}
                  >
                    同意
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "messages" && (
        <div className="flex flex-col gap-2">
          {[
            { t: "监控告警恢复", d: "ap-east-1 推理延迟已回落至 18ms", tm: "10 分钟前" },
            { t: "Lanyard 开源周提醒", d: "明日上午 09:30 主会场彩排", tm: "1 小时前" },
          ].map((m) => (
            <div key={m.t} className="rounded-[8px] border border-border bg-surface p-3">
              <div className="flex justify-between text-[13px] font-medium text-fg">
                <span>{m.t}</span>
                <span className="text-[11px] text-fg-muted">{m.tm}</span>
              </div>
              <p className="mt-1 text-[12px] text-fg-secondary">{m.d}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "me" && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3 rounded-[8px] border border-border bg-surface p-3.5">
            <Avatar name="周予安" size="md" tone="accent" />
            <div>
              <div className="text-[14px] font-semibold text-fg">周予安</div>
              <div className="text-[12px] text-fg-muted">基础设施研发部 · 工号 W-019</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <MetricTile label="本月已审工单" value="38" tone="accent" />
            <MetricTile label="剩余年假" value="8 天" tone="success" />
          </div>
          <div className="flex items-center justify-between rounded-[8px] border border-border bg-surface px-3.5 py-2.5">
            <span className="text-[13px] font-medium text-fg">加急工单强提醒</span>
            <Switch checked={pushOn} onChange={setPushOn} />
          </div>
        </div>
      )}
    </MobileDeviceFrame>
  );
}
