import { useMemo, useState } from "react";
import {
  ArrowRight,
  Bell,
  ChartColumn,
  Check,
  Clock,
  Key,
  Lock,
  Person,
  Plus,
  ShieldCheck,
} from "@gravity-ui/icons";
import {
  Alert,
  Avatar,
  Button,
  Checkbox,
  Chip,
  CopyButton,
  DataTable,
  FormField,
  Input,
  MetricStrip,
  OtpInput,
  PasswordInput,
  Segment,
  Select,
  StatusDot,
  Stepper,
  Switch,
  cn,
  toast,
  useWashiForm,
  type DataTableColumn,
} from "@washi/web/core";
import { AreaChartCard, BarList, DonutChartCard } from "@washi/web/charts";
import { ConsoleShell } from "./TemplateShell";

/* ==========================================================================
 * 1. auth-enterprise-sso · 企业统一认证与多因素登录
 * ========================================================================== */

export function AuthEnterpriseSsoView({ isThumb: _isThumb = false }: { isThumb?: boolean } = {}) {
  const [authTab, setAuthTab] = useState<"password" | "otp" | "sso">("password");
  const [step, setStep] = useState<"credentials" | "mfa" | "workspace">("credentials");
  const [otpCode, setOtpCode] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [remember, setRemember] = useState(true);
  const [selectedTenant, setSelectedTenant] = useState("east-prod");

  const form = useWashiForm({
    initialValues: {
      account: "zhouya@xinglan.cn",
      password: "",
      phone: "13800138000",
      ssoDomain: "xinglan.cn",
    },
    rules: {
      account: {
        required: "请输入企业邮箱",
        pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "邮箱格式不正确" },
      },
      password: {
        required: "请输入登录密码",
        minLength: { value: 6, message: "密码长度不少于 6 位" },
      },
    },
  });

  const handlePrimaryAuth = async () => {
    if (authTab === "password") {
      await form.handleSubmit(async () => {
        await new Promise((r) => setTimeout(r, 220));
        setStep("mfa");
      });
      return;
    }
    if (authTab === "otp") {
      if (otpCode.length < 6) {
        toast.warning("请输入完整 6 位短信验证码");
        return;
      }
      setStep("workspace");
      return;
    }
    toast.info(`已重定向至 ${form.values.ssoDomain} SAML 2.0 认证`);
    setStep("workspace");
  };

  return (
    <div className="grid h-full min-h-0 w-full grid-cols-1 overflow-y-auto bg-surface text-fg lg:grid-cols-12">
      {/* Left Restraint Brand Rail (90% monochrome, calm whitespace) */}
      <div className="hidden flex-col justify-between border-r border-border bg-canvas p-10 lg:col-span-5 lg:flex">
        <div className="flex items-center gap-2 font-semibold tracking-[-0.02em] text-fg">
          <span className="inline-flex size-6 items-center justify-center rounded-[var(--w-radius-sm)] bg-accent text-accent-fg">
            <ShieldCheck className="size-3.5" />
          </span>
          <span>Xinglan Cloud</span>
        </div>

        <div className="flex max-w-[36ch] flex-col gap-5">
          <h1 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.025em] text-fg">
            统一身份与多租户安全入口
          </h1>
          <div className="flex flex-col gap-3 border-t border-border pt-5 text-[13px] text-fg-secondary">
            <div className="flex items-center justify-between">
              <span>单点登录协议</span>
              <span className="font-mono text-fg">OIDC / SAML 2.0</span>
            </div>
            <div className="flex items-center justify-between">
              <span>硬件密钥与动态口令</span>
              <span className="font-mono text-fg">WebAuthn / TOTP</span>
            </div>
            <div className="flex items-center justify-between">
              <span>安全合规等级</span>
              <span className="font-mono text-fg">ISO 27001 · 等保三级</span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-[12px] text-fg-muted">
          <StatusDot tone="success" label="华东认证节点正常" />
          <span className="w-num">99.99% SLA</span>
        </div>
      </div>

      {/* Right Focused Auth Column */}
      <div className="flex flex-col items-center justify-center p-6 md:p-10 lg:col-span-7">
        <div className="flex w-full max-w-[380px] flex-col gap-6">
          {step === "credentials" && (
            <>
              <div className="flex flex-col gap-1.5">
                <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-fg">
                  登录工作区
                </h2>
                <p className="text-[13px] text-fg-muted">
                  使用企业账号、短信验证码或 SSO 接入
                </p>
              </div>

              <Segment
                size="sm"
                value={authTab}
                onChange={(v) => setAuthTab(v as typeof authTab)}
                options={[
                  { value: "password", label: "账号密码" },
                  { value: "otp", label: "短信验证码" },
                  { value: "sso", label: "企业 SSO" },
                ]}
              />

              {authTab === "password" && (
                <div className="flex flex-col gap-4">
                  <FormField label="企业邮箱" {...form.getFieldProps("account")}>
                    <Input
                      id="wf-account"
                      value={form.values.account}
                      onValueChange={(v) => form.setValue("account", v)}
                      onBlur={() => form.touch("account")}
                      placeholder="name@company.cn"
                    />
                  </FormField>

                  <FormField label="密码" {...form.getFieldProps("password")}>
                    <PasswordInput
                      value={form.values.password}
                      onChange={(v) => form.setValue("password", v)}
                      placeholder="输入登录密码（至少 6 位）"
                    />
                  </FormField>

                  <div className="flex items-center justify-between">
                    <Checkbox checked={remember} onChange={setRemember} label="30 天内免重复验证" />
                    <button
                      type="button"
                      onClick={() => toast.info("已发送密码重置链接至企业邮箱")}
                      className="cursor-pointer text-[12.5px] text-fg-secondary hover:text-accent"
                    >
                      忘记密码
                    </button>
                  </div>
                </div>
              )}

              {authTab === "otp" && (
                <div className="flex flex-col gap-4">
                  <FormField label="绑定手机号">
                    <div className="flex items-center gap-2">
                      <Input
                        value={form.values.phone}
                        onValueChange={(v) => form.setValue("phone", v)}
                      />
                      <Button
                        variant="secondary"
                        size="md"
                        onPress={() => {
                          setOtpCode("482910");
                          toast.success("验证码 482910 已填充");
                        }}
                      >
                        获取验证码
                      </Button>
                    </div>
                  </FormField>
                  <FormField label="6 位短信验证码">
                    <OtpInput length={6} value={otpCode} onChange={setOtpCode} />
                  </FormField>
                </div>
              )}

              {authTab === "sso" && (
                <FormField label="企业主域名">
                  <Input
                    value={form.values.ssoDomain}
                    onValueChange={(v) => form.setValue("ssoDomain", v)}
                    placeholder="company.cn"
                  />
                </FormField>
              )}

              <Button
                variant="primary"
                size="md"
                loading={form.isSubmitting}
                className="w-full"
                onPress={() => {
                  void handlePrimaryAuth();
                }}
              >
                <span>{authTab === "sso" ? "继续前往 SSO 认证" : "下一步"}</span>
                <ArrowRight className="size-4" />
              </Button>
            </>
          )}

          {step === "mfa" && (
            <>
              <div className="flex flex-col gap-1.5">
                <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-fg">
                  二次动态口令核验
                </h2>
                <p className="text-[13px] text-fg-muted">
                  输入验证器 App 中的 6 位动态码以保护敏感会话
                </p>
              </div>
              <OtpInput length={6} value={mfaCode} onChange={setMfaCode} />
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="md" onPress={() => setStep("credentials")}>
                  返回
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  className="flex-1"
                  onPress={() => {
                    setStep("workspace");
                    toast.success("MFA 验证通过");
                  }}
                >
                  验证并继续
                </Button>
              </div>
            </>
          )}

          {step === "workspace" && (
            <>
              <div className="flex flex-col gap-1.5">
                <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-fg">
                  选择进入的工作区
                </h2>
              </div>
              <div className="flex flex-col divide-y divide-border overflow-hidden rounded-[var(--w-radius-lg)] border border-border">
                {[
                  { id: "east-prod", name: "星澜核心生产环境", role: "超级管理员", region: "华东上海" },
                  { id: "gov-share", name: "政务专网交付空间", role: "架构师", region: "电子政务外网" },
                  { id: "sandbox", name: "研发联调沙箱", role: "开发者", region: "华北北京" },
                ].map((ws) => (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() => setSelectedTenant(ws.id)}
                    className={cn(
                      "flex cursor-pointer items-center justify-between px-4 py-3.5 text-left transition-colors",
                      selectedTenant === ws.id ? "bg-accent-soft/50" : "bg-surface hover:bg-surface-muted/60"
                    )}
                  >
                    <div>
                      <div className="text-[13.5px] font-medium text-fg">{ws.name}</div>
                      <div className="mt-0.5 text-[12px] text-fg-muted">
                        {ws.role} · {ws.region}
                      </div>
                    </div>
                    {selectedTenant === ws.id && <Check className="size-4 text-accent" />}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="md" onPress={() => setStep("credentials")}>
                  切换账号
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  className="flex-1"
                  onPress={() => toast.success(`已进入工作区「${selectedTenant}」`)}
                >
                  进入控制台
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
 * 2. workspace-onboarding · 多租户空间初始化向导
 * ========================================================================== */

const ONBOARD_STEPS = [
  { id: "org", title: "组织建档", description: "名称与区域" },
  { id: "team", title: "邀请成员", description: "首批协作者" },
  { id: "sec", title: "安全基线", description: "权限与审计" },
  { id: "done", title: "就绪发钥", description: "接入凭证" },
];

export function WorkspaceOnboardingView({ isThumb: _isThumb = false }: { isThumb?: boolean } = {}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [orgName, setOrgName] = useState("星澜数科研发中心");
  const [region, setRegion] = useState("cn-east-1");
  const [inviteEmails, setInviteEmails] = useState(["chenzy@xinglan.cn", "sujy@xinglan.cn"]);
  const [draftEmail, setDraftEmail] = useState("");
  const [enforceMfa, setEnforceMfa] = useState(true);
  const [auditRetention, setAuditRetention] = useState("180");
  const issuedKey = "wsh_live_8a3f92c1e4b709d2";

  const addInvite = () => {
    const clean = draftEmail.trim();
    if (!clean || !clean.includes("@")) {
      toast.warning("请输入合法邮箱地址");
      return;
    }
    setInviteEmails((prev) => Array.from(new Set([...prev, clean])));
    setDraftEmail("");
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-canvas text-fg">
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-surface px-6">
        <span className="font-semibold tracking-[-0.015em] text-fg">空间初始化向导</span>
        <span className="w-num text-[12px] text-fg-muted">步骤 {stepIdx + 1} / 4</span>
      </header>

      <div className="mx-auto grid w-full max-w-[1040px] flex-1 grid-cols-1 gap-8 overflow-y-auto p-6 md:p-8 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-8">
          <Stepper activeIndex={stepIdx} steps={ONBOARD_STEPS} />

          <div className="flex flex-col gap-5 rounded-[var(--w-radius-lg)] border border-border bg-surface p-6">
            {stepIdx === 0 && (
              <>
                <h2 className="text-[17px] font-semibold text-fg">组织基础信息</h2>
                <FormField label="空间名称" required>
                  <Input value={orgName} onValueChange={setOrgName} />
                </FormField>
                <FormField label="默认数据驻留区域">
                  <Select
                    value={region}
                    onChange={setRegion}
                    options={[
                      { value: "cn-east-1", label: "华东上海（等保三级可用区）" },
                      { value: "cn-north-2", label: "华北北京（金融合规可用区）" },
                      { value: "ap-sg-1", label: "新加坡（亚太出海节点）" },
                    ]}
                  />
                </FormField>
              </>
            )}

            {stepIdx === 1 && (
              <>
                <h2 className="text-[17px] font-semibold text-fg">邀请首批成员</h2>
                <div className="flex items-center gap-2">
                  <Input
                    value={draftEmail}
                    onValueChange={setDraftEmail}
                    placeholder="输入成员邮箱后添加…"
                  />
                  <Button variant="secondary" size="md" onPress={addInvite}>
                    <Plus className="size-3.5" />
                    <span>添加</span>
                  </Button>
                </div>
                <div className="flex flex-col divide-y divide-border rounded-[var(--w-radius-md)] border border-border">
                  {inviteEmails.map((mail) => (
                    <div key={mail} className="flex items-center justify-between px-3.5 py-2.5 text-[13px]">
                      <span className="font-mono text-fg">{mail}</span>
                      <button
                        type="button"
                        onClick={() => setInviteEmails((prev) => prev.filter((e) => e !== mail))}
                        className="cursor-pointer text-[12px] text-fg-muted hover:text-danger-fg"
                      >
                        移除
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            {stepIdx === 2 && (
              <>
                <h2 className="text-[17px] font-semibold text-fg">安全与审计基线</h2>
                <div className="flex items-center justify-between border-b border-separator pb-4">
                  <div>
                    <div className="text-[13.5px] font-medium text-fg">全员强制 MFA 二次验证</div>
                    <div className="text-[12px] text-fg-muted">新成员首次登录须绑定动态口令或硬件密钥</div>
                  </div>
                  <Switch checked={enforceMfa} onChange={setEnforceMfa} />
                </div>
                <FormField label="操作审计日志留存周期">
                  <Select
                    value={auditRetention}
                    onChange={setAuditRetention}
                    options={[
                      { value: "90", label: "90 天（标准）" },
                      { value: "180", label: "180 天（等保三级推荐）" },
                      { value: "365", label: "365 天（金融审计归档）" },
                    ]}
                  />
                </FormField>
              </>
            )}

            {stepIdx === 3 && (
              <>
                <div className="flex items-center gap-2">
                  <StatusDot tone="success" label="工作区已就绪" />
                </div>
                <h2 className="text-[18px] font-semibold text-fg">{orgName} 初始化完成</h2>
                <Alert
                  tone="info"
                  title="请妥善保存首枚服务端访问密钥"
                  description="该明文凭证仅展示一次，可在控制台安全中心随时轮换或吊销。"
                />
                <div className="flex items-center justify-between rounded-[var(--w-radius-md)] border border-border bg-canvas px-3.5 py-2.5">
                  <code className="font-mono text-[13px] text-fg">{issuedKey}</code>
                  <CopyButton value={issuedKey} showLabel label="复制密钥" />
                </div>
              </>
            )}

            <div className="flex items-center justify-between border-t border-separator pt-4">
              <Button
                variant="secondary"
                size="sm"
                isDisabled={stepIdx === 0}
                onPress={() => setStepIdx((s) => Math.max(0, s - 1))}
              >
                上一步
              </Button>
              {stepIdx < 3 ? (
                <Button
                  variant="primary"
                  size="sm"
                  onPress={() => setStepIdx((s) => Math.min(3, s + 1))}
                >
                  <span>下一步</span>
                  <ArrowRight className="size-3.5" />
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  onPress={() => toast.success(`已进入「${orgName}」主工作台`)}
                >
                  进入主工作台
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Right Calm Configuration Summary */}
        <aside className="flex flex-col gap-4 lg:col-span-4">
          <div className="rounded-[var(--w-radius-lg)] border border-border bg-surface p-5">
            <div className="text-[13px] font-semibold text-fg">配置摘要</div>
            <dl className="mt-4 flex flex-col gap-3 text-[12.5px]">
              <div className="flex justify-between gap-2">
                <dt className="text-fg-muted">空间名称</dt>
                <dd className="truncate font-medium text-fg">{orgName}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-fg-muted">数据区域</dt>
                <dd className="font-mono text-fg">{region}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-fg-muted">首批成员</dt>
                <dd className="w-num text-fg">{inviteEmails.length} 人</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-fg-muted">强制 MFA</dt>
                <dd className="text-fg">{enforceMfa ? "已启用" : "可选"}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-fg-muted">审计留存</dt>
                <dd className="w-num text-fg">{auditRetention} 天</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ==========================================================================
 * 3. executive-overview · 企业经营总览工作台 (Big-Tech Subtraction Benchmark)
 * ========================================================================== */

const EXEC_SERIES: Record<"7d" | "30d" | "90d", Array<{ date: string; revenue: number; cost: number }>> = {
  "7d": [
    { date: "12/25", revenue: 182, cost: 64 },
    { date: "12/26", revenue: 214, cost: 70 },
    { date: "12/27", revenue: 198, cost: 68 },
    { date: "12/28", revenue: 246, cost: 74 },
    { date: "12/29", revenue: 268, cost: 79 },
    { date: "12/30", revenue: 294, cost: 82 },
    { date: "12/31", revenue: 318, cost: 86 },
  ],
  "30d": [
    { date: "W1", revenue: 1120, cost: 420 },
    { date: "W2", revenue: 1290, cost: 445 },
    { date: "W3", revenue: 1410, cost: 468 },
    { date: "W4", revenue: 1680, cost: 510 },
  ],
  "90d": [
    { date: "10 月", revenue: 4120, cost: 1610 },
    { date: "11 月", revenue: 4680, cost: 1740 },
    { date: "12 月", revenue: 5500, cost: 1843 },
  ],
};

interface ExecRiskRow {
  id: string;
  item: string;
  unit: string;
  owner: string;
  status: "healthy" | "watch" | "risk";
  amount: string;
}

const EXEC_RISKS: ExecRiskRow[] = [
  { id: "r1", item: "华东区云资源预算达 88% 水位", unit: "基础设施部", owner: "陈知远", status: "watch", amount: "¥42.8 万" },
  { id: "r2", item: "政企 Q4 大客户回款核销", unit: "华东交付中心", owner: "林书瑶", status: "healthy", amount: "¥186.0 万" },
  { id: "r3", item: "边缘推理节点延迟抖动复盘", unit: "AI 平台部", owner: "周予安", status: "risk", amount: "P99 92ms" },
  { id: "r4", item: "年度等保三级复测整改闭环", unit: "信息安全部", owner: "苏静怡", status: "healthy", amount: "100%" },
];

export function ExecutiveOverviewView({ isThumb = false }: { isThumb?: boolean }) {
  const [nav, setNav] = useState("overview");
  const [period, setPeriod] = useState<"7d" | "30d" | "90d">("30d");

  const cols: DataTableColumn<ExecRiskRow>[] = [
    { key: "item", header: "重点事项", render: (r) => <span className="font-medium text-fg">{r.item}</span> },
    { key: "unit", header: "责任部门", render: (r) => <span className="text-fg-secondary">{r.unit}</span> },
    { key: "owner", header: "负责人", render: (r) => <span className="text-fg-secondary">{r.owner}</span> },
    {
      key: "status",
      header: "状态",
      render: (r) => (
        <StatusDot
          tone={r.status === "healthy" ? "success" : r.status === "watch" ? "warning" : "danger"}
          label={r.status === "healthy" ? "正常推进" : r.status === "watch" ? "关注中" : "需介入"}
        />
      ),
    },
    { key: "amount", header: "关键数值", align: "right", render: (r) => <span className="w-num font-medium text-fg">{r.amount}</span> },
  ];

  return (
    <ConsoleShell
      variant="board"
      brand={
        <span className="flex items-center gap-2">
          <ChartColumn className="size-4 text-accent" />
          <span>经营总览</span>
        </span>
      }
      sidebarWidth="w-[200px]"
      sidebarItems={[
        { id: "overview", label: "经营全景", icon: <ChartColumn />, group: "核心视图" },
        { id: "budget", label: "预算与成本", icon: <Key />, group: "核心视图" },
        { id: "risk", label: "风险督办", icon: <ShieldCheck />, badge: 1, group: "治理" },
      ]}
      activeNav={nav}
      onNavChange={setNav}
      headerLeft={<span className="text-[14px] font-semibold text-fg">2026 Q4 经营看板</span>}
      headerRight={
        <div className="flex items-center gap-2">
          <Segment
            size="sm"
            value={period}
            onChange={(v) => setPeriod(v as typeof period)}
            options={[
              { value: "7d", label: "7 天" },
              { value: "30d", label: "30 天" },
              { value: "90d", label: "本季度" },
            ]}
          />
          <Button variant="primary" size="xs" onPress={() => toast.success("已导出经营月报 PDF")}>
            导出报表
          </Button>
        </div>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-6">
        {/* Single-Surface Restrained MetricStrip (Zero box-in-box, 90% monochrome) */}
        <MetricStrip
          items={[
            {
              label: "周期总营收",
              value: period === "7d" ? "¥1,720 万" : period === "30d" ? "¥5,500 万" : "¥1.43 亿",
              delta: { value: "+16.4%", direction: "up" },
            },
            {
              label: "综合毛利率",
              value: "68.2%",
              delta: { value: "+2.1%", direction: "up" },
            },
            {
              label: "企业活跃租户",
              value: "1,284",
              meta: "续费率 96.4%",
            },
            {
              label: "待介入风险项",
              value: "1",
              tone: "danger",
              meta: "按期处置 98%",
            },
          ]}
        />

        {/* Primary Focal Chart + Secondary Ranking */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <AreaChartCard
              title="营收与算力成本趋势（万元）"
              metric={period === "7d" ? "¥1,720 万" : period === "30d" ? "¥5,500 万" : "¥14,300 万"}
              trend={{ value: "+16.4%", direction: "up" }}
              data={EXEC_SERIES[period]}
              indexKey="date"
              series={[
                { key: "revenue", label: "营收" },
                { key: "cost", label: "成本" },
              ]}
              height={isThumb ? 165 : 210}
              valueFormatter={(v) => `¥${v}w`}
            />
          </div>
          <div className="flex flex-col gap-5 xl:col-span-4">
            <BarList
              title="事业部营收贡献（万元）"
              items={[
                { name: "政企数据中台", value: 2480 },
                { name: "智算推理云", value: 1640 },
                { name: "行业 SaaS 套件", value: 920 },
                { name: "安全合规服务", value: 460 },
              ]}
            />
            {!isThumb && (
              <DonutChartCard
                title="合同渠道结构"
                centerValue="¥5,500w"
                centerLabel="本月签约"
                slices={[
                  { name: "直销大客户", value: 58 },
                  { name: "生态伙伴", value: 27 },
                  { name: "线上自助", value: 15 },
                ]}
              />
            )}
          </div>
        </div>

        {/* Clean Operational Ledger */}
        <div className="flex flex-col gap-3">
          <h2 className="text-[14px] font-semibold text-fg">重点事项与督办</h2>
          <DataTable rows={EXEC_RISKS} columns={cols} getRowId={(r) => r.id} flat />
        </div>
      </div>
    </ConsoleShell>
  );
}

/* ==========================================================================
 * 4. personal-workspace · 个人效能与消息通知中心
 * ========================================================================== */

interface InboxMsg {
  id: string;
  category: "approval" | "alert" | "mention";
  title: string;
  sender: string;
  time: string;
  unread: boolean;
}

const INITIAL_MSGS: InboxMsg[] = [
  { id: "m1", category: "approval", title: "华东云 GPU 临时扩容申请（¥18,400）等待签批", sender: "陈知远", time: "8 分钟前", unread: true },
  { id: "m2", category: "alert", title: "gpu-train-node-04 内存水位连续 5 分钟超过 90%", sender: "监控告警", time: "26 分钟前", unread: true },
  { id: "m3", category: "mention", title: "林书瑶在 LIN-485 中提到了你：请确认暗色焦点环规范", sender: "林书瑶", time: "1 小时前", unread: true },
  { id: "m4", category: "approval", title: "政数批〔2026〕0418 号已完成处室复核", sender: "政通协同", time: "昨日 17:40", unread: false },
];

export function PersonalWorkspaceView({ isThumb: _isThumb = false }: { isThumb?: boolean } = {}) {
  const [filter, setFilter] = useState<"all" | "unread" | "approval" | "alert">("all");
  const [msgs, setMsgs] = useState<InboxMsg[]>(INITIAL_MSGS);
  const [todos, setTodos] = useState([
    { id: "td1", text: "评审 Washi v3.1 组件库大厂减法清单", done: true },
    { id: "td2", text: "签署华东电网数科二期技术附件", done: false },
    { id: "td3", text: "核对 12 月生产集群算力账单", done: false },
  ]);
  const [emailDigest, setEmailDigest] = useState(true);
  const [urgentSms, setUrgentSms] = useState(true);

  const unreadCount = msgs.filter((m) => m.unread).length;
  const visibleMsgs = useMemo(
    () =>
      msgs.filter((m) => {
        if (filter === "unread") return m.unread;
        if (filter === "approval") return m.category === "approval";
        if (filter === "alert") return m.category === "alert";
        return true;
      }),
    [msgs, filter]
  );

  return (
    <ConsoleShell
      variant="hero"
      brand={
        <span className="flex items-center gap-2">
          <Person className="size-4 text-accent" />
          <span>个人工作台</span>
        </span>
      }
      sidebarWidth="w-[200px]"
      sidebarItems={[
        { id: "all", label: "全部消息", icon: <Bell />, badge: msgs.length, group: "收件箱" },
        { id: "unread", label: "未读消息", icon: <Clock />, badge: unreadCount || undefined, group: "收件箱" },
        { id: "approval", label: "待我审批", icon: <Check />, group: "收件箱" },
        { id: "alert", label: "系统告警", icon: <ShieldCheck />, group: "收件箱" },
      ]}
      activeNav={filter}
      onNavChange={(id) => setFilter(id as typeof filter)}
      headerLeft={<span className="text-[14px] font-semibold text-fg">消息与日程</span>}
      headerRight={
        <Button
          variant="secondary"
          size="xs"
          isDisabled={unreadCount === 0}
          onPress={() => {
            setMsgs((prev) => prev.map((m) => ({ ...m, unread: false })));
            toast.success("已全部标记为已读");
          }}
        >
          全部已读
        </Button>
      }
    >
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-y-auto p-6 lg:grid-cols-12">
        {/* Left Calm Message Stream */}
        <div className="flex flex-col gap-3 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-fg">
              通知流（{visibleMsgs.length}）
            </h2>
            <span className="w-num text-[12px] text-fg-muted">未读 {unreadCount} 条</span>
          </div>

          <div className="divide-y divide-border overflow-hidden rounded-[var(--w-radius-lg)] border border-border bg-surface">
            {visibleMsgs.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() =>
                  setMsgs((prev) => prev.map((item) => (item.id === m.id ? { ...item, unread: false } : item)))
                }
                className="flex w-full cursor-pointer items-start justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-surface-muted/50"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={cn(
                      "mt-1.5 size-2 shrink-0 rounded-full",
                      m.unread ? "bg-accent" : "bg-transparent"
                    )}
                  />
                  <div className="min-w-0">
                    <div className={cn("text-[13.5px] text-fg", m.unread ? "font-semibold" : "font-normal")}>
                      {m.title}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-[12px] text-fg-muted">
                      <span>{m.sender}</span>
                      <span>·</span>
                      <span className="w-num">{m.time}</span>
                    </div>
                  </div>
                </div>
                <Chip tone="neutral" size="xs">
                  {m.category === "approval" ? "审批" : m.category === "alert" ? "告警" : "提及"}
                </Chip>
              </button>
            ))}
          </div>
        </div>

        {/* Right Personal Checklist & Quiet Preference Panel */}
        <aside className="flex flex-col gap-5 lg:col-span-4">
          <div className="flex flex-col gap-3 rounded-[var(--w-radius-lg)] border border-border bg-surface p-5">
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] font-semibold text-fg">今日清单</span>
              <span className="w-num text-[12px] text-fg-muted">
                {todos.filter((t) => t.done).length}/{todos.length}
              </span>
            </div>
            <div className="flex flex-col gap-2.5 pt-1">
              {todos.map((td) => (
                <Checkbox
                  key={td.id}
                  checked={td.done}
                  onChange={(v) =>
                    setTodos((prev) => prev.map((item) => (item.id === td.id ? { ...item, done: v } : item)))
                  }
                  label={td.text}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-[var(--w-radius-lg)] border border-border bg-surface p-5">
            <div className="flex items-center gap-2.5">
              <Avatar name="周予安" size="sm" tone="accent" />
              <div>
                <div className="text-[13.5px] font-semibold text-fg">周予安</div>
                <div className="text-[12px] text-fg-muted">基础架构部 · MFA 已开启</div>
              </div>
            </div>
            <div className="flex flex-col gap-3 border-t border-separator pt-3">
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-fg-secondary">每日邮件汇总</span>
                <Switch size="sm" checked={emailDigest} onChange={setEmailDigest} />
              </div>
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-fg-secondary">高危告警短信推送</span>
                <Switch size="sm" checked={urgentSms} onChange={setUrgentSms} />
              </div>
              <div className="flex items-center justify-between border-t border-separator pt-3 text-[12.5px]">
                <span className="flex items-center gap-1.5 text-fg-muted">
                  <Lock className="size-3.5" />
                  硬件密钥
                </span>
                <StatusDot tone="success" label="已绑定" />
              </div>
            </div>
          </div>
        </aside>
      </div>
    </ConsoleShell>
  );
}
