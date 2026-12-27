import { useState } from "react";
import {
  ArrowDownToLine,
  Bell,
  Code,
  Comment,
  Copy,
  CreditCard,
  FileText,
  Lock,
  Play,
  Plus,
  ShieldCheck,
  Terminal,
  Thunderbolt,
} from "@gravity-ui/icons";
import {
  Avatar,
  Button,
  Card,
  Chip,
  DataTable,
  Dialog,
  Input,
  KpiCard,
  ProgressBar,
  Segment,
  Select,
  Switch,
  toast,
} from "@washi/web";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BrandTile, EnterpriseShell } from "./TemplateChrome";

/* ==================== P1-7. api-docs: Nexus Open API 文档与调试台 ==================== */
export function ApiDocsPortalView() {
  const [endpoint, setEndpoint] = useState("chat");
  const [lang, setLang] = useState<"curl" | "ts" | "python">("ts");
  const [respText, setRespText] = useState('{\n  "id": "chatcmpl_98f21a",\n  "model": "washi-pro-2.0",\n  "usage": { "prompt_tokens": 28, "completion_tokens": 64 }\n}');

  const snippet =
    lang === "curl"
      ? `curl https://api.nexus.cloud/v1/${endpoint === "chat" ? "chat/completions" : "models"} \\\n  -H "Authorization: Bearer $NEXUS_KEY" \\\n  -d '{"model":"washi-pro-2.0"}'`
      : lang === "ts"
        ? `const res = await nexus.chat.completions.create({\n  model: "washi-pro-2.0",\n  messages: [{ role: "user", content: "生成合规检查清单" }],\n});`
        : `client = NexusClient(api_key=os.environ["NEXUS_KEY"])\nres = client.chat.completions.create(model="washi-pro-2.0")`;

  return (
    <EnterpriseShell
      brand={<BrandTile letter="N" tone="accent" />}
      brandSub="Nexus Open API"
      headerLeft={<span className="font-mono text-[12px] text-fg-secondary">API v2.4 Reference</span>}
      headerRight={
        <Button variant="secondary" size="xs" onPress={() => toast.success("已复制 SDK 安装命令")}>
          <Copy className="size-3.5" />
          <span>npm i @nexus/sdk</span>
        </Button>
      }
      activeNav={endpoint}
      onNavChange={setEndpoint}
      sidebarItems={[
        { id: "quickstart", label: "快速接入", group: "指南", icon: <FileText /> },
        { id: "chat", label: "POST /v1/chat/completions", group: "核心接口", icon: <Code /> },
        { id: "models", label: "GET /v1/models", group: "核心接口", icon: <Terminal /> },
      ]}
    >
      <div className="grid grid-cols-1 gap-5 p-5 xl:grid-cols-12">
        <div className="flex flex-col gap-4 xl:col-span-7">
          <div>
            <div className="flex items-center gap-2">
              <Chip tone="accent" size="xs">POST</Chip>
              <span className="font-mono text-[12.5px] text-fg-muted">/v1/chat/completions</span>
            </div>
            <h2 className="mt-2 text-[22px] font-semibold text-fg">创建对话补全（流式 / 非流式）</h2>
            <p className="mt-1 text-[13px] text-fg-secondary">
              支持结构化 JSON 输出、工具调用与思维链透传，完全兼容主流 SDK。
            </p>
          </div>

          <DataTable
            rows={[
              { id: "p1", name: "model", type: "string", req: "必填", desc: "目标推理模型 ID，例如 washi-pro-2.0" },
              { id: "p2", name: "messages", type: "Message[]", req: "必填", desc: "按对话轮次排序的消息数组" },
              { id: "p3", name: "stream", type: "boolean", req: "可选", desc: "开启 SSE 流式响应，默认 false" },
            ]}
            getRowId={(r) => r.id}
            columns={[
              { key: "name", header: "参数名", render: (r) => <span className="font-mono font-semibold text-fg">{r.name}</span> },
              { key: "type", header: "类型", render: (r) => <span className="font-mono text-[12px] text-accent">{r.type}</span> },
              { key: "req", header: "约束", render: (r) => <Chip tone={r.req === "必填" ? "warning" : "neutral"} size="xs">{r.req}</Chip> },
              { key: "desc", header: "说明", render: (r) => <span className="text-[12.5px] text-fg-secondary">{r.desc}</span> },
            ]}
          />
        </div>

        {/* Right Interactive API Playground */}
        <Card elevation="paper" className="h-fit xl:col-span-5">
          <div className="flex items-center justify-between border-b border-border pb-2.5">
            <Card.Title>在线 API 调试台</Card.Title>
            <Segment
              size="xs"
              value={lang}
              onChange={setLang}
              options={[
                { value: "ts", label: "TypeScript" },
                { value: "curl", label: "cURL" },
                { value: "python", label: "Python" },
              ]}
            />
          </div>
          <pre className="mt-3 overflow-x-auto rounded-[6px] border border-border bg-fg p-3.5 font-mono text-[11.5px] leading-[19px] text-surface">
            {snippet}
          </pre>
          <div className="mt-3 flex items-center justify-between">
            <Chip tone="success" size="xs">200 OK · 142ms</Chip>
            <Button
              variant="primary"
              size="xs"
              onPress={() => {
                setRespText(`{\n  "id": "chatcmpl_${Date.now().toString(36)}",\n  "model": "washi-pro-2.0",\n  "status": "ok"\n}`);
                toast.success("测试请求返回 200 OK");
              }}
            >
              <Play className="size-3" />
              <span>发送测试请求</span>
            </Button>
          </div>
          <pre className="mt-2.5 overflow-x-auto rounded-[6px] border border-border bg-surface-muted/60 p-3 font-mono text-[11.5px] text-fg">
            {respText}
          </pre>
        </Card>
      </div>
    </EnterpriseShell>
  );
}

/* ==================== P1-8. billing-center: LedgerPay 财务账单与计费 ==================== */
const BILLING_CHART = [
  { m: "Jul", cost: 11200 }, { m: "Aug", cost: 13400 }, { m: "Sep", cost: 14800 },
  { m: "Oct", cost: 16200 }, { m: "Nov", cost: 15900 }, { m: "Dec", cost: 18420 },
];

export function BillingCenterView() {
  const [nav, setNav] = useState("overview");
  const [autoRenew, setAutoRenew] = useState(true);
  const [invoiceOpen, setInvoiceOpen] = useState(false);

  return (
    <EnterpriseShell
      brand={<BrandTile letter="L" tone="success" />}
      brandSub="LedgerPay 财务台"
      headerLeft={<span className="text-[12.5px] text-fg-secondary">企业结算与资源用量</span>}
      headerRight={
        <Button variant="primary" size="xs" onPress={() => setInvoiceOpen(true)}>
          <Plus className="size-3.5" />
          <span>申请开具发票</span>
        </Button>
      }
      activeNav={nav}
      onNavChange={setNav}
      sidebarItems={[
        { id: "overview", label: "费用总览", group: "财务中心", icon: <CreditCard /> },
        { id: "invoices", label: "账单与发票", group: "财务中心", icon: <FileText /> },
        { id: "usage", label: "资源明细", group: "财务中心", icon: <Thunderbolt /> },
      ]}
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <KpiCard compact label="本月已出账消费" value="¥18,420" trend={{ value: "15.8%", direction: "up" }} tone="accent" />
          <KpiCard compact label="账户可用余额" value="¥64,500" tone="success" />
          <KpiCard compact label="待开票额度" value="¥18,420" />
          <KpiCard compact label="预估下月账单" value="¥19,800" footnote="含年付 8 折协议" />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card elevation="paper" className="lg:col-span-2">
            <Card.Title>近 6 个月消费趋势 (CNY)</Card.Title>
            <div className="mt-2 h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={BILLING_CHART}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--w-separator)" vertical={false} />
                  <XAxis dataKey="m" tick={{ fontSize: 11, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="cost" fill="var(--w-chart-1)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card elevation="paper">
            <Card.Title>配额与自动续费</Card.Title>
            <div className="mt-3 flex flex-col gap-3">
              <ProgressBar label="GPU 算力包" value={76} />
              <ProgressBar label="对象存储配额" value={48} tone="success" />
              <div className="flex items-center justify-between border-t border-separator pt-3">
                <span className="text-[12.5px] font-medium text-fg">余额不足自动提醒</span>
                <Switch size="sm" checked={autoRenew} onChange={setAutoRenew} />
              </div>
            </div>
          </Card>
        </div>

        <DataTable
          rows={[
            { id: "inv1", period: "2026-12", amount: "¥18,420.00", method: "企业对公转账", status: "已出账" },
            { id: "inv2", period: "2026-11", amount: "¥15,900.00", method: "企业对公转账", status: "已开票" },
          ]}
          getRowId={(r) => r.id}
          columns={[
            { key: "period", header: "账期", render: (r) => <span className="font-mono font-medium">{r.period}</span> },
            { key: "method", header: "支付方式", render: (r) => <span>{r.method}</span> },
            { key: "amount", header: "金额", align: "right", render: (r) => <span className="w-num font-mono font-semibold">{r.amount}</span> },
            { key: "status", header: "状态", render: (r) => <Chip tone="success" size="xs">{r.status}</Chip> },
            {
              key: "dl",
              header: "凭证",
              align: "right",
              render: () => (
                <Button variant="secondary" size="xs" onPress={() => toast.success("正在下载账单 PDF")}>
                  <ArrowDownToLine className="size-3.5" />
                  <span>下载</span>
                </Button>
              ),
            },
          ]}
        />
      </div>

      <Dialog
        open={invoiceOpen}
        onClose={() => setInvoiceOpen(false)}
        title="申请增值税专用发票"
        footer={<Button variant="primary" onPress={() => { setInvoiceOpen(false); toast.success("开票申请已受理"); }}>提交申请</Button>}
      >
        <div className="flex flex-col gap-3">
          <Input label="发票抬头" defaultValue="北京北屿科技有限公司" />
          <Input label="纳税人识别号" defaultValue="91110108MA01WXYZ99" />
        </div>
      </Dialog>
    </EnterpriseShell>
  );
}

/* ==================== P1-9. team-im: RelayChat 团队频道 IM ==================== */
export function TeamImView() {
  const [channel, setChannel] = useState("dev");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState([
    { id: "c1", user: "林知遥", time: "14:02", text: "刚把 Washi 49 套模板全量通过构建，大家可以体验一下新的百度智能云风视觉。" },
    { id: "c2", user: "周予安", time: "14:06", text: "收到，我正在核对移动端 390px 小程序与审批 App 的真机框。" },
  ]);

  const send = () => {
    if (!draft.trim()) return;
    setMessages((prev) => [...prev, { id: `c-${Date.now()}`, user: "周予安", time: "刚刚", text: draft.trim() }]);
    setDraft("");
  };

  return (
    <EnterpriseShell
      brand={<BrandTile letter="C" tone="accent" />}
      brandSub="RelayChat"
      headerLeft={<span className="font-semibold text-fg"># {channel === "dev" ? "研发总群" : channel === "alerts" ? "线上告警" : "产品设计"}</span>}
      headerRight={<Chip tone="neutral" size="xs">18 人在线</Chip>}
      activeNav={channel}
      onNavChange={setChannel}
      sidebarItems={[
        { id: "dev", label: "# 研发总群", group: "频道", icon: <Comment />, badge: 2 },
        { id: "design", label: "# 产品设计", group: "频道", icon: <Comment /> },
        { id: "alerts", label: "# 线上告警", group: "监控集成", icon: <Bell />, badge: 1 },
      ]}
    >
      <div className="flex min-h-0 flex-1 flex-col justify-between p-4">
        <div className="flex flex-col gap-3">
          {messages.map((m) => (
            <div key={m.id} className="flex items-start gap-3 rounded-[8px] border border-border bg-surface p-3.5">
              <Avatar name={m.user} size="sm" tone="accent" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-[13.5px] font-semibold text-fg">{m.user}</span>
                  <span className="w-num font-mono text-[11px] text-fg-muted">{m.time}</span>
                </div>
                <p className="mt-1 text-[13px] leading-[20px] text-fg-secondary">{m.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-[8px] border border-border-strong bg-surface p-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="发送消息到当前频道，按 Enter 发送…"
            className="w-full bg-transparent px-2 text-[13.5px] text-fg placeholder:text-fg-muted focus:outline-none"
          />
          <Button variant="primary" size="xs" onPress={send}>发送</Button>
        </div>
      </div>
    </EnterpriseShell>
  );
}

/* ==================== P1-10. auth-portal: PassGate 企业登录与开户向导 ==================== */
export function AuthPortalView() {
  const [mode, setMode] = useState<"login" | "sso" | "onboard">("login");
  const [orgName, setOrgName] = useState("acme-cloud");
  const [region, setRegion] = useState("ap-east-1");

  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 bg-canvas text-fg lg:grid-cols-12">
      {/* Left Enterprise Dark Trust Panel */}
      <div className="hidden flex-col justify-between bg-fg p-8 text-surface lg:col-span-5 lg:flex">
        <div className="flex items-center gap-2.5">
          <BrandTile letter="P" tone="accent" />
          <span className="text-[16px] font-semibold">PassGate 统一身份认证</span>
        </div>

        <div>
          <Chip tone="accent" size="xs">Enterprise SSO &amp; Zero-Trust</Chip>
          <h2 className="mt-3 text-[28px] font-semibold leading-[1.2]">
            为多端工作台与云原生控制台提供统一安全底座。
          </h2>
          <p className="mt-3 text-[13.5px] leading-[22px] opacity-80">
            支持 SAML 2.0、OIDC、企业微信/飞书扫码单点登录，以及组织空间向导式初始化。
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-border/20 pt-4 font-mono text-[11.5px] opacity-75">
          <span>ISO 27001 · SOC2</span>
          <span>SLA 99.99%</span>
        </div>
      </div>

      {/* Right Auth / Onboarding Card */}
      <div className="flex items-center justify-center p-6 lg:col-span-7">
        <Card elevation="paper" className="w-full max-w-[440px]">
          <div className="flex flex-col gap-4">
            <Segment
              size="xs"
              value={mode}
              onChange={setMode}
              options={[
                { value: "login", label: "账密登录" },
                { value: "sso", label: "企业 SSO" },
                { value: "onboard", label: "首次开户" },
              ]}
            />

            {mode === "login" && (
              <>
                <div>
                  <h3 className="text-[18px] font-semibold text-fg">登录控制台</h3>
                  <p className="text-[12.5px] text-fg-secondary">使用企业邮箱或手机号进入工作区</p>
                </div>
                <Input label="企业邮箱" placeholder="zhou@acme.cn" />
                <Input label="密码" type="password" placeholder="••••••••" />
                <Button variant="ink" size="md" className="w-full" onPress={() => toast.success("身份校验通过，正在跳转控制台")}>
                  <Lock className="size-4" />
                  <span>安全登录</span>
                </Button>
              </>
            )}

            {mode === "sso" && (
              <>
                <div>
                  <h3 className="text-[18px] font-semibold text-fg">企业单点登录（SSO）</h3>
                  <p className="text-[12.5px] text-fg-secondary">输入企业域标识跳转内部 IdP 验证</p>
                </div>
                <Input label="组织标识（Slug）" value={orgName} onChange={(e) => setOrgName(e.target.value)} />
                <Button variant="primary" size="md" className="w-full" onPress={() => toast.info(`正在重定向至 ${orgName} SAML IdP`)}>
                  <ShieldCheck className="size-4" />
                  <span>通过 SAML 2.0 登录</span>
                </Button>
              </>
            )}

            {mode === "onboard" && (
              <>
                <div>
                  <h3 className="text-[18px] font-semibold text-fg">初始化企业工作区</h3>
                  <p className="text-[12.5px] text-fg-secondary">一步完成租户域名与默认区域配置</p>
                </div>
                <Input label="工作区名称" value={orgName} onChange={(e) => setOrgName(e.target.value)} />
                <Select
                  label="首选数据中心"
                  value={region}
                  onChange={setRegion}
                  options={[
                    { value: "ap-east-1", label: "华东 · 上海一区 (ap-east-1)" },
                    { value: "ap-north-1", label: "华北 · 北京一区 (ap-north-1)" },
                  ]}
                />
                <Button variant="primary" size="md" className="w-full" onPress={() => toast.success(`工作区 ${orgName} 已在 ${region} 就绪`)}>
                  创建并进入工作台
                </Button>
              </>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
