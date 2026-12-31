import { useMemo, useState } from "react";
import {
  Database,
  FileCode,
  Folder,
  Play,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "@gravity-ui/icons";
import {
  Button,
  Chip,
  CodeBlock,
  CommandDialog,
  CopyButton,
  DataTable,
  DiffViewer,
  Segment,
  Select,
  Timeline,
  TreeView,
  toast,
  type CommandItem,
  type DataTableColumn,
  type DiffLine,
  type TreeNodeData,
} from "@washi/web/core";
import {
  AgentProgress,
  ApprovalCard,
  ArtifactCard,
  AssistantMessage,
  AutoScrollContainer,
  ComposerPanel,
  GenerativeUIRenderer,
  ReasoningPanel,
  StreamingMarkdown,
  TokenQuotaMeter,
  ToolCallCard,
  UserMessage,
  WelcomePrompts,
  createGenerativeRegistry,
  useWashiChat,
  type EffortLevel,
  type ModelOption,
  type PermissionMode,
} from "@washi/web/ai";
import {
  ActivityRail,
  ShortcutBadge,
  SplitPane,
  StatusBar,
  WindowTitlebar,
  WorkbenchTabs,
  useGlobalShortcut,
} from "@washi/pc";

/* ==========================================================================
 * 11. agent-desktop-studio · Washi Agent Studio · AI Agent 桌面研发工作台
 * ========================================================================== */

const AGENT_MODELS: ModelOption[] = [
  { id: "gemini-3-pro", name: "Gemini 3 Pro", provider: "Google", badge: "2M" },
  { id: "gemini-3-flash", name: "Gemini 3 Flash", provider: "Google", badge: "Fast" },
];

const AGENT_DIFF_LINES: DiffLine[] = [
  { type: "context", oldLine: 18, newLine: 18, content: "export function sanitizeHref(rawUrl: string): string | null {" },
  { type: "removed", oldLine: 19, content: '  if (trimmed.startsWith("//")) return null;' },
  { type: "added", newLine: 19, content: '  if (/[\\u0000-\\u001F\\u007F]/.test(trimmed)) return null;' },
  { type: "added", newLine: 20, content: '  if (trimmed.startsWith("//") || trimmed.startsWith("\\\\") || trimmed.startsWith("/\\\\")) return null;' },
  { type: "context", oldLine: 20, newLine: 21, content: '  if (trimmed.startsWith("/") || trimmed.startsWith("#")) return trimmed;' },
];

interface HealthCardPayload {
  service: string;
  p99Ms: number;
  errorRate: string;
  checksPassed: number;
  checksTotal: number;
}

const agentGenRegistry = createGenerativeRegistry({
  "deploy-health": {
    title: "发布前健康核验卡",
    validate: (d): d is HealthCardPayload =>
      typeof d === "object" && d !== null && typeof (d as HealthCardPayload).service === "string",
    render: (d) => (
      <div className="grid grid-cols-3 gap-3 text-[12.5px]">
        <div className="rounded-[8px] border border-separator bg-surface-muted p-2.5">
          <div className="text-[11px] text-fg-muted">服务模块</div>
          <div className="mt-0.5 font-mono font-medium text-fg">{d.service}</div>
        </div>
        <div className="rounded-[8px] border border-separator bg-surface-muted p-2.5">
          <div className="text-[11px] text-fg-muted">P99 响应</div>
          <div className="w-num mt-0.5 font-semibold text-success-fg">{d.p99Ms} ms</div>
        </div>
        <div className="rounded-[8px] border border-separator bg-surface-muted p-2.5">
          <div className="text-[11px] text-fg-muted">门禁通过</div>
          <div className="w-num mt-0.5 font-semibold text-fg">
            {d.checksPassed}/{d.checksTotal}（错误率 {d.errorRate}）
          </div>
        </div>
      </div>
    ),
  },
});

export function AgentDesktopStudioView({ isThumb = false }: { isThumb?: boolean }) {
  const [rail, setRail] = useState("chat");
  const [tabs, setTabs] = useState([
    { id: "s1", title: "sanitizeHref 安全加固" },
    { id: "s2", title: "暗色色板对比度核查", dirty: true },
  ]);
  const [activeTab, setActiveTab] = useState("s1");
  const [inspectorTab, setInspectorTab] = useState<"diff" | "quota">("diff");
  const [modelId, setModelId] = useState("gemini-3-pro");
  const [effort, setEffort] = useState<EffortLevel>("balanced");
  const [permission, setPermission] = useState<PermissionMode>("ask");
  const [draftPrompt, setDraftPrompt] = useState("");
  const [approvalDecision, setApprovalDecision] = useState<{ optionId: string; optionLabel: string; decidedAt: string } | undefined>(undefined);
  const [cmdOpen, setCmdOpen] = useState(false);

  const chat = useWashiChat({
    initialMessages: [
      {
        id: "u-init",
        role: "user",
        text: "审查 `@washi/core` 的 URL 清洗逻辑，检查是否存在协议相对绕过风险并给出补丁。",
        reasoning: [],
        tools: [],
        sources: [],
      },
      {
        id: "a-init",
        role: "assistant",
        text: `已定位到 \`packages/core/src/index.ts\` 中 \`sanitizeHref\` 的两处边界风险：

1. **WHATWG \`/\\\\\` 绕过**：浏览器会将 \`/\\\\evil.com\` 归一化为协议相对地址 \`//evil.com\`。
2. **控制字符注入**：未拒绝 \`\\u0000-\\u001F\` 与 \`\\r\\n\` 嵌入。

已在右侧产物面板生成补丁 Diff，并验证全部回归单测通过（覆盖率 $100\\%$）。`,
        reasoning: [
          "检索 packages/core/src/index.ts 中的 sanitizeHref 实现",
          "对照 WHATWG URL Standard 校验 /\\ 与控制字符边界",
          "生成最小改动补丁并运行 Vitest 安全回归套件",
        ],
        tools: [
          {
            id: "tc-1",
            name: "read_file",
            input: "packages/core/src/index.ts:310-340",
            status: "success",
            output: "已定位 sanitizeHref (22 行)",
          },
          {
            id: "tc-2",
            name: "run_tests",
            input: "pnpm test tests/washi.test.tsx",
            status: "success",
            output: "42/42 passed (0 failures)",
          },
        ],
        sources: [
          { id: "src-1", title: "WHATWG URL Standard", domain: "url.spec.whatwg.org", url: "https://url.spec.whatwg.org" },
        ],
      },
    ],
    transport: async ({ prompt, appendReasoning, upsertTool, appendText, signal }) => {
      const toolId = `t-${Date.now()}`;
      appendReasoning(`解析指令意图：「${prompt}」`);
      upsertTool({ id: toolId, name: "workspace_audit", input: prompt, status: "running" });
      await new Promise((r) => setTimeout(r, isThumb ? 10 : 180));
      if (signal.aborted) return;
      upsertTool({
        id: toolId,
        name: "workspace_audit",
        input: prompt,
        status: "success",
        output: "0 P0 / 0 P1 违例",
      });
      appendText(
        `已完成针对 **${prompt}** 的静态与运行时检查：\n\n| 检查项 | 结果 | 耗时 |\n| --- | --- | --- |\n| 类型检查 | 通过 | 1.1s |\n| WCAG AA 对比度 | ≥ 4.5:1 | 0.2s |\n\n可以直接在右侧点击「应用补丁」或继续追问细节。`
      );
    },
  });

  useGlobalShortcut(
    "Mod+K",
    () => setCmdOpen((o) => !o),
    { enabled: !isThumb }
  );

  const commandItems: CommandItem[] = useMemo(
    () => [
      { id: "c-new", group: "会话", label: "新建 Agent 研发会话", onSelect: () => chat.clear() },
      { id: "c-diff", group: "检查器", label: "切换至产物 Diff 视图", onSelect: () => setInspectorTab("diff") },
      { id: "c-quota", group: "检查器", label: "查看 Token 上下文配额", onSelect: () => setInspectorTab("quota") },
    ],
    [chat]
  );

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-canvas text-fg">
      <WindowTitlebar
        title="Washi Agent Studio"
        subtitle="D:/Coding/washi · main"
        platform="macos"
        onSearchClick={() => setCmdOpen(true)}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <ActivityRail
          activeId={rail}
          onChange={(next) => {
            setRail(next);
            if (next === "diff") setInspectorTab("diff");
            if (next === "guard") setInspectorTab("quota");
          }}
          items={[
            { id: "chat", label: "Agent 对话", icon: <Sparkles />, badge: chat.messages.length },
            { id: "diff", label: "产物审查", icon: <FileCode /> },
            { id: "guard", label: "安全门禁", icon: <ShieldCheck /> },
          ]}
        />

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <WorkbenchTabs
            tabs={tabs}
            activeId={activeTab}
            onSelect={setActiveTab}
            onClose={(id) => {
              if (tabs.length <= 1) return;
              const next = tabs.filter((t) => t.id !== id);
              setTabs(next);
              if (activeTab === id) setActiveTab(next[0].id);
            }}
            onNewTab={() => {
              const id = `s-${Date.now()}`;
              setTabs((prev) => [...prev, { id, title: `新任务 #${prev.length + 1}` }]);
              setActiveTab(id);
            }}
          />

          <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
            <SplitPane
              className="h-full"
              defaultLeftPercent={64}
              minLeftPercent={45}
              maxLeftPercent={76}
              left={
                <div className="flex h-full min-h-0 min-w-0 flex-col bg-canvas">
                  <AutoScrollContainer
                    className="min-w-0 flex-1 p-3"
                    maxHeightClass="max-h-none h-full"
                    watchKey={chat.messages.length}
                  >
                    <div className="mx-auto flex max-w-[740px] flex-col gap-4">
                      {chat.messages.length === 0 ? (
                        <WelcomePrompts
                          title="开始新的工程任务"
                          subtitle="直接描述需求，Agent 将自动读取源码、运行测试并生成可审批补丁"
                          prompts={[
                            { id: "w1", title: "检查包体与可选 peer 隔离", description: "验证 recharts / katex / mermaid 不进入 core", prompt: "检查 @washi/web/core 的可选 peer 隔离情况" },
                            { id: "w2", title: "核验全色板 WCAG 对比度", description: "测试明暗双模与政务蓝预设", prompt: "核验默认、和纸与政务蓝的暗色按钮对比度" },
                          ]}
                          onSelect={(item) => chat.send(item.prompt)}
                        />
                      ) : (
                        chat.messages.map((msg) =>
                          msg.role === "user" ? (
                            <UserMessage key={msg.id} content={msg.text} />
                          ) : (
                            <AssistantMessage
                              key={msg.id}
                              modelName={modelId}
                              streaming={chat.status === "streaming"}
                              copyText={msg.text}
                              onRegenerate={() => chat.regenerate()}
                            >
                              <div className="flex flex-col gap-2.5">
                                {msg.reasoning.length > 0 && (
                                  <ReasoningPanel
                                    summary={msg.reasoning.join(" → ")}
                                    durationSec={1.4}
                                  />
                                )}
                                {msg.tools.length > 0 && (
                                  <div className="flex flex-col gap-2">
                                    {msg.tools.map((t) => (
                                      <ToolCallCard
                                        key={t.id}
                                        tool={{
                                          id: t.id,
                                          name: t.name,
                                          summary: t.input ?? t.name,
                                          status: t.status,
                                          input: t.input,
                                          output: t.output,
                                        }}
                                      />
                                    ))}
                                  </div>
                                )}
                                <StreamingMarkdown
                                  content={msg.text}
                                  streaming={chat.status === "streaming"}
                                  sources={msg.sources.map((s, idx) => ({
                                    id: s.id,
                                    title: s.title,
                                    domain: s.domain,
                                    badge: String(idx + 1),
                                  }))}
                                />
                              </div>
                            </AssistantMessage>
                          )
                        )
                      )}

                      {/* Interactive Tool Execution Approval Card */}
                      <ApprovalCard
                        request={{
                          id: "ap-core-patch",
                          title: "请求执行：应用补丁并推送安全回归分支",
                          description: "将修改 packages/core/src/index.ts 并运行 pnpm test 验证 42 项单测。",
                          options: [
                            { id: "approve", label: "批准并运行单测", recommended: true },
                            { id: "reject", label: "暂缓执行" },
                          ],
                          resolved: approvalDecision,
                        }}
                        enableHotkeys={!isThumb}
                        onDecide={(optId) => {
                          const label = optId === "approve" ? "批准并运行单测" : "暂缓执行";
                          setApprovalDecision({ optionId: optId, optionLabel: label, decidedAt: "刚刚" });
                          toast.info(optId === "approve" ? "已批准执行并触发回归测试" : "已暂缓该工具动作");
                        }}
                      />

                      {/* Schema-driven Generative UI Card */}
                      <GenerativeUIRenderer
                        registry={agentGenRegistry}
                        schemaType="deploy-health"
                        data={{
                          service: "@washi/core v1.0.0",
                          p99Ms: 14,
                          errorRate: "0.00%",
                          checksPassed: 42,
                          checksTotal: 42,
                        }}
                      />
                    </div>
                  </AutoScrollContainer>

                  <div className="border-t border-border bg-surface p-3">
                    <div className="mx-auto max-w-[740px]">
                      <ComposerPanel
                        value={draftPrompt}
                        onChange={setDraftPrompt}
                        onSubmit={() => {
                          if (!draftPrompt.trim()) return;
                          const next = draftPrompt.trim();
                          setDraftPrompt("");
                          chat.send(next);
                        }}
                        onStop={() => chat.stop()}
                        status={chat.status === "streaming" ? "streaming" : "ready"}
                        models={AGENT_MODELS}
                        selectedModel={modelId}
                        onModelChange={setModelId}
                        effort={effort}
                        onEffortChange={setEffort}
                        permission={permission}
                        onPermissionChange={setPermission}
                        placeholder="输入工程指令，或按回车试运行流式 Agent…"
                      />
                    </div>
                  </div>
                </div>
              }
              right={
                <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden border-l border-border bg-surface">
                  <div className="flex items-center justify-between border-b border-separator px-3.5 py-2.5">
                    <Segment
                      size="sm"
                      value={inspectorTab}
                      onChange={(v) => setInspectorTab(v as typeof inspectorTab)}
                      options={[
                        { value: "diff", label: "产物 Diff" },
                        { value: "quota", label: "上下文配额" },
                      ]}
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-3.5 overflow-x-hidden overflow-y-auto p-3.5">
                    {inspectorTab === "diff" ? (
                      <>
                        <ArtifactCard
                          title="sanitizeHref 安全补丁"
                          kind="code"
                          version="v1.1"
                          language="ts"
                          summary="拦截 /\\ 协议相对绕过与 ASCII 控制字符注入"
                          onOpenCanvas={() => toast.success("补丁已写入工作区并标记为已审阅")}
                        />
                        <div className="min-w-0 overflow-x-auto">
                          <DiffViewer filename="packages/core/src/index.ts" lines={AGENT_DIFF_LINES} />
                        </div>
                      </>
                    ) : (
                      <>
                        <TokenQuotaMeter
                          usedTokens={64200}
                          limitTokens={200000}
                          segments={[
                            { id: "sys", label: "系统规范", tokens: 12000, tone: "accent" },
                            { id: "src", label: "源码上下文", tokens: 38400, tone: "success" },
                            { id: "hist", label: "对话历史", tokens: 13800, tone: "warning" },
                          ]}
                        />
                        <AgentProgress
                          steps={[
                            { id: "p1", label: "读取安全规范与 AST 索引", status: "done" },
                            { id: "p2", label: "定位 URL 清洗边界缺陷", status: "done" },
                            { id: "p3", label: "生成补丁并运行 42 项单测", status: "done" },
                            { id: "p4", label: "等待人工批准推送分支", status: approvalDecision?.optionId === "approve" ? "done" : "active" },
                          ]}
                        />
                      </>
                    )}
                  </div>
                </div>
              }
            />
          </div>
        </div>
      </div>

      <StatusBar
        statusTone="success"
        statusLabel="MCP Connected · 10 tools"
        leftItems={[<span key="ctx" className="w-num">上下文 32.1%</span>]}
        rightItems={[
          <span key="ts">UTF-8 · TypeScript 5.9</span>,
          <ShortcutBadge key="k" keys={["⌘", "K"]} />,
        ]}
      />

      {!isThumb && (
        <CommandDialog
          open={cmdOpen}
          onOpenChange={setCmdOpen}
          items={commandItems}
          placeholder="搜索 Agent 命令、文件或检查器视图…"
        />
      )}
    </div>
  );
}

/* ==========================================================================
 * 12. desktop-db-studio · Quarry SQL Studio · 跨端数据库与脚本桌面客户端
 * ========================================================================== */

interface QueryPreset {
  id: string;
  table: string;
  sql: string;
  rows: Array<Record<string, string | number>>;
  elapsedMs: number;
}

const DB_SCHEMA_TREE: TreeNodeData[] = [
  {
    id: "pg-prod",
    label: "pg-prod-east (PostgreSQL 16)",
    locked: true,
    children: [
      { id: "tbl-water", label: "dwd_hydro_waterlevel", badge: 4 },
      { id: "tbl-stations", label: "dim_station_registry", badge: 3 },
      { id: "tbl-audit", label: "sec_audit_events", badge: 3 },
    ],
  },
];

const QUERY_PRESETS: Record<string, QueryPreset> = {
  "tbl-water": {
    id: "tbl-water",
    table: "dwd_hydro_waterlevel",
    sql: `SELECT station_code, basin_name, water_level_m, flow_rate_cms, collected_at
FROM dwd_hydro_waterlevel
WHERE collected_at >= NOW() - INTERVAL '1 hour'
ORDER BY water_level_m DESC
LIMIT 50;`,
    elapsedMs: 24,
    rows: [
      { id: "1", col1: "ST-HZ-014", col2: "太湖流域东区", col3: "4.285 m", col4: "312.4 m³/s", col5: "08:48:10" },
      { id: "2", col1: "ST-NJ-008", col2: "长江下游干流", col3: "6.912 m", col4: "28410.0 m³/s", col5: "08:48:05" },
      { id: "3", col1: "ST-SZ-022", col2: "阳澄淀泖区", col3: "3.410 m", col4: "148.2 m³/s", col5: "08:47:58" },
      { id: "4", col1: "ST-WX-005", col2: "运河主干断面", col3: "3.890 m", col4: "205.6 m³/s", col5: "08:47:52" },
    ],
  },
  "tbl-stations": {
    id: "tbl-stations",
    table: "dim_station_registry",
    sql: `SELECT station_code, station_name, protocol, health_status, updated_at
FROM dim_station_registry
WHERE active = TRUE
ORDER BY station_code;`,
    elapsedMs: 11,
    rows: [
      { id: "1", col1: "ST-HZ-014", col2: "湖州东苕溪站", col3: "SL651-2014", col4: "在线", col5: "2026-12-29" },
      { id: "2", col1: "ST-NJ-008", col2: "南京大通监测站", col3: "MQTT-TLS", col4: "在线", col5: "2026-12-29" },
      { id: "3", col1: "ST-SZ-022", col2: "苏州昆山闸口站", col3: "SL651-2014", col4: "校准中", col5: "2026-12-30" },
    ],
  },
  "tbl-audit": {
    id: "tbl-audit",
    table: "sec_audit_events",
    sql: `SELECT event_id, actor, action, source_ip, created_at
FROM sec_audit_events
ORDER BY created_at DESC
LIMIT 20;`,
    elapsedMs: 16,
    rows: [
      { id: "1", col1: "EVT-9902", col2: "zhouya", col3: "GRANT_ROLE", col4: "10.16.2.18", col5: "08:44:10" },
      { id: "2", col1: "EVT-9901", col2: "sujy", col3: "EXPORT_AUDIT", col4: "10.16.5.90", col5: "08:21:05" },
      { id: "3", col1: "EVT-9900", col2: "chenzy", col3: "WEBAUTHN_OK", col4: "10.16.2.44", col5: "07:55:31" },
    ],
  },
};

export function DesktopDbStudioView({ isThumb = false }: { isThumb?: boolean }) {
  const [osStyle, setOsStyle] = useState<"macos" | "windows">("macos");
  const [rail, setRail] = useState("schema");
  const [openTabs, setOpenTabs] = useState([
    { id: "tbl-water", title: "waterlevel.sql" },
    { id: "tbl-stations", title: "stations.sql" },
  ]);
  const [activeTabId, setActiveTabId] = useState("tbl-water");
  const [bottomTab, setBottomTab] = useState<"grid" | "logs">("grid");
  const [rowLimit, setRowLimit] = useState("50");
  const [logs, setLogs] = useState([
    { id: "ql-1", title: "SELECT dwd_hydro_waterlevel", time: "08:48:12", description: "返回 4 行 · 耗时 24 ms · 命中索引 idx_collected_at", tone: "success" as const },
  ]);

  const preset = QUERY_PRESETS[activeTabId] ?? QUERY_PRESETS["tbl-water"];

  const openTableTab = (tableId: string) => {
    const p = QUERY_PRESETS[tableId];
    if (!p) return;
    if (!openTabs.some((t) => t.id === tableId)) {
      setOpenTabs((prev) => [...prev, { id: tableId, title: `${p.table}.sql` }]);
    }
    setActiveTabId(tableId);
  };

  const runQuery = () => {
    const ms = preset.elapsedMs + Math.floor(Math.random() * 8);
    setLogs((prev) => [
      {
        id: `ql-${Date.now()}`,
        title: `执行 ${preset.table} (LIMIT ${rowLimit})`,
        time: "刚刚",
        description: `返回 ${preset.rows.length} 行 · 耗时 ${ms} ms · 连接池复用`,
        tone: "success",
      },
      ...prev,
    ]);
    toast.success(`查询完成：${preset.rows.length} 行（${ms} ms）`);
  };

  const resultCols: DataTableColumn<Record<string, string | number>>[] = [
    { key: "col1", header: "标识 / 编号", render: (r) => <code className="font-mono text-[12px] text-fg">{r.col1}</code> },
    { key: "col2", header: "名称 / 主体", render: (r) => <span className="font-medium text-fg">{r.col2}</span> },
    { key: "col3", header: "指标 / 动作", render: (r) => <span className="w-num text-fg-secondary">{r.col3}</span> },
    { key: "col4", header: "属性 / 来源", render: (r) => <span className="w-num text-fg-secondary">{r.col4}</span> },
    { key: "col5", header: "时间戳", align: "right", render: (r) => <span className="w-num font-mono text-[11.5px] text-fg-muted">{r.col5}</span> },
  ];

  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-canvas text-fg">
      <WindowTitlebar
        title="Quarry SQL Studio"
        subtitle="pg-prod-east · 只读安全会话"
        platform={osStyle}
        rightSlot={
          <Segment
            size="sm"
            value={osStyle}
            onChange={(v) => setOsStyle(v as typeof osStyle)}
            options={[
              { value: "macos", label: "macOS" },
              { value: "windows", label: "Windows" },
            ]}
          />
        }
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <ActivityRail
          activeId={rail}
          onChange={(next) => {
            setRail(next);
            if (next === "console") setBottomTab("logs");
            if (next === "schema") setBottomTab("grid");
            if (next === "scripts") openTableTab("tbl-audit");
          }}
          items={[
            { id: "schema", label: "数据库连接", icon: <Database /> },
            { id: "scripts", label: "脚本仓库", icon: <Folder /> },
            { id: "console", label: "终端日志", icon: <Terminal /> },
          ]}
        />

        <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
          <SplitPane
            className="h-full"
            defaultLeftPercent={24}
            minLeftPercent={18}
            maxLeftPercent={36}
            left={
              <aside className="flex h-full flex-col border-r border-border bg-surface p-3">
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="text-[12px] font-medium text-fg">数据库对象</span>
                  <Chip tone="success" size="xs">SSL</Chip>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto">
                  <TreeView
                    nodes={DB_SCHEMA_TREE}
                    selectedId={activeTabId}
                    defaultExpandedIds={["pg-prod"]}
                    onSelect={(id) => openTableTab(id)}
                  />
                </div>
              </aside>
            }
            right={
              <div className="flex h-full min-h-0 flex-col overflow-hidden">
                <WorkbenchTabs
                  tabs={openTabs}
                  activeId={activeTabId}
                  onSelect={setActiveTabId}
                  onClose={(id) => {
                    if (openTabs.length <= 1) return;
                    const next = openTabs.filter((t) => t.id !== id);
                    setOpenTabs(next);
                    if (activeTabId === id) setActiveTabId(next[0].id);
                  }}
                  onNewTab={() => openTableTab("tbl-audit")}
                />

                <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
                  <SplitPane
                    className="h-full"
                    orientation="vertical"
                    defaultLeftPercent={isThumb ? 46 : 44}
                    minLeftPercent={28}
                    maxLeftPercent={68}
                    left={
                      <div className="flex h-full flex-col bg-surface text-fg">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-separator bg-canvas px-3.5 py-2">
                          <div className="flex items-center gap-2">
                            <Button variant="primary" size="xs" onPress={runQuery}>
                              <Play className="size-3.5" />
                              <span>运行查询</span>
                            </Button>
                            <div className="w-28">
                              <Select
                                size="sm"
                                value={rowLimit}
                                onChange={setRowLimit}
                                options={[
                                  { value: "20", label: "LIMIT 20" },
                                  { value: "50", label: "LIMIT 50" },
                                  { value: "200", label: "LIMIT 200" },
                                ]}
                              />
                            </div>
                          </div>
                          <CopyButton value={preset.sql} showLabel label="复制 SQL" />
                        </div>
                        <div className="min-h-0 flex-1 overflow-y-auto p-3">
                          <CodeBlock filename={`${preset.table}.sql`} language="sql" code={preset.sql} />
                        </div>
                      </div>
                    }
                    right={
                      <div className="flex h-full flex-col border-t border-border bg-canvas">
                        <div className="flex items-center justify-between border-b border-separator bg-surface px-3.5 py-2">
                          <Segment
                            size="sm"
                            value={bottomTab}
                            onChange={(v) => setBottomTab(v as typeof bottomTab)}
                            options={[
                              { value: "grid", label: "结果集", badge: preset.rows.length },
                              { value: "logs", label: "执行日志", badge: logs.length },
                            ]}
                          />
                          <span className="w-num font-mono text-[11.5px] text-fg-muted">
                            {preset.elapsedMs} ms · Read-Only
                          </span>
                        </div>
                        <div className="min-h-0 flex-1 overflow-y-auto p-3">
                          {bottomTab === "grid" ? (
                            <DataTable
                              rows={preset.rows}
                              columns={resultCols}
                              getRowId={(r) => String(r.id)}
                            />
                          ) : (
                            <Timeline items={logs} />
                          )}
                        </div>
                      </div>
                    }
                  />
                </div>
              </div>
            }
          />
        </div>
      </div>

      <StatusBar
        statusTone="success"
        statusLabel="pg-prod-east:5432"
        leftItems={[<span key="tbl" className="w-num">表：{preset.table}</span>]}
        rightItems={[
          <span key="env">Tauri 2 · Native Window</span>,
          <ShortcutBadge key="run" keys={["⌘", "↵"]} />,
        ]}
      />
    </div>
  );
}
