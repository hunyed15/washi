import { useEffect, useRef, useState } from "react";
import {
  ArrowRotateLeft,
  Check,
  Copy,
  FileCode,
  Speedometer,
} from "@gravity-ui/icons";
import {
  AgentAvatar,
  AgentProgress,
  ApprovalCard,
  AssistantMessage,
  Card,
  Chip,
  ComposerPanel,
  KpiCard,
  ReasoningPanel,
  Segment,
  SourcesBar,
  ToolCallCard,
  UserMessage,
  cn,
  type AgentStep,
  type ApprovalRequest,
  type AttachmentItem,
  type EffortLevel,
  type PermissionMode,
  type QueuedPrompt,
} from "@washi/web";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip as ReTooltip, XAxis, YAxis } from "recharts";
import {
  DIFF_LINES,
  INITIAL_APPROVAL,
  INITIAL_SOURCES,
  INITIAL_STEPS,
  INITIAL_TOOLS,
  LATENCY_SERIES,
  MODELS,
  PROMPT_STARTERS,
  type ThreadSummary,
} from "../data/demo";

export interface InspectorState {
  applied: boolean;
  decisionLabel?: string;
  contextPercent: number;
  stepsDone: number;
  stepsTotal: number;
}

export function WorkspaceInspector({
  state,
  onResetApproval,
}: {
  state: InspectorState;
  onResetApproval?: () => void;
}) {
  const [tab, setTab] = useState<"diff" | "usage">("diff");
  const [copied, setCopied] = useState(false);

  const rawDiff = DIFF_LINES.map((l) =>
    `${l.type === "add" ? "+" : l.type === "del" ? "-" : " "} ${l.text}`
  ).join("\n");

  const handleCopy = () => {
    navigator.clipboard?.writeText(rawDiff).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-separator px-4 py-3">
        <Segment
          size="xs"
          layoutId="inspector-seg"
          ariaLabel="检查器视图"
          value={tab}
          onChange={setTab}
          options={[
            { value: "diff", label: "产物变更", badge: 2 },
            { value: "usage", label: "上下文" },
          ]}
        />
        <Chip tone={state.applied ? "success" : "warning"} size="xs">
          {state.applied ? "已验证" : "待写入"}
        </Chip>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {tab === "diff" ? (
          <div className="flex flex-col gap-3.5">
            {/* Staged files list */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between rounded-[12px] bg-canvas px-3 py-2 shadow-[0_0_0_1px_var(--w-border)]">
                <span className="flex min-w-0 items-center gap-2">
                  <FileCode className="size-3.5 shrink-0 text-accent" />
                  <span className="truncate font-mono text-[12px] font-medium text-fg">
                    src/checkout/CheckoutButton.tsx
                  </span>
                </span>
                <span className="w-num shrink-0 font-mono text-[11.5px] text-success-fg">+6 -4</span>
              </div>
              <div className="flex items-center justify-between rounded-[12px] bg-canvas px-3 py-2">
                <span className="flex min-w-0 items-center gap-2">
                  <FileCode className="size-3.5 shrink-0 text-fg-muted" />
                  <span className="truncate font-mono text-[12px] text-fg-secondary">
                    src/checkout/CheckoutButton.test.tsx
                  </span>
                </span>
                <span className="shrink-0 text-[11.5px] text-fg-muted">
                  {state.applied ? "已写入" : "新增测试"}
                </span>
              </div>
            </div>

            {/* Diff card */}
            <div className="overflow-hidden rounded-[14px] bg-canvas shadow-[0_0_0_1px_var(--w-border)]">
              <div className="flex items-center justify-between border-b border-separator px-3 py-2">
                <span className="font-mono text-[11.5px] text-fg-secondary">CheckoutButton.tsx (L41–L49)</span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] text-fg-secondary transition-colors hover:bg-surface-muted hover:text-fg"
                >
                  {copied ? <Check className="h-3 w-3 text-success-fg" /> : <Copy className="h-3 w-3" />}
                  <span>{copied ? "已复制" : "复制"}</span>
                </button>
              </div>
              <div className="overflow-x-auto py-1.5 font-mono text-[11.5px] leading-[19px]">
                {DIFF_LINES.map((line, i) => (
                  <div
                    key={i}
                    className={cn(
                      "flex px-2.5 whitespace-pre",
                      line.type === "add" && "bg-success-soft/75 text-success-fg",
                      line.type === "del" && "bg-danger-soft/75 text-danger-fg",
                      line.type === "ctx" && "text-fg-secondary"
                    )}
                  >
                    <span className="w-num w-6 shrink-0 select-none text-fg-muted/70">
                      {line.newNo ?? line.oldNo ?? ""}
                    </span>
                    <span className="w-3.5 shrink-0 select-none">
                      {line.type === "add" ? "+" : line.type === "del" ? "-" : " "}
                    </span>
                    <span>{line.text}</span>
                  </div>
                ))}
              </div>
            </div>

            {state.applied && (
              <div className="rounded-[12px] bg-success-soft/65 px-3 py-2.5 text-[12.5px] text-success-fg">
                <div className="font-medium">已应用：{state.decisionLabel}</div>
                <div className="mt-0.5 opacity-90">单元测试 18 项、Safari e2e 3 项全部通过。</div>
                {onResetApproval && (
                  <button
                    type="button"
                    onClick={onResetApproval}
                    className="mt-2 inline-flex cursor-pointer items-center gap-1 rounded-full bg-surface px-2.5 py-1 text-[11.5px] font-medium text-fg shadow-thumb"
                  >
                    <ArrowRotateLeft className="size-3" />
                    <span>重置审批演示</span>
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3.5">
            <div className="rounded-[14px] bg-canvas p-3.5 shadow-[0_0_0_1px_var(--w-border)]">
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-medium text-fg">上下文窗口占用</span>
                <span className="w-num font-semibold text-accent">{state.contextPercent}%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-muted">
                <div
                  className="h-full rounded-full bg-accent transition-[width] duration-[var(--w-dur-base)]"
                  style={{ width: `${state.contextPercent}%` }}
                />
              </div>
              <div className="w-num mt-2 flex justify-between text-[11.5px] text-fg-muted">
                <span>{state.contextPercent * 2000 > 0 ? `${(state.contextPercent * 2000).toLocaleString()} / 200,000 tokens` : ""}</span>
                <span>剩余 115.8k</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-[12px] bg-canvas p-3 shadow-[0_0_0_1px_var(--w-border)]">
                <div className="text-[11.5px] text-fg-muted">任务完成度</div>
                <div className="w-num mt-1 text-[18px] font-semibold text-fg">
                  {state.stepsDone} / {state.stepsTotal}
                </div>
              </div>
              <div className="rounded-[12px] bg-canvas p-3 shadow-[0_0_0_1px_var(--w-border)]">
                <div className="text-[11.5px] text-fg-muted">工具总耗时</div>
                <div className="w-num mt-1 text-[18px] font-semibold text-fg">498ms</div>
              </div>
            </div>

            <div className="rounded-[14px] bg-canvas p-3.5 shadow-[0_0_0_1px_var(--w-border)]">
              <div className="text-[12.5px] font-medium text-fg">已读取的文件</div>
              <ul className="mt-2 space-y-1.5 text-[12px] text-fg-secondary">
                <li className="flex justify-between">
                  <span className="font-mono">CheckoutButton.tsx</span>
                  <span className="w-num text-fg-muted">2.4k</span>
                </li>
                <li className="flex justify-between">
                  <span className="font-mono">CheckoutForm.tsx</span>
                  <span className="w-num text-fg-muted">3.1k</span>
                </li>
                <li className="flex justify-between">
                  <span className="font-mono">checkout.css</span>
                  <span className="w-num text-fg-muted">2.8k</span>
                </li>
                <li className="flex justify-between">
                  <span className="font-mono">safari-console.log</span>
                  <span className="w-num text-fg-muted">1.9k</span>
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface ExtraTurn {
  id: string;
  user: string;
  assistant: string;
  streaming?: boolean;
  model: string;
}

export interface AgentWorkspaceViewProps {
  thread: ThreadSummary;
  replaySignal: number;
  onInspectorStateChange: (state: InspectorState) => void;
  resetSignal: number;
}

export function AgentWorkspaceView({
  thread,
  replaySignal,
  onInspectorStateChange,
  resetSignal,
}: AgentWorkspaceViewProps) {
  const [draft, setDraft] = useState("");
  const [modelId, setModelId] = useState(MODELS[0].id);
  const [effort, setEffort] = useState<EffortLevel>("balanced");
  const [permission, setPermission] = useState<PermissionMode>("ask");
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  const [queued, setQueued] = useState<QueuedPrompt[]>([]);
  const [steps, setSteps] = useState<AgentStep[]>(INITIAL_STEPS);
  const [approval, setApproval] = useState<ApprovalRequest>(INITIAL_APPROVAL);
  const [streaming, setStreaming] = useState(false);
  const [extraTurns, setExtraTurns] = useState<ExtraTurn[]>([]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  // Sync Inspector state up to shell
  useEffect(() => {
    const done = steps.filter((s) => s.status === "done").length;
    onInspectorStateChange({
      applied: Boolean(approval.resolved && !approval.resolved.skipped),
      decisionLabel: approval.resolved?.optionLabel,
      contextPercent: thread.contextPercent + extraTurns.length * 4,
      stepsDone: done,
      stepsTotal: steps.length,
    });
  }, [steps, approval, thread.contextPercent, extraTurns.length, onInspectorStateChange]);

  // Reset approval when requested from Inspector
  useEffect(() => {
    if (resetSignal === 0) return;
    setApproval(INITIAL_APPROVAL);
    setSteps(INITIAL_STEPS);
  }, [resetSignal]);

  // Replay animation when top header button clicked
  useEffect(() => {
    if (replaySignal === 0) return;
    clearTimers();
    setApproval(INITIAL_APPROVAL);
    setStreaming(true);
    setSteps(
      INITIAL_STEPS.map((s, i) => ({
        ...s,
        status: i === 0 ? "active" : "pending",
      }))
    );

    const t1 = window.setTimeout(() => {
      setSteps((prev) =>
        prev.map((s, i) => ({ ...s, status: i === 0 ? "done" : i === 1 ? "active" : "pending" }))
      );
    }, 900);

    const t2 = window.setTimeout(() => {
      setSteps((prev) =>
        prev.map((s, i) => ({ ...s, status: i < 2 ? "done" : i === 2 ? "active" : "pending" }))
      );
    }, 1800);

    const t3 = window.setTimeout(() => {
      setSteps(INITIAL_STEPS);
      setStreaming(false);
    }, 2700);

    timersRef.current.push(t1, t2, t3);
  }, [replaySignal]);

  const activeModelName = MODELS.find((m) => m.id === modelId)?.name ?? MODELS[0].name;

  const handleDecide = (optionId: string, note?: string) => {
    const chosen = approval.options.find((o) => o.id === optionId);
    const now = new Date();
    const decidedAt = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    setApproval({
      ...approval,
      resolved: {
        optionId,
        optionLabel: chosen?.label ?? optionId,
        note,
        decidedAt,
      },
    });

    if (optionId === "draft-only") {
      setSteps((prev) =>
        prev.map((s) =>
          s.id === "s4" ? { ...s, status: "done", detail: "保留草稿" } : s
        )
      );
      return;
    }

    setStreaming(true);
    setSteps((prev) =>
      prev.map((s) =>
        s.id === "s4"
          ? { ...s, status: "done", detail: "已批准" }
          : s.id === "s5"
            ? { ...s, status: "active", detail: "构建中" }
            : s
      )
    );

    const t = window.setTimeout(() => {
      setSteps((prev) =>
        prev.map((s) => (s.id === "s5" ? { ...s, status: "done", detail: "通过" } : s))
      );
      setStreaming(false);
    }, 1400);
    timersRef.current.push(t);
  };

  const handleSkip = () => {
    const now = new Date();
    const decidedAt = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    setApproval({
      ...approval,
      resolved: {
        optionId: "skipped",
        optionLabel: "已跳过写入",
        skipped: true,
        decidedAt,
      },
    });
    setSteps((prev) =>
      prev.map((s) => (s.id === "s4" ? { ...s, status: "done", detail: "已跳过" } : s))
    );
  };

  const runPrompt = (text: string) => {
    const id = `turn-${Date.now()}`;
    setStreaming(true);
    setExtraTurns((prev) => [
      ...prev,
      { id, user: text, assistant: "", streaming: true, model: activeModelName },
    ]);

    window.setTimeout(() => {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
    }, 40);

    const reply =
      `收到。我先看了相关代码，「${text.slice(0, 24)}${text.length > 24 ? "…" : ""}」大概需要改 2 到 3 个文件。` +
      `我会先列出修改点和影响范围，确认后再动手。`;

    const t = window.setTimeout(() => {
      setExtraTurns((prev) =>
        prev.map((turn) => (turn.id === id ? { ...turn, assistant: reply, streaming: false } : turn))
      );
      setStreaming(false);
    }, 1300);
    timersRef.current.push(t);
  };

  const handleSubmit = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    setAttachments([]);
    if (streaming) {
      setQueued((prev) => [...prev, { id: `q-${Date.now()}`, text }]);
      return;
    }
    runPrompt(text);
  };

  const handleAddDemoAttachment = () => {
    const sample: AttachmentItem[] = [
      { id: "a1", name: "CheckoutForm.tsx", kind: "file", meta: "3.1 KB" },
      { id: "a2", name: "safari-console.log", kind: "file", meta: "12 KB" },
      { id: "a3", name: "AppShell.tsx", kind: "file", meta: "1.8 KB" },
    ];
    const next = sample.find((s) => !attachments.some((a) => a.id === s.id));
    if (next) setAttachments((prev) => [...prev, next]);
  };

  const composerStatus = streaming
    ? "streaming"
    : thread.id === "token-audit" && !approval.resolved
      ? "awaiting"
      : "ready";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Scrollable conversation stream */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 pt-2 pb-6 md:px-6">
        <div className="mx-auto flex w-full max-w-[var(--w-reading)] flex-col gap-6">
          {thread.id === "token-audit" && (
            <>
              <UserMessage
                content="结账页在 iOS Safari 上点「提交订单」没反应，帮我查一下原因。改代码前先让我确认。"
                attachments={[{ name: "src/checkout/CheckoutButton.tsx" }]}
                timestamp="22:28"
              />

              <AssistantMessage
                agentName="助手"
                modelName={activeModelName}
                streaming={streaming}
                copyText="问题出在按钮的 pointerup 事件被父级 touch-action: none 吞掉了，改用 onClick 并移除父级的 touch-action 即可。"
              >
                <ReasoningPanel
                  durationSec={12}
                  streaming={streaming}
                  summary="在 iOS Safari 17 上复现：点击后没有请求发出，控制台无报错。CheckoutButton 用的是 onPointerUp，而外层 .checkout-sheet 设置了 touch-action: none 用来做下拉关闭，Safari 在这种情况下不会把 pointerup 派发给子元素。Chrome 和 Android 不受影响。"
                />

                <AgentProgress steps={steps} />

                <div className="flex flex-col gap-2">
                  {INITIAL_TOOLS.map((tool) => (
                    <ToolCallCard key={tool.id} tool={tool} />
                  ))}
                </div>

                <p className="text-[14.5px] leading-[24px] text-fg">
                  原因找到了：按钮监听的是{" "}
                  <code className="rounded-[6px] bg-surface-muted px-1.5 py-0.5 font-mono text-[12.5px]">
                    onPointerUp
                  </code>
                  ，外层弹层又设了{" "}
                  <code className="rounded-[6px] bg-surface-muted px-1.5 py-0.5 font-mono text-[12.5px]">
                    touch-action: none
                  </code>
                  ，iOS Safari 会把这次点击当成拖拽手势吞掉。改成 onClick，并把 touch-action 只限定在顶部的拖拽条上就行。补丁在右侧。
                </p>

                {/* Inline Generative UI summary cards */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <KpiCard
                    compact
                    label="受影响的结账会话"
                    value="1,204"
                    trend={{ value: "近 24 小时", direction: "flat" }}
                    footnote="全部来自 iOS Safari 16.4 及以上"
                    tone="warning"
                    sparkline={[120, 180, 160, 210, 240, 294]}
                  />
                  <KpiCard
                    compact
                    label="结账放弃率（iOS）"
                    value={approval.resolved && !approval.resolved.skipped ? "3.1%" : "9.4%"}
                    trend={
                      approval.resolved && !approval.resolved.skipped
                        ? { value: "6.3%", direction: "down", positive: true }
                        : { value: "6.1%", direction: "up", positive: false }
                    }
                    footnote="全站平均 3.3%"
                    tone="accent"
                    icon={<Speedometer className="size-3.5" />}
                  />
                </div>

                <ApprovalCard
                  request={approval}
                  onDecide={handleDecide}
                  onSkip={handleSkip}
                />

                <SourcesBar sources={INITIAL_SOURCES} />
              </AssistantMessage>
            </>
          )}

          {thread.id === "latency-trace" && (
            <>
              <UserMessage
                content="昨晚 20:14 发布后支付确认 P95 从 180ms 涨到 740ms，帮我定位根因并给出回滚后的对比趋势。"
                timestamp="20:48"
              />

              <AssistantMessage
                agentName="助手"
                modelName="Claude Sonnet 4.6"
                copyText="根因是重试中间件未透传 request_id，导致 webhook 重放生成新幂等键并占满连接池；20:36 回滚后 P95 已回落至 178ms。"
              >
                <ReasoningPanel
                  durationSec={18}
                  summary="比对 20:10–20:50 的慢查询日志与发布记录，发现 2.18.0 的 retryMiddleware 丢失了上游 x-request-id，造成连接池在 12 分钟内达到上限。"
                />

                <p className="text-[14.5px] leading-[24px] text-fg">
                  已定位根因：重试中间件丢失了{" "}
                  <code className="rounded-[6px] bg-surface-muted px-1.5 py-0.5 font-mono text-[12.5px]">
                    x-request-id
                  </code>
                  ，webhook 重放生成重复幂等键导致连接池排队。20:36 回滚至 <span className="w-num font-mono text-[13px]">2.17.9</span> 后，P95 已恢复至{" "}
                  <strong className="w-num font-semibold">178ms</strong>。
                </p>

                {/* Inline Generative UI Chart Card */}
                <Card elevation="paper" padding="md">
                  <Card.Header>
                    <div>
                      <Card.Title>支付确认延迟趋势（P95 / P50）</Card.Title>
                      <Card.Description>20:14 异常抬升，20:36 回滚止血</Card.Description>
                    </div>
                    <Chip tone="success" size="xs">
                      已恢复 178ms
                    </Chip>
                  </Card.Header>
                  <Card.Body className="h-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={LATENCY_SERIES} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
                        <defs>
                          <linearGradient id="w-lat-p95" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--w-chart-1)" stopOpacity={0.22} />
                            <stop offset="100%" stopColor="var(--w-chart-1)" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="var(--w-separator)" vertical={false} />
                        <XAxis dataKey="t" tick={{ fontSize: 11, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
                        <ReTooltip
                          contentStyle={{
                            background: "var(--w-overlay)",
                            border: "1px solid var(--w-border)",
                            borderRadius: 12,
                            fontSize: 12,
                            boxShadow: "var(--w-shadow-overlay)",
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="p95"
                          name="P95 (ms)"
                          stroke="var(--w-chart-1)"
                          strokeWidth={2}
                          fill="url(#w-lat-p95)"
                          isAnimationActive={false}
                        />
                        <Area
                          type="monotone"
                          dataKey="p50"
                          name="P50 (ms)"
                          stroke="var(--w-chart-3)"
                          strokeWidth={1.75}
                          fill="transparent"
                          isAnimationActive={false}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </Card.Body>
                </Card>

                <SourcesBar sources={INITIAL_SOURCES.slice(0, 2)} />
              </AssistantMessage>
            </>
          )}

          {thread.id === "new-chat" && extraTurns.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <AgentAvatar size="lg" />
              <h2 className="mt-4 text-[22px] font-semibold tracking-[-0.02em] text-fg">
                有什么可以帮你？
              </h2>
              <p className="mt-1.5 max-w-[420px] text-[14px] text-fg-secondary">
                可以直接描述问题，或者拖入文件、日志和截图。
              </p>

              <div className="mt-6 grid w-full max-w-[600px] grid-cols-1 gap-2.5 sm:grid-cols-3">
                {PROMPT_STARTERS.map((s) => (
                  <button
                    key={s.title}
                    type="button"
                    onClick={() => runPrompt(s.prompt)}
                    className="w-paper flex cursor-pointer flex-col items-start rounded-[16px] p-3.5 text-left transition-shadow duration-[var(--w-dur-fast)] hover:shadow-raised"
                  >
                    <span className="text-[13.5px] font-medium text-fg">{s.title}</span>
                    <span className="mt-1 line-clamp-2 text-[12px] leading-[17px] text-fg-secondary">
                      {s.prompt}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Extra interactive turns submitted by user */}
          {extraTurns.map((turn) => (
            <div key={turn.id} className="flex flex-col gap-5">
              <UserMessage content={turn.user} timestamp="刚刚" />
              <AssistantMessage
                agentName="助手"
                modelName={turn.model}
                streaming={turn.streaming}
                copyText={turn.assistant}
              >
                {turn.streaming ? (
                  <ReasoningPanel
                    streaming
                    summary="正在阅读相关文件…"
                  />
                ) : (
                  <p className="text-[14.5px] leading-[24px] text-fg">{turn.assistant}</p>
                )}
              </AssistantMessage>
            </div>
          ))}
        </div>
      </div>

      {/* Pinned Floating Composer */}
      <div className="shrink-0 px-4 pt-1 pb-4 md:px-6">
        <ComposerPanel
          value={draft}
          onChange={setDraft}
          onSubmit={handleSubmit}
          onStop={() => {
            clearTimers();
            setStreaming(false);
          }}
          status={composerStatus}
          branch={thread.branch}
          workspace="shop-web"
          contextPercent={Math.min(96, thread.contextPercent + extraTurns.length * 4)}
          models={MODELS}
          selectedModel={modelId}
          onModelChange={setModelId}
          effort={effort}
          onEffortChange={setEffort}
          permission={permission}
          onPermissionChange={setPermission}
          mentions={[
            { id: "m1", label: "checkout.tsx", meta: "src/pages/checkout.tsx" },
            { id: "m2", label: "useCart.ts", meta: "src/hooks/useCart.ts" },
            { id: "m3", label: "payment-api", meta: "接口契约与重试规范" },
          ]}
          commands={[
            { id: "c1", command: "review", description: "审查当前变更边界与回归风险" },
            { id: "c2", command: "test", description: "生成并运行关键路径单元测试" },
            { id: "c3", command: "fix", description: "定位报错并给出最小修复补丁" },
          ]}
          attachments={attachments}
          onAddAttachment={handleAddDemoAttachment}
          onRemoveAttachment={(id) => setAttachments((prev) => prev.filter((a) => a.id !== id))}
          queued={queued}
          onRemoveQueued={(id) => setQueued((prev) => prev.filter((q) => q.id !== id))}
        />
      </div>
    </div>
  );
}
