import type {
  AgentStep,
  ApprovalRequest,
  ModelOption,
  SourceItem,
  ToolCallItem,
} from "@washi/web";

export const MODELS: ModelOption[] = [
  { id: "claude-sonnet-4.6", name: "Claude Sonnet 4.6", provider: "Anthropic" },
  { id: "gpt-5.4", name: "GPT-5.4", provider: "OpenAI" },
  { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro", provider: "Google" },
];

export interface ThreadSummary {
  id: string;
  title: string;
  updated: string;
  status: "awaiting" | "done" | "idle";
  branch: string;
  contextPercent: number;
}

export const INITIAL_THREADS: ThreadSummary[] = [
  {
    id: "token-audit",
    title: "iOS Safari 结账按钮无响应",
    updated: "刚刚",
    status: "awaiting",
    branch: "fix/safari-checkout",
    contextPercent: 42,
  },
  {
    id: "latency-trace",
    title: "支付确认接口变慢",
    updated: "2 小时前",
    status: "done",
    branch: "fix/ledger-pool",
    contextPercent: 28,
  },
  {
    id: "new-chat",
    title: "新对话",
    updated: "草稿",
    status: "idle",
    branch: "main",
    contextPercent: 8,
  },
];

export const INITIAL_STEPS: AgentStep[] = [
  { id: "s1", label: "在 iOS Safari 17 上复现", detail: "1.8s", status: "done" },
  { id: "s2", label: "定位 CheckoutButton 的事件处理", detail: "640ms", status: "done" },
  { id: "s3", label: "生成补丁和回归测试", detail: "910ms", status: "done" },
  { id: "s4", label: "写入 2 个文件", detail: "待确认", status: "waiting" },
  { id: "s5", label: "跑单元测试和 Safari e2e", detail: "待执行", status: "pending" },
];

export const INITIAL_TOOLS: ToolCallItem[] = [
  {
    id: "t1",
    name: "browser.run",
    summary: "iOS Safari 17 · 点击提交订单",
    status: "success",
    durationMs: 1820,
    input: `{ "device": "iPhone 15", "browser": "safari-17", "url": "/checkout", "action": "tap #submit-order" }`,
    output: `{
  "networkRequests": 0,
  "consoleErrors": 0,
  "events": ["pointerdown", "pointercancel"],
  "note": "pointerup 未触发"
}`,
  },
  {
    id: "t2",
    name: "fs.diff",
    summary: "src/checkout/CheckoutButton.tsx（+6 −3）",
    status: "success",
    durationMs: 118,
    input: `{ "target": "src/checkout/CheckoutButton.tsx", "dryRun": true }`,
    output: `M src/checkout/CheckoutButton.tsx      +6 −3
A src/checkout/CheckoutButton.test.tsx +24`,
  },
];

export const INITIAL_SOURCES: SourceItem[] = [
  {
    id: "src1",
    title: "touch-action - CSS | MDN",
    domain: "developer.mozilla.org",
    snippet: "设置为 none 时，浏览器不会处理该元素上的任何触摸手势。",
    badge: "M",
    tone: "neutral",
  },
  {
    id: "src2",
    title: "Pointer events are cancelled inside touch-action: none",
    domain: "bugs.webkit.org",
    snippet: "在 touch-action 为 none 的祖先元素中，Safari 会派发 pointercancel 而非 pointerup。",
    badge: "W",
    tone: "accent",
  },
  {
    id: "src3",
    title: "CHK-482 iOS 用户无法下单",
    domain: "linear.app/shop",
    snippet: "客服反馈 3 天内 27 起，全部为 iPhone 用户。",
    badge: "L",
    tone: "warning",
  },
];

export const INITIAL_APPROVAL: ApprovalRequest = {
  id: "appr-checkout-1",
  title: "写入修复补丁？",
  scope: "2 个文件",
  description: "修改 CheckoutButton.tsx 的事件处理，并新增一个回归测试。不会改动其他页面。",
  options: [
    {
      id: "apply-verify",
      label: "写入并运行测试",
      description: "单元测试 + Safari e2e，大约 40 秒",
      recommended: true,
    },
    {
      id: "draft-only",
      label: "只保留补丁",
      description: "不改动文件，我自己来合并",
    },
    {
      id: "export-native",
      label: "写入并开一个 PR",
      description: "推到 fix/safari-checkout 并 @ 前端值班",
    },
  ],
};

export interface DiffLine {
  type: "ctx" | "add" | "del";
  oldNo?: number;
  newNo?: number;
  text: string;
}

export const DIFF_LINES: DiffLine[] = [
  { type: "ctx", oldNo: 41, newNo: 41, text: "  return (" },
  { type: "ctx", oldNo: 42, newNo: 42, text: "    <button" },
  { type: "del", oldNo: 43, text: "      onPointerUp={submit}" },
  { type: "add", newNo: 43, text: "      type=\"submit\"" },
  { type: "add", newNo: 44, text: "      onClick={submit}" },
  { type: "ctx", oldNo: 44, newNo: 45, text: "      disabled={pending}" },
  { type: "del", oldNo: 45, text: "      className=\"btn btn-primary\"" },
  { type: "add", newNo: 46, text: "      className=\"btn btn-primary touch-manipulation\"" },
  { type: "ctx", oldNo: 46, newNo: 47, text: "    >" },
];

export const LATENCY_SERIES = [
  { t: "19:30", p50: 42, p95: 175 },
  { t: "19:50", p50: 45, p95: 184 },
  { t: "20:10", p50: 48, p95: 192 },
  { t: "20:20", p50: 118, p95: 690 },
  { t: "20:30", p50: 132, p95: 742 },
  { t: "20:40", p50: 64, p95: 235 },
  { t: "20:50", p50: 44, p95: 178 },
];

export const DASHBOARD_AREA = [
  { day: "12/20", current: 142000, previous: 128000 },
  { day: "12/21", current: 168000, previous: 131000 },
  { day: "12/22", current: 154000, previous: 140000 },
  { day: "12/23", current: 210000, previous: 152000 },
  { day: "12/24", current: 248000, previous: 171000 },
  { day: "12/25", current: 192000, previous: 166000 },
  { day: "12/26", current: 264000, previous: 179000 },
];

export const DASHBOARD_BARS = [
  { channel: "官网", value: 412 },
  { channel: "Mini App", value: 586 },
  { channel: "天猫", value: 344 },
  { channel: "门店", value: 198 },
  { channel: "分销", value: 126 },
];

export interface OrderRow {
  id: string;
  customer: string;
  product: string;
  amount: number;
  date: string;
  status: "paid" | "shipping" | "refunded";
}

export const RECENT_ORDERS: OrderRow[] = [
  { id: "#10482", customer: "陈思远", product: "城市通勤双肩包 · 雾灰", amount: 599, date: "12/26 21:42", status: "paid" },
  { id: "#10481", customer: "林可欣", product: "羊毛混纺围巾 × 2", amount: 458, date: "12/26 21:08", status: "shipping" },
  { id: "#10480", customer: "王浩然", product: "轻量羽绒服 · L", amount: 1299, date: "12/26 20:51", status: "paid" },
  { id: "#10479", customer: "赵一鸣", product: "保温杯 500ml", amount: 169, date: "12/26 19:33", status: "refunded" },
  { id: "#10478", customer: "周雨桐", product: "无线降噪耳机", amount: 1899, date: "12/26 18:20", status: "shipping" },
];

export const PROMPT_STARTERS = [
  {
    title: "解释一段报错",
    prompt: "TypeError: Cannot read properties of undefined (reading 'map')，出现在订单列表页，帮我看看。",
  },
  {
    title: "给登录页补测试",
    prompt: "给 src/auth/LoginForm.tsx 写单元测试，覆盖密码错误和验证码过期两种情况。",
  },
  {
    title: "整理本周发布记录",
    prompt: "根据 main 分支本周合并的 PR，写一份给运营看的更新说明。",
  },
];
