import { useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  Code,
  Globe,
  Play,
  Rocket,
} from "@gravity-ui/icons";
import {
  Accordion,
  Button,
  Chip,
  CodeBlock,
  CopyButton,
  Descriptions,
  PackageManagerCode,
  Segment,
  Select,
  Switch,
  cn,
  toast,
} from "@washi/web/core";

/* ==========================================================================
 * 9. product-landing · Kestrel Cloud · 现代科技产品官网与交互定价
 *    Craft floor: zero eyebrow kickers, zero gradient text, zero uniform icon card grids.
 * ========================================================================== */

const LIVE_CONSOLE_MODES = {
  routing: {
    label: "边缘推理路由",
    latency: "18 ms",
    p99: "41 ms",
    throughput: "14,280 req/s",
    snippet: `// 自动按延迟与配额在多活集群间调度模型推理
export const router = createEdgeRouter({
  regions: ["cn-east-1", "cn-north-2", "ap-southeast-1"],
  failoverMs: 120,
  guardrails: { piiMasking: true, auditStream: "doris://sec_logs" },
});`,
  },
  private: {
    label: "私有专网互联",
    latency: "6 ms",
    p99: "14 ms",
    throughput: "40 Gbps",
    snippet: `// 零公网暴露，通过国密 SM4 隧道直连政务/金融内网 VPC
kestrel tunnel bind \\
  --vpc vpc-east-prod-01 \\
  --cipher sm4-gcm \\
  --egress-policy strict-allowlist`,
  },
  audit: {
    label: "全链路合规审计",
    latency: "2 ms",
    p99: "9 ms",
    throughput: "100% 留痕",
    snippet: `{
  "trace_id": "tr_9f41c8a20b",
  "tenant": "huadong-grid",
  "policy": "MLPS-L3-STRICT",
  "redacted_fields": ["id_card", "mobile"],
  "verified_signature": "sm2:04b8e1..."
}`,
  },
} as const;

const FAQ_ITEMS = [
  {
    id: "f1",
    title: "支持私有化离线部署与国产化信创芯片吗？",
    content:
      "支持。Enterprise 版提供完整离线 Helm Chart 与单机容器包，已通过鲲鹏 ARM64、海光 x86、麒麟 V10 与达梦/人大金仓数据库全链路兼容性验证。",
  },
  {
    id: "f2",
    title: "按席位计费是否包含边缘路由调用额度？",
    content:
      "每个活跃席位默认包含每月 100 万次边缘推理路由与 180 天结构化审计留存；超出部分按千次阶梯计费，可随时设置硬配额上限避免意外超支。",
  },
  {
    id: "f3",
    title: "从现有自建网关迁移需要多长时间？",
    content:
      "Kestrel 完全兼容标准 OpenAI / Anthropic / OpenTelemetry 协议，仅需替换 Base URL 与签名密钥即可在 15 分钟内完成灰度切流与对照压测。",
  },
];

const EDGE_REGIONS = [
  { id: "cn-east-1", name: "上海华东 POP", code: "SHA-01", latencyMs: 14, qps: "6,420", load: 74, status: "healthy" as const },
  { id: "cn-north-2", name: "北京华北 POP", code: "BJS-02", latencyMs: 19, qps: "4,890", load: 61, status: "healthy" as const },
  { id: "ap-sg-1", name: "新加坡亚太 POP", code: "SIN-01", latencyMs: 38, qps: "2,140", load: 43, status: "healthy" as const },
  { id: "eu-de-1", name: "法兰克福欧区", code: "FRA-01", latencyMs: 64, qps: "830", load: 28, status: "standby" as const },
];

export function ProductLandingView({ isThumb = false }: { isThumb?: boolean }) {
  const [consoleTab, setConsoleTab] = useState<keyof typeof LIVE_CONSOLE_MODES>("routing");
  const [activeRegion, setActiveRegion] = useState(EDGE_REGIONS[0].id);
  const [autoFailover, setAutoFailover] = useState(true);
  const [billing, setBilling] = useState<"monthly" | "annual">("annual");
  const [seats, setSeats] = useState(12);

  const activeMode = LIVE_CONSOLE_MODES[consoleTab];
  const selectedPop = EDGE_REGIONS.find((r) => r.id === activeRegion) ?? EDGE_REGIONS[0];
  const discount = billing === "annual" ? 0.8 : 1;
  const starterTotal = Math.round(99 * seats * discount);
  const teamTotal = Math.round(280 * seats * discount);

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-y-auto bg-canvas text-fg">
      {/* Crisp 52px Sticky Header */}
      <header className="sticky top-0 z-20 flex h-13 shrink-0 items-center justify-between border-b border-border bg-surface/95 px-6 backdrop-blur-sm">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-2 text-[14.5px] font-bold tracking-[-0.02em] text-fg">
            <span className="inline-flex size-6 items-center justify-center rounded-[6px] bg-fg text-surface">
              <Rocket className="size-3.5" />
            </span>
            <span>Kestrel Cloud</span>
          </span>
          <nav className="hidden items-center gap-5 text-[13px] font-medium text-fg-secondary md:flex">
            <a href="#arch" onClick={(e) => e.preventDefault()} className="hover:text-fg">架构能力</a>
            <a href="#pricing" onClick={(e) => e.preventDefault()} className="hover:text-fg">透明定价</a>
            <a href="#faq" onClick={(e) => e.preventDefault()} className="hover:text-fg">安全与合规</a>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="xs" onPress={() => toast.info("已切换至企业单点登录入口")}>
            控制台登录
          </Button>
          <Button variant="ink" size="xs" onPress={() => toast.success("已创建 14 天全功能试用工作区")}>
            免费开始部署
          </Button>
        </div>
      </header>

      {/* Editorial Precision Hero on Subtle Grid Surface + Obsidian Interactive Edge Cockpit */}
      <section className="w-landing-grid-bg border-b border-border">
        <div className="mx-auto grid w-full max-w-[1140px] grid-cols-1 items-center gap-8 px-6 py-10 lg:grid-cols-12 lg:py-12">
          <div className="flex flex-col items-start gap-4 lg:col-span-5">
            <h1 className="text-[32px] font-bold leading-[1.14] tracking-[-0.03em] text-fg md:text-[38px]">
              低延迟 AI 推理与专网调度底座
            </h1>
            <p className="max-w-[44ch] text-[14.5px] leading-[23px] text-fg-secondary">
              统一接管多模型边缘路由、敏感字段国密脱敏与全链路合规审计，让关键业务在单一声明式网关中稳定承载生产级流量。
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Button variant="primary" size="md" onPress={() => toast.success("正在初始化华东区生产工作区…")}>
                <span>立即接入工作区</span>
                <ArrowRight className="size-4" />
              </Button>
              <Button variant="secondary" size="md" onPress={() => setConsoleTab("audit")}>
                查看审计回执
              </Button>
            </div>
            <div className="grid w-full grid-cols-3 gap-3 border-t border-border pt-4">
              <div>
                <div className="w-num text-[17px] font-bold text-fg">99.99%</div>
                <div className="text-[11.5px] text-fg-muted">多活 SLA 赔付</div>
              </div>
              <div>
                <div className="w-num text-[17px] font-bold text-fg">&lt; 18ms</div>
                <div className="text-[11.5px] text-fg-muted">边缘首包路由</div>
              </div>
              <div>
                <div className="w-num text-[17px] font-bold text-fg">等保三级</div>
                <div className="text-[11.5px] text-fg-muted">国密 SM4 隧道</div>
              </div>
            </div>
          </div>

          {/* Obsidian Dark Live Edge Topology Cockpit (Replaces generic v0 code-box hero) */}
          <div data-theme="dark" className="w-obsidian-panel flex flex-col overflow-hidden rounded-[14px] lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-success" />
                <span className="font-mono text-[12px] font-medium text-fg">
                  EDGE FABRIC · {selectedPop.code}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Segment
                  size="sm"
                  value={consoleTab}
                  onChange={(v) => setConsoleTab(v as keyof typeof LIVE_CONSOLE_MODES)}
                  options={[
                    { value: "routing", label: "边缘路由" },
                    { value: "private", label: "私有专网" },
                    { value: "audit", label: "合规留痕" },
                  ]}
                />
                <Switch
                  size="sm"
                  checked={autoFailover}
                  onChange={setAutoFailover}
                  label="自动摘除"
                />
              </div>
            </div>

            {/* Interactive Regional POP Grid */}
            <div className="grid grid-cols-2 gap-2.5 border-b border-border p-3.5 sm:grid-cols-4">
              {EDGE_REGIONS.map((pop) => {
                const selected = pop.id === activeRegion;
                const displayLatency = autoFailover ? pop.latencyMs : pop.latencyMs + 22;
                return (
                  <button
                    key={pop.id}
                    type="button"
                    onClick={() => setActiveRegion(pop.id)}
                    className={cn(
                      "flex cursor-pointer flex-col gap-1.5 rounded-[9px] border p-2.5 text-left transition-colors",
                      selected
                        ? "border-accent bg-accent-soft"
                        : "border-border bg-surface-muted/70 hover:border-border-strong"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-semibold text-fg">{pop.code}</span>
                      <span className={cn("size-1.5 rounded-full", pop.status === "healthy" ? "bg-success" : "bg-warning")} />
                    </div>
                    <div className="truncate text-[11.5px] text-fg-secondary">{pop.name}</div>
                    <div className="w-num flex items-baseline justify-between pt-0.5">
                      <span className="text-[14px] font-bold text-fg">{displayLatency} ms</span>
                      <span className="text-[10.5px] text-fg-muted">{pop.qps}/s</span>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-surface">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${pop.load}%` }} />
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 divide-x divide-border border-b border-border bg-surface/40">
              <div className="px-4 py-2.5">
                <div className="text-[11px] text-fg-muted">当前主路由节点</div>
                <div className="mt-0.5 text-[13.5px] font-semibold text-fg">{selectedPop.name}</div>
              </div>
              <div className="px-4 py-2.5">
                <div className="text-[11px] text-fg-muted">P99 尾延迟</div>
                <div className="w-num mt-0.5 text-[13.5px] font-semibold text-success-fg">
                  {autoFailover ? activeMode.p99 : "94 ms"}
                </div>
              </div>
              <div className="px-4 py-2.5">
                <div className="text-[11px] text-fg-muted">吞吐规格</div>
                <div className="w-num mt-0.5 text-[13.5px] font-semibold text-accent-soft-fg">
                  {activeMode.throughput}
                </div>
              </div>
            </div>

            <div className="p-3.5">
              <CodeBlock
                filename={`${selectedPop.code.toLowerCase()} · ${activeMode.label}`}
                language={consoleTab === "audit" ? "json" : consoleTab === "private" ? "bash" : "ts"}
                code={activeMode.snippet}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Narrative Band (Asymmetric 2-col, NOT a 3-card icon wall) */}
      <section className="border-y border-border bg-surface py-10">
        <div className="mx-auto grid w-full max-w-[1140px] grid-cols-1 gap-8 px-6 md:grid-cols-12">
          <div className="flex flex-col gap-2 md:col-span-4">
            <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-fg">
              一套声明式网关，覆盖研发、安全与财务三方诉求
            </h2>
            <p className="text-[13.5px] leading-[21px] text-fg-secondary">
              无需在业务代码中散落硬编码密钥、熔断逻辑或审计埋点，策略下发 800ms 内同步全部边缘节点。
            </p>
          </div>
          <div className="grid grid-cols-1 divide-y divide-separator border-t border-separator md:col-span-8 md:border-t-0">
            {[
              {
                title: "毫秒级熔断与多模型回退",
                detail: "当主模型响应超时或触发限流时，自动切换至同等级备用推理集群，业务端无感知断流。",
                metric: "< 120ms 切换",
              },
              {
                title: "请求级 PII 脱敏与国密加密",
                detail: "内置身份证、手机号、银行卡号正则与语义识别，出网前自动置换占位符，回包自动还原。",
                metric: "零明文出域",
              },
              {
                title: "细粒度部门成本分摊与硬配额",
                detail: "按项目、租户、API Key 实时统计 Token 消耗与预算预警，到达阈值自动降级或阻断。",
                metric: "实时对账",
              },
            ].map((row) => (
              <div key={row.title} className="flex flex-col justify-between gap-2 py-4 sm:flex-row sm:items-baseline">
                <div className="max-w-[54ch]">
                  <div className="text-[14px] font-medium text-fg">{row.title}</div>
                  <p className="mt-1 text-[13px] leading-[20px] text-fg-secondary">{row.detail}</p>
                </div>
                <span className="w-num shrink-0 font-mono text-[12px] font-medium text-accent">
                  {row.metric}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Seat + Cycle Pricing Calculator */}
      {!isThumb && (
        <section className="mx-auto flex w-full max-w-[1140px] flex-col gap-6 px-6 py-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-fg">
                透明按席位定价，随时调整团队规模
              </h2>
              <p className="mt-1 text-[13.5px] text-fg-secondary">
                拖动下方团队席位数实时测算月度预算，无隐性网关附加费。
              </p>
            </div>
            <Segment
              size="sm"
              value={billing}
              onChange={(v) => setBilling(v as typeof billing)}
              options={[
                { value: "monthly", label: "按月付" },
                { value: "annual", label: "按年付（立省 20%）" },
              ]}
            />
          </div>

          <div className="w-paper flex flex-wrap items-center justify-between gap-4 rounded-[12px] px-5 py-3.5">
            <label htmlFor="kestrel-seats" className="text-[13px] font-medium text-fg">
              团队席位规模：<span className="w-num text-accent">{seats} 席</span>
            </label>
            <input
              id="kestrel-seats"
              type="range"
              min={3}
              max={60}
              value={seats}
              onChange={(e) => setSeats(Number(e.target.value))}
              className="h-1.5 w-64 cursor-pointer accent-[var(--w-accent)]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="w-paper flex flex-col justify-between gap-5 rounded-[12px] p-5">
              <div className="flex flex-col gap-2">
                <div className="text-[15px] font-semibold text-fg">Starter</div>
                <p className="text-[12.5px] text-fg-muted">面向早期产品团队与标准 SaaS 接入</p>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="w-num text-[28px] font-semibold tracking-[-0.03em] text-fg">
                    ¥{starterTotal.toLocaleString()}
                  </span>
                  <span className="text-[12px] text-fg-muted">/ 月（{seats} 席）</span>
                </div>
                <ul className="mt-3 flex flex-col gap-2 text-[12.5px] text-fg-secondary">
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-success-fg" />每月 {seats * 100} 万次路由额度</li>
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-success-fg" />基础 PII 脱敏与 30 天日志</li>
                </ul>
              </div>
              <Button variant="secondary" size="sm" onPress={() => toast.success("已选择 Starter 方案")}>
                选择 Starter
              </Button>
            </div>

            <div className="w-paper flex flex-col justify-between gap-5 rounded-[12px] p-5 ring-2 ring-accent">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[15px] font-semibold text-fg">Team Pro</span>
                  <Chip tone="accent" size="xs">推荐</Chip>
                </div>
                <p className="text-[12.5px] text-fg-muted">生产级多活集群、SSO 与等保审计留存</p>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="w-num text-[28px] font-semibold tracking-[-0.03em] text-fg">
                    ¥{teamTotal.toLocaleString()}
                  </span>
                  <span className="text-[12px] text-fg-muted">/ 月（{seats} 席）</span>
                </div>
                <ul className="mt-3 flex flex-col gap-2 text-[12.5px] text-fg-secondary">
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-success-fg" />跨地域自动故障摘除与压测沙箱</li>
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-success-fg" />SAML 2.0 单点登录 + 180 天审计</li>
                </ul>
              </div>
              <Button variant="primary" size="sm" onPress={() => toast.success("已开启 Team Pro 14 天试用")}>
                开启 Team Pro 试用
              </Button>
            </div>

            <div className="w-paper flex flex-col justify-between gap-5 rounded-[12px] p-5">
              <div className="flex flex-col gap-2">
                <div className="text-[15px] font-semibold text-fg">Enterprise</div>
                <p className="text-[12.5px] text-fg-muted">信创私有化部署、国密专网与专属架构师</p>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-[24px] font-semibold tracking-[-0.02em] text-fg">按集群定制</span>
                </div>
                <ul className="mt-3 flex flex-col gap-2 text-[12.5px] text-fg-secondary">
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-success-fg" />完全离线交付与 ARM64 鲲鹏认证</li>
                  <li className="flex items-center gap-2"><Check className="size-3.5 text-success-fg" />99.99% 合同 SLA 与 7×24 响应</li>
                </ul>
              </div>
              <Button variant="secondary" size="sm" onPress={() => toast.info("已预约企业架构师技术评审")}>
                预约架构师演示
              </Button>
            </div>
          </div>

          <div className="mt-4 border-t border-separator pt-8">
            <h3 className="mb-3 text-[16px] font-semibold text-fg">常见问题</h3>
            <Accordion items={FAQ_ITEMS} defaultExpandedKeys={["f1"]} />
          </div>
        </section>
      )}
    </div>
  );
}

/* ==========================================================================
 * 10. dev-docs-playground · Kestrel Open API · 开放平台文档与 API 调试台
 * ========================================================================== */

interface ApiEndpoint {
  id: string;
  method: "POST" | "GET" | "DELETE";
  path: string;
  title: string;
  summary: string;
  group: string;
  params: Array<{ name: string; type: string; required: boolean; desc: string }>;
  defaultBody: string;
  snippets: Record<"curl" | "ts" | "python", string>;
  mockResponse: string;
}

const API_ENDPOINTS: ApiEndpoint[] = [
  {
    id: "ep-route",
    method: "POST",
    path: "/v1/routes/infer",
    title: "发起带护栏的推理请求",
    summary: "按策略组自动选择最优边缘推理集群，同步执行 PII 脱敏与结构化审计留痕。",
    group: "核心推理",
    params: [
      { name: "model", type: "string", required: true, desc: "逻辑模型别名，如 kestrel-pro-32k" },
      { name: "region", type: "string", required: false, desc: "首选区域（cn-east-1 / cn-north-2），默认按延迟自动选路" },
      { name: "redact_pii", type: "boolean", required: false, desc: "是否在出网前执行身份证/手机号脱敏，默认 true" },
    ],
    defaultBody: `{\n  "model": "kestrel-pro-32k",\n  "region": "cn-east-1",\n  "redact_pii": true\n}`,
    snippets: {
      curl: `curl -X POST https://api.kestrel.dev/v1/routes/infer \\
  -H "Authorization: Bearer $KESTREL_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"model":"kestrel-pro-32k","region":"cn-east-1","redact_pii":true}'`,
      ts: `import { KestrelClient } from "@kestrel/sdk";

const client = new KestrelClient({ apiKey: process.env.KESTREL_KEY });
const res = await client.routes.infer({
  model: "kestrel-pro-32k",
  region: "cn-east-1",
  redactPii: true,
});`,
      python: `from kestrel import KestrelClient

client = KestrelClient()
res = client.routes.infer(
    model="kestrel-pro-32k",
    region="cn-east-1",
    redact_pii=True,
)`,
    },
    mockResponse: `{
  "id": "inf_01J9M4V8XQ",
  "status": "succeeded",
  "routed_cluster": "cn-east-1-gpu-a",
  "latency_ms": 48,
  "redacted_entities": 2,
  "usage": { "prompt_tokens": 184, "completion_tokens": 92 }
}`,
  },
  {
    id: "ep-audit",
    method: "GET",
    path: "/v1/audit/events",
    title: "查询结构化审计事件流",
    summary: "按租户、时间窗口与敏感等级分页拉取全链路调用审计日志，支持游标翻页。",
    group: "安全合规",
    params: [
      { name: "tenant_id", type: "string", required: true, desc: "租户唯一标识" },
      { name: "limit", type: "integer", required: false, desc: "单页条数（1–200），默认 50" },
    ],
    defaultBody: `tenant_id=huadong-grid&limit=20`,
    snippets: {
      curl: `curl "https://api.kestrel.dev/v1/audit/events?tenant_id=huadong-grid&limit=20" \\
  -H "Authorization: Bearer $KESTREL_KEY"`,
      ts: `const events = await client.audit.listEvents({
  tenantId: "huadong-grid",
  limit: 20,
});`,
      python: `events = client.audit.list_events(tenant_id="huadong-grid", limit=20)`,
    },
    mockResponse: `{
  "data": [
    { "event_id": "evt_8821", "actor": "svc-billing", "policy": "MLPS-L3", "ok": true },
    { "event_id": "evt_8820", "actor": "svc-sync", "policy": "MLPS-L3", "ok": true }
  ],
  "next_cursor": "cur_0192fa"
}`,
  },
  {
    id: "ep-key-del",
    method: "DELETE",
    path: "/v1/keys/{key_id}",
    title: "即时吊销指定 API 密钥",
    summary: "向全部边缘 POP 节点广播密钥吊销事件，5 秒内全球生效并返回吊销回执。",
    group: "密钥生命周期",
    params: [
      { name: "key_id", type: "string", required: true, desc: "路径参数：待吊销密钥 ID" },
    ],
    defaultBody: `key_id=key_live_9f8a73d1`,
    snippets: {
      curl: `curl -X DELETE https://api.kestrel.dev/v1/keys/key_live_9f8a73d1 \\
  -H "Authorization: Bearer $KESTREL_KEY"`,
      ts: `await client.keys.revoke("key_live_9f8a73d1");`,
      python: `client.keys.revoke("key_live_9f8a73d1")`,
    },
    mockResponse: `{
  "key_id": "key_live_9f8a73d1",
  "revoked": true,
  "propagated_pops": 18,
  "revoked_at": "2026-12-30T08:52:14Z"
}`,
  },
];

export function DevDocsPlaygroundView({ isThumb = false }: { isThumb?: boolean }) {
  const [activeEpId, setActiveEpId] = useState(API_ENDPOINTS[0].id);
  const [lang, setLang] = useState<"curl" | "ts" | "python">("ts");
  const [regionParam, setRegionParam] = useState("cn-east-1");
  const [running, setRunning] = useState(false);
  const [lastResult, setLastResult] = useState<{ status: number; ms: number; body: string } | null>({
    status: 200,
    ms: 48,
    body: API_ENDPOINTS[0].mockResponse,
  });

  const ep = useMemo(
    () => API_ENDPOINTS.find((e) => e.id === activeEpId) ?? API_ENDPOINTS[0],
    [activeEpId]
  );

  const handleSelectEndpoint = (next: ApiEndpoint) => {
    setActiveEpId(next.id);
    setLastResult({ status: next.method === "POST" ? 201 : 200, ms: 42, body: next.mockResponse });
  };

  const handleSendTest = () => {
    setRunning(true);
    window.setTimeout(() => {
      const ms = 36 + Math.floor(Math.random() * 24);
      setLastResult({
        status: ep.method === "POST" ? 201 : 200,
        ms,
        body: ep.mockResponse.replace("cn-east-1-gpu-a", `${regionParam}-gpu-a`).replace("48", String(ms)),
      });
      setRunning(false);
      toast.success(`${ep.method} ${ep.path} 返回 ${ep.method === "POST" ? 201 : 200}（${ms}ms）`);
    }, isThumb ? 10 : 240);
  };

  const methodTone = (m: ApiEndpoint["method"]) =>
    m === "POST" ? "accent" : m === "DELETE" ? "danger" : "success";

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-canvas text-fg">
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-surface px-4">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 font-semibold tracking-[-0.015em] text-fg">
            <Code className="size-4 text-accent" />
            <span>Kestrel Open API</span>
          </span>
          <Chip tone="neutral" size="xs">v2026-12</Chip>
        </div>
        <div className="flex items-center gap-2 text-[12px] text-fg-muted">
          <Globe className="size-3.5" />
          <code className="font-mono text-fg-secondary">https://api.kestrel.dev</code>
          <CopyButton value="https://api.kestrel.dev" label="复制 Base URL" />
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[232px_minmax(0,1fr)_396px]">
        {/* Left Endpoint Navigation */}
        <aside className="hidden flex-col gap-3 overflow-y-auto border-r border-border bg-surface p-3 lg:flex">
          <div className="px-2 text-[11.5px] font-medium text-fg-muted">REST API 端点</div>
          <div className="flex flex-col gap-1">
            {API_ENDPOINTS.map((item) => {
              const active = item.id === ep.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectEndpoint(item)}
                  className={cn(
                    "flex w-full cursor-pointer flex-col gap-1 rounded-[7px] px-2.5 py-2 text-left transition-colors",
                    active ? "bg-accent-soft text-accent-soft-fg" : "text-fg-secondary hover:bg-fill hover:text-fg"
                  )}
                >
                  <div className="flex items-center gap-1.5">
                    <Chip tone={methodTone(item.method)} size="xs">{item.method}</Chip>
                    <span className="truncate font-mono text-[11.5px]">{item.path}</span>
                  </div>
                  <span className="truncate text-[12.5px] font-medium">{item.title}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Center Specification Reading Column */}
        <main className="flex min-w-0 flex-1 flex-col gap-5 overflow-y-auto p-6">
          <div className="flex max-w-[68ch] flex-col gap-2">
            <div className="flex items-center gap-2">
              <Chip tone={methodTone(ep.method)} size="xs">{ep.method}</Chip>
              <code className="font-mono text-[13px] text-fg">{ep.path}</code>
              <CopyButton value={`https://api.kestrel.dev${ep.path}`} label="复制接口地址" />
            </div>
            <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-fg">{ep.title}</h1>
            <p className="text-[13.5px] leading-[22px] text-fg-secondary">{ep.summary}</p>
          </div>

          <div className="max-w-[68ch]">
            <PackageManagerCode
              commands={[
                { manager: "pnpm", command: "pnpm add @kestrel/sdk" },
                { manager: "npm", command: "npm install @kestrel/sdk" },
                { manager: "bun", command: "bun add @kestrel/sdk" },
              ]}
            />
          </div>

          <div className="flex max-w-[68ch] flex-col gap-2.5">
            <h2 className="text-[14px] font-semibold text-fg">请求参数定义</h2>
            <div className="w-paper divide-y divide-separator rounded-[10px]">
              {ep.params.map((p) => (
                <div key={p.name} className="flex flex-col gap-1 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <code className="font-mono text-[12.5px] font-semibold text-fg">{p.name}</code>
                    <span className="font-mono text-[11.5px] text-fg-muted">{p.type}</span>
                    {p.required && <Chip tone="danger" size="xs">必填</Chip>}
                  </div>
                  <p className="text-[12.5px] text-fg-secondary">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="max-w-[68ch]">
            <Descriptions
              columns={2}
              items={[
                { label: "鉴权方式", value: "Bearer Token（最小权限作用域）" },
                { label: "限流策略", value: "2,000 req / min / Key" },
                { label: "幂等键", value: "Header: Idempotency-Key" },
                { label: "响应格式", value: "application/json; charset=utf-8" },
              ]}
            />
          </div>
        </main>

        {/* Right Sticky Obsidian Dark SDK Console + Live Try-It Sandbox (Stripe Docs Dual-Tone) */}
        <aside
          data-theme="dark"
          className="flex flex-col gap-3.5 overflow-y-auto border-l border-border bg-canvas p-4 text-fg"
        >
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-semibold text-fg">SDK 调用示例</span>
            <Segment
              size="sm"
              value={lang}
              onChange={(v) => setLang(v as typeof lang)}
              options={[
                { value: "ts", label: "TS" },
                { value: "python", label: "Python" },
                { value: "curl", label: "cURL" },
              ]}
            />
          </div>

          <CodeBlock
            filename={`${ep.method} ${ep.path}`}
            language={lang === "ts" ? "ts" : lang === "python" ? "python" : "bash"}
            code={ep.snippets[lang]}
          />

          <div className="flex flex-col gap-2.5 rounded-[10px] border border-border bg-surface-muted p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[12.5px] font-semibold text-fg">在线调试沙箱（Try-It）</span>
              <span className="font-mono text-[11px] text-fg-muted">Sandbox Env</span>
            </div>
            <Select
              size="sm"
              label="目标边缘集群"
              value={regionParam}
              onChange={setRegionParam}
              options={[
                { value: "cn-east-1", label: "cn-east-1（华东 · 上海）" },
                { value: "cn-north-2", label: "cn-north-2（华北 · 北京）" },
                { value: "ap-southeast-1", label: "ap-southeast-1（新加坡）" },
              ]}
            />
            <Button variant="primary" size="sm" loading={running} onPress={handleSendTest}>
              <Play className="size-3.5" />
              <span>发送测试请求</span>
            </Button>
          </div>

          {lastResult && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-[12px]">
                <Chip tone="success" size="xs">
                  HTTP {lastResult.status} OK
                </Chip>
                <span className="w-num font-mono text-fg-muted">{lastResult.ms} ms</span>
              </div>
              <CodeBlock filename="response.json" language="json" code={lastResult.body} />
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
