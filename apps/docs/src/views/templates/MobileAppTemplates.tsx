import { useState } from "react";
import {
  Bell,
  Briefcase,
  Clock,
  Comment,
  CreditCard,
  Eye,
  EyeSlash,
  Magnifier,
  PaperPlane,
  Person,
  Plus,
  Sparkles,
} from "@gravity-ui/icons";
import { Button, useIsDarkMode, toast } from "@washi/web/core";
import {
  ActionSheet,
  BottomTabBar,
  MobileBadge,
  MobileButton,
  MobileCard,
  MobileInput,
  MobileListGroup,
  MobileShell,
  PullToRefresh,
  ResultView,
  SwipeCell,
  WashiAppProvider,
} from "@washi/app";
import { MobileDeviceStage } from "./TemplateShell";

/* ==========================================================================
 * 13. app-mobile-office · 轻舟协同 · 移动办公与协同审批 App (@washi/app Route B)
 * ========================================================================== */

interface ApprovalTodo {
  id: string;
  title: string;
  subtitle: string;
  amount: string;
  status: "pending" | "approved" | "rejected";
}

const INITIAL_TODOS: ApprovalTodo[] = [
  { id: "ap-1", title: "华东云 GPU 临时扩容申请", subtitle: "陈知远 · 基础架构部 · 10 分钟前", amount: "¥18,400", status: "pending" },
  { id: "ap-2", title: "Q4 客户现场差旅费用报销", subtitle: "林书瑶 · 政企交付中心 · 1 小时前", amount: "¥3,260", status: "pending" },
  { id: "ap-3", title: "新员工安全密匙采购单", subtitle: "苏静怡 · 信息安全部 · 昨日", amount: "¥4,800", status: "approved" },
];

export function AppMobileOfficeView({ isThumb = false }: { isThumb?: boolean }) {
  const isDark = useIsDarkMode();
  const [tab, setTab] = useState("todo");
  const [todos, setTodos] = useState<ApprovalTodo[]>(INITIAL_TODOS);
  const [refreshing, setRefreshing] = useState(false);
  const [sheetTodo, setSheetTodo] = useState<ApprovalTodo | null>(null);
  const [reqTitle, setReqTitle] = useState("");
  const [reqAmount, setReqAmount] = useState("");
  const [reqError, setReqError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const pendingCount = todos.filter((t) => t.status === "pending").length;

  const decide = (id: string, next: "approved" | "rejected") => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, status: next } : t)));
    setSheetTodo(null);
    toast.success(next === "approved" ? "已在移动端签批同意" : "已驳回该审批单");
  };

  const handleRefresh = () => {
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshing(false);
      toast.info("已同步最新审批待办");
    }, 350);
  };

  const handleSubmitForm = () => {
    if (!reqTitle.trim()) {
      setReqError("请填写申请事由");
      return;
    }
    const created: ApprovalTodo = {
      id: `ap-${Date.now()}`,
      title: reqTitle.trim(),
      subtitle: "周予安 · 刚刚提交",
      amount: reqAmount.trim() ? `¥${reqAmount.trim()}` : "无费用",
      status: "pending",
    };
    setTodos((prev) => [created, ...prev]);
    setReqTitle("");
    setReqAmount("");
    setReqError("");
    setSubmitted(true);
  };

  return (
    <MobileDeviceStage
      platformLabel="React Native · Route B"
      packageName="@washi/app"
      title="轻舟协同 · 移动办公与审批 App"
      summary="100% 基于 @washi/app 零 DOM 原语渲染，注入 react-native 的 View / Text / Pressable / ScrollView / TextInput 即可原样运行于 iOS 与 Android。"
      capabilities={[
        "4 底部导航切换：待办 / 审批 / 发起 / 我的",
        "PullToRefresh 下拉同步与 SwipeCell 快捷操作",
        "ActionSheet 原生底部签批面板与实时计数联动",
        "MobileInput 表单校验提交后平滑进入 ResultView 结果页",
      ]}
      isThumb={isThumb}
    >
      <WashiAppProvider theme={isDark ? "dark" : "light"} locale="zh-CN">
        <MobileShell
          framed={false}
          title={tab === "todo" ? "待办审批" : tab === "create" ? "发起申请" : tab === "inbox" ? "协作通知" : "我的"}
          subtitle={tab === "todo" ? `待处理 ${pendingCount} 项` : "轻舟协同 · 企业版"}
          rightSlot={<MobileBadge label={pendingCount > 0 ? `${pendingCount} 待办` : "已清空"} tone={pendingCount > 0 ? "accent" : "success"} />}
          bottomSlot={
            <BottomTabBar
              activeId={tab}
              onChange={(next) => {
                setTab(next);
                if (next !== "create") setSubmitted(false);
              }}
              items={[
                { id: "todo", label: "待办", icon: <Clock className="size-4" />, badge: pendingCount || undefined },
                { id: "create", label: "发起", icon: <Plus className="size-4" /> },
                { id: "inbox", label: "通知", icon: <Bell className="size-4" />, badge: 2 },
                { id: "me", label: "我的", icon: <Person className="size-4" /> },
              ]}
            />
          }
        >
          {tab === "todo" && (
            <PullToRefresh
              refreshing={refreshing}
              onRefresh={handleRefresh}
              lastUpdatedLabel="刚刚更新"
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {/* Branded Enterprise Workbench Hero Card */}
                <div className="w-gov-blue-card rounded-[14px] p-3.5">
                  <div className="flex items-center justify-between text-[11.5px] opacity-85">
                    <span>轻舟协同 · 今日工作台</span>
                    <span className="w-num">12月30日 周三</span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-accent-fg/20 pt-2.5 text-center">
                    <div>
                      <div className="w-num text-[18px] font-bold">{pendingCount}</div>
                      <div className="text-[10.5px] opacity-85">待我签批</div>
                    </div>
                    <div>
                      <div className="w-num text-[18px] font-bold">3</div>
                      <div className="text-[10.5px] opacity-85">今日会议</div>
                    </div>
                    <div>
                      <div className="w-num text-[18px] font-bold">18m</div>
                      <div className="text-[10.5px] opacity-85">平均耗时</div>
                    </div>
                  </div>
                </div>

                {/* 4-Column Quick Application Launcher */}
                <div className="grid grid-cols-4 gap-2 rounded-[12px] border border-border bg-surface p-2.5">
                  {[
                    { label: "费用报销", tile: "w-icon-tile-blue", icon: <CreditCard className="size-4" />, preset: "差旅与业务招待费用报销" },
                    { label: "资源扩容", tile: "w-icon-tile-green", icon: <Sparkles className="size-4" />, preset: "华东区 GPU 临时扩容申请" },
                    { label: "合同用印", tile: "w-icon-tile-amber", icon: <Briefcase className="size-4" />, preset: "政企客户框架协议用印" },
                    { label: "采购申请", tile: "w-icon-tile-red", icon: <Clock className="size-4" />, preset: "研发安全硬件密钥采购" },
                  ].map((act) => (
                    <button
                      key={act.label}
                      type="button"
                      onClick={() => {
                        setReqTitle(act.preset);
                        setTab("create");
                      }}
                      className="flex cursor-pointer flex-col items-center gap-1.5 rounded-[8px] py-1 transition-colors hover:bg-surface-muted"
                    >
                      <span className={`${act.tile} flex size-9 items-center justify-center rounded-[10px]`}>
                        {act.icon}
                      </span>
                      <span className="text-[11px] font-medium text-fg">{act.label}</span>
                    </button>
                  ))}
                </div>

                {todos.map((item) => (
                  <SwipeCell
                    key={item.id}
                    title={`${item.title}（${item.amount}）`}
                    subtitle={
                      item.status === "approved"
                        ? `已同意 · ${item.subtitle}`
                        : item.status === "rejected"
                          ? `已驳回 · ${item.subtitle}`
                          : item.subtitle
                    }
                    actions={
                      item.status === "pending"
                        ? [
                            { id: "more", label: "签批", tone: "neutral", onPress: () => setSheetTodo(item) },
                            { id: "ok", label: "同意", tone: "accent", onPress: () => decide(item.id, "approved") },
                          ]
                        : [{ id: "done", label: item.status === "approved" ? "已批" : "已驳", tone: "neutral", onPress: () => {} }]
                    }
                  />
                ))}
              </div>
            </PullToRefresh>
          )}

          {tab === "create" &&
            (submitted ? (
              <ResultView
                tone="success"
                title="审批单已提交"
                description="已自动路由至部门直属负责人，预计 2 小时内完成审批。"
                primaryActionLabel="返回待办查看"
                onPrimaryAction={() => {
                  setSubmitted(false);
                  setTab("todo");
                }}
                secondaryActionLabel="继续发起"
                onSecondaryAction={() => setSubmitted(false)}
              />
            ) : (
              <MobileCard title="新建费用 / 资源审批单" subtitle="提交后即时进入部门待办队列">
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <MobileInput
                    label="申请事由"
                    value={reqTitle}
                    onChangeText={(v) => {
                      setReqTitle(v);
                      setReqError("");
                    }}
                    placeholder="例如：华北集群测试节点续费"
                    error={reqError}
                  />
                  <MobileInput
                    label="预算金额（元）"
                    value={reqAmount}
                    onChangeText={setReqAmount}
                    placeholder="例如：4500"
                  />
                  <MobileButton label="提交审批申请" variant="primary" fullWidth onPress={handleSubmitForm} />
                </div>
              </MobileCard>
            ))}

          {tab === "inbox" && (
            <MobileListGroup
              title="最新系统回执"
              items={[
                { id: "n1", label: "等保审计季度检查已完成", description: "合规得分 98.5，无高危风险项", value: "08:30" },
                { id: "n2", label: "你的年假余额已自动结转", description: "当前剩余年假 8.5 天", value: "昨日" },
              ]}
            />
          )}

          {tab === "me" && (
            <MobileListGroup
              title="账号与安全"
              items={[
                { id: "u1", label: "周予安", description: "基础架构与数据部 · 架构师", value: "EMP-1008" },
                { id: "u2", label: "生物识别与 MFA", description: "Face ID + 硬件密钥已绑定", value: "已开启" },
                { id: "u3", label: "离线缓存数据", description: "待办列表支持弱网只读", value: "12.4 MB" },
              ]}
            />
          )}

          <ActionSheet
            open={Boolean(sheetTodo)}
            onClose={() => setSheetTodo(null)}
            title={sheetTodo ? `审批：${sheetTodo.title}` : "审批操作"}
            items={[
              {
                id: "approve",
                label: "同意并流转下一环节",
                onPress: () => sheetTodo && decide(sheetTodo.id, "approved"),
              },
              {
                id: "reject",
                label: "驳回并通知申请人",
                tone: "danger",
                onPress: () => sheetTodo && decide(sheetTodo.id, "rejected"),
              },
            ]}
          />
        </MobileShell>
      </WashiAppProvider>
    </MobileDeviceStage>
  );
}

/* ==========================================================================
 * 14. app-fintech-assistant · 澄明财富 · 移动金融与 AI 账单助理 App (@washi/app)
 * ========================================================================== */

interface LedgerTx {
  id: string;
  merchant: string;
  category: "云服务" | "差旅" | "餐饮" | "转账";
  time: string;
  amount: number;
}

const INITIAL_TXS: LedgerTx[] = [
  { id: "tx-1", merchant: "阿里云华东算力月结", category: "云服务", time: "今日 08:12", amount: -1280 },
  { id: "tx-2", merchant: "高铁管家 · 上海虹桥→杭州东", category: "差旅", time: "昨日 19:40", amount: -73 },
  { id: "tx-3", merchant: "山野制茶 · 静安店", category: "餐饮", time: "昨日 14:22", amount: -34 },
  { id: "tx-4", merchant: "季度项目研发奖金入账", category: "转账", time: "12-26", amount: 16500 },
];

export function AppFintechAssistantView({ isThumb = false }: { isThumb?: boolean }) {
  const isDark = useIsDarkMode();
  const [tab, setTab] = useState("wallet");
  const [balance, setBalance] = useState(184620.5);
  const [masked, setMasked] = useState(false);
  const [catFilter, setCatFilter] = useState<"全部" | LedgerTx["category"]>("全部");
  const [txs, setTxs] = useState<LedgerTx[]>(INITIAL_TXS);
  const [recipient, setRecipient] = useState("陈知远 · 招行尾号 6621");
  const [amountInput, setAmountInput] = useState("500");
  const [confirmSheet, setConfirmSheet] = useState(false);
  const [txDone, setTxDone] = useState(false);

  const visibleTxs = catFilter === "全部" ? txs : txs.filter((t) => t.category === catFilter);

  const executeTransfer = () => {
    const val = Math.max(1, Number(amountInput) || 0);
    setBalance((b) => Math.max(0, Number((b - val).toFixed(2))));
    setTxs((prev) => [
      { id: `tx-${Date.now()}`, merchant: `转账至 ${recipient}`, category: "转账", time: "刚刚", amount: -val },
      ...prev,
    ]);
    setConfirmSheet(false);
    setTxDone(true);
    toast.success(`已向 ${recipient} 转出 ¥${val.toFixed(2)}`);
  };

  return (
    <MobileDeviceStage
      platformLabel="React Native · Route B"
      packageName="@washi/app"
      title="澄明财富 · 移动金融与 AI 账单助理"
      summary="克制精密的 C 端移动金融体验：告别浮夸霓虹卡片，以高对比数字排版、隐私一键脱敏、原生确认弹窗与 AI 消费洞察建立信任感。"
      capabilities={[
        "资产总览支持一键隐私脱敏显示与分类流水过滤",
        "模拟转账经原生 ActionSheet 二次确认后实时扣减余额并写入顶部流水",
        "AI 账单洞察子页提供订阅重叠与月度支出优化建议",
      ]}
      controls={
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="xs" onPress={() => setMasked((m) => !m)}>
            {masked ? <Eye className="size-3.5" /> : <EyeSlash className="size-3.5" />}
            <span>{masked ? "显示金额" : "隐私脱敏"}</span>
          </Button>
          <Button variant="secondary" size="xs" onPress={() => setTab("transfer")}>
            快捷测试转账
          </Button>
        </div>
      }
      isThumb={isThumb}
    >
      <WashiAppProvider theme={isDark ? "dark" : "light"} locale="zh-CN">
        <MobileShell
          framed={false}
          title={tab === "wallet" ? "总览资产" : tab === "transfer" ? "极速转账" : "AI 账单洞察"}
          subtitle="澄明财富 · 安全托管"
          rightSlot={
            <MobileBadge
              label={masked ? "隐私中" : "实时"}
              tone={masked ? "neutral" : "success"}
            />
          }
          bottomSlot={
            <BottomTabBar
              activeId={tab}
              onChange={(next) => {
                setTab(next);
                if (next !== "transfer") setTxDone(false);
              }}
              items={[
                { id: "wallet", label: "资产", icon: <CreditCard className="size-4" /> },
                { id: "transfer", label: "转账", icon: <Briefcase className="size-4" /> },
                { id: "ai", label: "洞察", icon: <Sparkles className="size-4" /> },
              ]}
            />
          }
        >
          {tab === "wallet" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {/* Luminous Sculpted Soft-Blue Wealth Card (BoardUI Finance Daylight Craft) */}
              <div className="w-soft-blue-card rounded-[16px] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11.5px] font-medium text-fg-secondary">可用活期资产（CNY）</span>
                  <button
                    type="button"
                    onClick={() => setMasked((m) => !m)}
                    className="w-inner-tile cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-medium text-fg"
                  >
                    {masked ? "显示金额" : "隐私隐藏"}
                  </button>
                </div>
                <div className="w-num mt-1.5 text-[28px] font-bold tracking-[-0.025em] text-fg">
                  {masked ? "¥ ••••••" : `¥${balance.toLocaleString("zh-CN", { minimumFractionDigits: 2 })}`}
                </div>
                <div className="mt-1.5 flex items-center gap-2 text-[11px]">
                  <span className="rounded-full bg-success-soft px-2 py-0.5 font-semibold text-success-fg">
                    昨日 +¥19.42
                  </span>
                  <span className="text-fg-secondary">年化 2.85% · 实时计息</span>
                </div>
                <div className="mt-3.5 grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setTab("transfer")}
                    className="cursor-pointer rounded-[8px] bg-accent py-2 text-[12px] font-medium text-accent-fg"
                  >
                    极速转账
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab("ai")}
                    className="cursor-pointer rounded-[8px] border border-border bg-surface py-2 text-[12px] font-medium text-fg"
                  >
                    AI 洞察
                  </button>
                  <button
                    type="button"
                    onClick={() => toast.info("已导出本月对账单 PDF")}
                    className="cursor-pointer rounded-[8px] border border-border bg-surface py-2 text-[12px] font-medium text-fg"
                  >
                    月度账单
                  </button>
                </div>
              </div>

              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {(["全部", "云服务", "差旅", "餐饮", "转账"] as const).map((cat) => (
                  <MobileButton
                    key={cat}
                    label={cat}
                    size="sm"
                    variant={catFilter === cat ? "primary" : "secondary"}
                    onPress={() => setCatFilter(cat)}
                  />
                ))}
              </div>

              <MobileListGroup
                title={`近期流水（${visibleTxs.length} 笔）`}
                items={visibleTxs.map((t) => ({
                  id: t.id,
                  label: t.merchant,
                  description: `${t.category} · ${t.time}`,
                  value: masked
                    ? "••••"
                    : `${t.amount > 0 ? "+" : "-"}¥${Math.abs(t.amount).toLocaleString()}`,
                }))}
              />
            </div>
          )}

          {tab === "transfer" &&
            (txDone ? (
              <ResultView
                tone="success"
                title="转账已实时到账"
                description={`收款账户：${recipient}，余额已同步更新。`}
                primaryActionLabel="返回资产查看流水"
                onPrimaryAction={() => {
                  setTxDone(false);
                  setTab("wallet");
                }}
                secondaryActionLabel="再转一笔"
                onSecondaryAction={() => setTxDone(false)}
              />
            ) : (
              <MobileCard title="同行 / 跨行实时转账" subtitle="零手续费 · 生物识别二次确认">
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <MobileInput label="收款人账户" value={recipient} onChangeText={setRecipient} />
                  <MobileInput label="转账金额（元）" value={amountInput} onChangeText={setAmountInput} />
                  <MobileButton
                    label="核对并确认转账"
                    variant="primary"
                    fullWidth
                    onPress={() => setConfirmSheet(true)}
                  />
                </div>
              </MobileCard>
            ))}

          {tab === "ai" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <MobileCard title="12 月支出结构摘要" subtitle="AI 账单引擎 · 基于近 90 天流水">
                <div style={{ fontSize: 13, lineHeight: "20px" }}>
                  本月支出较上月下降 11.4%。检测到 2 项闲置云主机按量计费仍在扣款，关闭后预计每月节省 ¥420。
                </div>
              </MobileCard>
              <MobileListGroup
                title="可执行省钱建议"
                items={[
                  { id: "s1", label: "释放 2 台低负载测试实例", description: "连续 14 天 CPU < 3%", value: "省 ¥420/月" },
                  { id: "s2", label: "合并重复云盘会员订阅", description: "两个账号均开通自动续费", value: "省 ¥30/月" },
                ]}
              />
            </div>
          )}

          <ActionSheet
            open={confirmSheet}
            onClose={() => setConfirmSheet(false)}
            title={`确认向 ${recipient} 转出 ¥${amountInput}？`}
            items={[
              { id: "pay", label: "Face ID 验证并立即转出", onPress: executeTransfer },
            ]}
          />
        </MobileShell>
      </WashiAppProvider>
    </MobileDeviceStage>
  );
}

/* ==========================================================================
 * app-team-messenger · 轻语 IM · 企业移动协同与 AI 会议助理 App (@washi/app)
 * ========================================================================== */

interface ChatThread {
  id: string;
  name: string;
  dept: string;
  unread: number;
  lastTime: string;
  messages: Array<{ id: string; sender: string; mine?: boolean; time: string; body: string }>;
}

const INITIAL_THREADS: ChatThread[] = [
  {
    id: "ch-1",
    name: "核心架构交付群",
    dept: "18 人 · 项目群",
    unread: 2,
    lastTime: "09:14",
    messages: [
      { id: "m1", sender: "陈知远", time: "09:10", body: "华东节点灰度发布已完成，P99 延迟从 48ms 降至 19ms。" },
      { id: "m2", sender: "苏静怡", time: "09:14", body: "等保审计规则同步无异常，可以推进全量切流。" },
    ],
  },
  {
    id: "ch-2",
    name: "AI 会议纪要助手",
    dept: "智能机器人",
    unread: 1,
    lastTime: "08:50",
    messages: [
      {
        id: "m3",
        sender: "AI 助手",
        time: "08:50",
        body: "已整理《Q1 商业化路线对齐会》3 项待办：1) 本周五完成计费网关压测；2) 输出大客户 SSO 白皮书；3) 下周一同步移动端发版清单。",
      },
    ],
  },
  {
    id: "ch-3",
    name: "林书瑶 · 政企交付",
    dept: "直连会话",
    unread: 0,
    lastTime: "昨日",
    messages: [
      { id: "m4", sender: "林书瑶", time: "昨日 17:30", body: "客户侧已确认最终验收单，明天上午安排签章归档。" },
    ],
  },
];

export function AppTeamMessengerView({ isThumb = false }: { isThumb?: boolean }) {
  const isDark = useIsDarkMode();
  const [tab, setTab] = useState("chats");
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [draftMsg, setDraftMsg] = useState("");
  const [summarySheet, setSummarySheet] = useState(false);

  const totalUnread = threads.reduce((acc, t) => acc + t.unread, 0);
  const activeThread = threads.find((t) => t.id === activeThreadId) ?? null;
  const visibleThreads = threads.filter((t) =>
    !search.trim() ? true : t.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  const openThread = (id: string) => {
    setActiveThreadId(id);
    setThreads((prev) => prev.map((t) => (t.id === id ? { ...t, unread: 0 } : t)));
  };

  const sendMessage = (text?: string) => {
    const body = (text ?? draftMsg).trim();
    if (!body || !activeThread) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              lastTime: "刚刚",
              messages: [
                ...t.messages,
                { id: `m-${Date.now()}`, sender: "周予安", mine: true, time: "刚刚", body },
              ],
            }
          : t
      )
    );
    setDraftMsg("");
    toast.success("消息已发送");
  };

  return (
    <MobileDeviceStage
      platformLabel="React Native · Route B"
      packageName="@washi/app"
      title="轻语 IM · 企业即时通讯与 AI 纪要 App"
      summary="100% 基于 @washi/app 零 DOM 原语，涵盖企业会话列表、未读清零、双人/群聊实时发消息与 AI 会议纪要一键提炼。"
      capabilities={[
        "会话列表搜索过滤 + 点击自动清零未读角标",
        "进入聊天详情页支持实时发送消息与快捷回复",
        "ActionSheet 唤起 AI 会议纪要提取并写入群聊",
      ]}
      isThumb={isThumb}
    >
      <WashiAppProvider theme={isDark ? "dark" : "light"} locale="zh-CN">
        <MobileShell
          framed={false}
          title={activeThread ? activeThread.name : tab === "chats" ? "消息" : tab === "ai" ? "AI 纪要" : "通讯录"}
          subtitle={activeThread ? activeThread.dept : "轻语协同 · 已加密"}
          rightSlot={
            activeThread ? (
              <MobileButton label="返回" size="sm" variant="secondary" onPress={() => setActiveThreadId(null)} />
            ) : (
              <MobileBadge label={totalUnread > 0 ? `${totalUnread} 未读` : "已读"} tone={totalUnread > 0 ? "accent" : "neutral"} />
            )
          }
          bottomSlot={
            !activeThread ? (
              <BottomTabBar
                activeId={tab}
                onChange={setTab}
                items={[
                  { id: "chats", label: "消息", icon: <Comment className="size-4" />, badge: totalUnread || undefined },
                  { id: "ai", label: "AI 纪要", icon: <Sparkles className="size-4" /> },
                  { id: "contacts", label: "通讯录", icon: <Person className="size-4" /> },
                ]}
              />
            ) : undefined
          }
        >
          {activeThread ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {activeThread.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col gap-1 rounded-[10px] border p-3 text-[12.5px] leading-[19px] ${
                      m.mine
                        ? "ml-6 border-accent/25 bg-accent-soft text-fg"
                        : "mr-6 border-border bg-surface text-fg"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] text-fg-muted">
                      <span className="font-medium text-fg">{m.sender}</span>
                      <span className="w-num">{m.time}</span>
                    </div>
                    <div>{m.body}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {["收到，马上跟进", "同意切流发布"].map((quick) => (
                  <MobileButton
                    key={quick}
                    label={quick}
                    size="sm"
                    variant="secondary"
                    onPress={() => sendMessage(quick)}
                  />
                ))}
                <MobileButton
                  label="AI 总结"
                  size="sm"
                  variant="secondary"
                  onPress={() => setSummarySheet(true)}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <MobileInput
                  value={draftMsg}
                  onChangeText={setDraftMsg}
                  placeholder="输入消息内容…"
                />
                <MobileButton
                  label="发送消息"
                  variant="primary"
                  fullWidth
                  onPress={() => sendMessage()}
                />
              </div>
            </div>
          ) : tab === "chats" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <MobileInput
                value={search}
                onChangeText={setSearch}
                placeholder="搜索群聊或联系人…"
              />
              <MobileListGroup
                title={`最近会话（${visibleThreads.length}）`}
                items={visibleThreads.map((t) => ({
                  id: t.id,
                  label: t.name,
                  description: t.messages[t.messages.length - 1]?.body ?? "",
                  value: t.unread > 0 ? `${t.unread} 条未读` : t.lastTime,
                  onPress: () => openThread(t.id),
                }))}
              />
              <div className="flex items-center justify-between rounded-[10px] border border-border bg-surface px-3 py-2 text-[11.5px] text-fg-muted">
                <span className="flex items-center gap-1.5">
                  <Magnifier className="size-3.5" />
                  <span>点击任意会话进入即时对话</span>
                </span>
                <PaperPlane className="size-3.5 text-accent" />
              </div>
            </div>
          ) : tab === "ai" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <MobileCard title="今日自动会议纪要" subtitle="3 场会议已提炼 · 5 项待办">
                <div style={{ fontSize: 12.5, lineHeight: "20px" }}>
                  1. 华东节点 P99 已稳定至 19ms，同意今日 14:00 全量切流。{"\n"}
                  2. 本周五前交付计费网关压测报告与大客户 SSO 对接指南。
                </div>
              </MobileCard>
              <MobileButton
                label="转发纪要至核心架构交付群"
                variant="primary"
                fullWidth
                onPress={() => {
                  openThread("ch-1");
                  toast.success("已定位至核心架构交付群");
                }}
              />
            </div>
          ) : (
            <MobileListGroup
              title="常用联系人"
              items={[
                { id: "c1", label: "陈知远", description: "基础架构与数据部 · 架构师", value: "在线", onPress: () => openThread("ch-1") },
                { id: "c2", label: "林书瑶", description: "政企交付中心 · 交付总监", value: "在线", onPress: () => openThread("ch-3") },
                { id: "c3", label: "苏静怡", description: "信息安全合规部 · 负责人", value: "会议中", onPress: () => openThread("ch-1") },
              ]}
            />
          )}

          <ActionSheet
            open={summarySheet}
            onClose={() => setSummarySheet(false)}
            title="AI 群聊提炼动作"
            items={[
              {
                id: "sum-post",
                label: "生成决策摘要并发送到当前会话",
                onPress: () => {
                  setSummarySheet(false);
                  sendMessage("[AI 摘要] 结论：华东灰度 P99=19ms 且等保审计通过，批准今日全量切流。");
                },
              },
            ]}
          />
        </MobileShell>
      </WashiAppProvider>
    </MobileDeviceStage>
  );
}
