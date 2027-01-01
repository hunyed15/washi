import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  Code,
  Copy,
  Layers,
  ShieldCheck,
  Terminal,
} from "@gravity-ui/icons";
import { Button, Segment, cn, toast } from "@washi/web";
import skillMdRaw from "../../../../skills/washi-ui/SKILL.md?raw";
import llmsTxtRaw from "../../../../llms.txt?raw";

interface McpToolDef {
  name: string;
  tag: string;
  summary: string;
  params: string;
  sampleCall: string;
  sampleResponse: string;
}

const MCP_TOOLS: McpToolDef[] = [
  {
    name: "washi_list_modules",
    tag: "全景索引",
    summary: "列出 6 大跨端模组（tokens / core / web / pc / app / mini-app）、199 个 AST 符号与 16 套旗舰模板统计。",
    params: "无必填参数（{}）",
    sampleCall: `{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": { "name": "washi_list_modules", "arguments": {} }
}`,
    sampleResponse: `{
  "version": "3.0.0",
  "platforms": ["web", "pc", "app", "mini-app"],
  "modules": [
    { "id": "tokens", "package": "@washi/tokens", "platform": "all" },
    { "id": "core", "package": "@washi/core", "platform": "all" },
    { "id": "web", "package": "@washi/web", "platform": "web" },
    { "id": "pc", "package": "@washi/pc", "platform": "pc" },
    { "id": "app", "package": "@washi/app", "platform": "app" },
    { "id": "mini-app", "package": "@washi/mini-app", "platform": "mini-app" }
  ],
  "templateCount": 16
}`,
  },
  {
    name: "washi_search_components",
    tag: "多端检索",
    summary: "按关键词、目标端（web / pc / app / mini-app）与 8 大业务域（middle / admin / saas / crm / marketing / agent-pc / app / mini）实时检索组件与 16 套旗舰模板。",
    params: "query?: string, platform?: string, group?: 'all' | 'middle' | 'admin' | 'saas' | 'crm' | 'marketing' | 'agent-pc' | 'app' | 'mini'",
    sampleCall: `{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "washi_search_components",
    "arguments": { "query": "数据", "group": "middle" }
  }
}`,
    sampleResponse: `{
  "modules": [],
  "items": [],
  "templates": [
    { "id": "template-dataops-studio", "title": "数据研发与治理中台", "platforms": ["web", "pc"] }
  ]
}`,
  },
  {
    name: "washi_get_source",
    tag: "实时源码",
    summary: "按模组 ID、组件导出名、模板 ID（如 'dataops-studio' / 'agent-desktop-studio'）或源码路径读取最新代码，避免 AI 臆测 API。",
    params: "idOrPath: string（必填，支持模组 / 导出名 / 16 套旗舰模板 ID）",
    sampleCall: `{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "washi_get_source",
    "arguments": { "idOrPath": "dataops-studio" }
  }
}`,
    sampleResponse: `// === apps/docs/src/views/templates/MiddlePlatformTemplates.tsx ===
export function DataOpsStudioView({ isThumb = false }: { isThumb?: boolean }) {
  const [tasks, setTasks] = useState<DataTask[]>(INITIAL_TASKS);
  ...`,
  },
  {
    name: "washi_get_tokens",
    tag: "多端令牌",
    summary: "拉取单源生成的实时设计令牌与样式表，支持 json / css / element-plus（Vue 3 桥接） / wxss / rn / styles。",
    params: "format?: 'json' | 'css' | 'element-plus' | 'wxss' | 'rn' | 'styles'",
    sampleCall: `{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "tools/call",
  "params": {
    "name": "washi_get_tokens",
    "arguments": { "format": "element-plus" }
  }
}`,
    sampleResponse: `/* Official Element Plus (Vue 3) Washi Design Bridge */
:root {
  --el-color-primary: var(--w-accent);
  --el-bg-color: var(--w-surface);
  --el-bg-color-page: var(--w-canvas);
  --el-border-radius-base: var(--w-radius-sm, 8px);
}`,
  },
  {
    name: "washi_get_guidelines",
    tag: "规范护栏",
    summary: "一次性返回权威 v3.0 DESIGN.md 与 SKILL.md（含双材质色阶、unslop 与 CJK 排版规范），让智能体自动对齐红线。",
    params: "无必填参数（{}）",
    sampleCall: `{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "tools/call",
  "params": { "name": "washi_get_guidelines", "arguments": {} }
}`,
    sampleResponse: `# Washi 设计规范（DESIGN.md · v3.0）
- 统一中性大厂语义令牌：--w-canvas / --w-surface / --w-fg / --w-accent（全套 WCAG AA 对比度）
- WCAG 2.1 AA 对比度达标 + unslop + CJK 600 标题字重
- Route B 真跨端零 DOM 隔离
...`,
  },
  {
    name: "washi_audit_code",
    tag: "静态审计",
    summary: "实时对 AI 生成的 TS/TSX 代码执行令牌漂移、unslop 反 AI 味规则与 Route B 零 DOM 隔离检查，返回精确行号报告。",
    params: "code: string（必填）, platform?: 'web' | 'pc' | 'app' | 'mini-app' | 'core'",
    sampleCall: `{
  "jsonrpc": "2.0",
  "id": 6,
  "method": "tools/call",
  "params": {
    "name": "washi_audit_code",
    "arguments": {
      "platform": "mini-app",
      "code": "import { Button } from '@washi/web';\\n<div className='bg-blue-500 transition-all' />" // washi-ignore
    }
  }
}`,
    sampleResponse: `{
  "passed": false,
  "platform": "mini-app",
  "errorCount": 2,
  "warningCount": 1,
  "findings": [
    { "line": 1, "rule": "route-b-native-isolation", "severity": "error" },
    { "line": 2, "rule": "no-raw-tailwind-palette", "severity": "error" },
    { "line": 2, "rule": "unslop-no-transition-all", "severity": "warning" }
  ]
}`,
  },
];

const MCP_CLIENT_CONFIGS: Record<"json" | "claude" | "cli", { label: string; hint: string; code: string }> = {
  json: {
    label: "Antigravity / Cursor / VS Code",
    hint: "先克隆仓库并构建令牌，再将下方配置写入你的 MCP 配置文件（mcp_config.json / .cursor/mcp.json）。",
    code: `{
  "mcpServers": {
    "washi-ui": {
      "command": "node",
      "args": ["<path-to-washi>/packages/mcp-server/src/index.mjs"]
    }
  }
}`,
  },
  claude: {
    label: "Claude Code CLI",
    hint: "通过 claude mcp add 一行注册本地零依赖 stdio 服务。",
    code: `git clone https://github.com/hunyed15/washi.git
cd washi && pnpm install && pnpm tokens && pnpm registry
claude mcp add washi-ui -- node "$(pwd)/packages/mcp-server/src/index.mjs"`,
  },
  cli: {
    label: "本地启动与自检",
    hint: "零外部依赖，直接使用 Node.js 启动 JSON-RPC 2.0 stdio 服务并可配合单测验证。",
    code: `# 启动 Washi MCP stdio 服务
pnpm mcp

# 管道发送 initialize / tools/list 快速自检
printf '{"jsonrpc":"2.0","id":1,"method":"tools/list"}\\n' | pnpm mcp`,
  },
};

const SKILL_INSTALL_SNIPPETS: Record<"agents" | "cursor" | "claude", { label: string; path: string; code: string }> = {
  agents: {
    label: "Antigravity / Codex",
    path: ".agents/skills/washi-ui/SKILL.md",
    code: `git clone --depth 1 https://github.com/hunyed15/washi.git /tmp/washi
mkdir -p .agents/skills
cp -R /tmp/washi/skills/washi-ui .agents/skills/washi-ui`,
  },
  cursor: {
    label: "Cursor",
    path: ".cursor/skills/washi-ui/SKILL.md",
    code: `git clone --depth 1 https://github.com/hunyed15/washi.git /tmp/washi
mkdir -p .cursor/skills
cp -R /tmp/washi/skills/washi-ui .cursor/skills/washi-ui`,
  },
  claude: {
    label: "Claude Code",
    path: ".claude/skills/washi-ui/SKILL.md",
    code: `git clone --depth 1 https://github.com/hunyed15/washi.git /tmp/washi
mkdir -p .claude/skills
cp -R /tmp/washi/skills/washi-ui .claude/skills/washi-ui`,
  },
};

const GUARDRAILS = [
  {
    index: "01",
    title: "语义令牌铁律",
    desc: "禁止在 TSX/TS 中硬编码十六进制色值或 Tailwind 默认色板，全部通过 --w-* 语义变量渲染明暗双色。",
  },
  {
    index: "02",
    title: "WCAG 2.1 AA 对比度",
    desc: "正文字色、次要说明与强调色在亮暗双模式下均保持 4.5:1 以上对比度，并由 vitest-axe 自动验证。",
  },
  {
    index: "03",
    title: "几何与空间阶梯",
    desc: "统一 8px 控件圆角、14px 卡片容器与 4px 间距阶梯，使用 cn() 确保消费端样式覆盖稳定可控。",
  },
  {
    index: "04",
    title: "光学图标与字体栈",
    desc: "Web/PC 统一采用 @gravity-ui/icons 与 Inter / Noto Sans SC / Geist Mono，数值统一启用等宽数字 .w-num。",
  },
  {
    index: "05",
    title: "Route B 零 DOM 隔离",
    desc: "静态门禁强制保证 @washi/core、@washi/app、@washi/mini-app 零 react-dom 与 Web 样式依赖。",
  },
  {
    index: "06",
    title: "自动化交付门禁",
    desc: "每次变更强制执行 pnpm check:washi、pnpm test、pnpm typecheck、pnpm build 与 390px 零溢出检查。",
  },
];

const CLI_PRESETS = [
  { id: "web", label: "Web 全套", desc: "基础控件 + 图表 + AI 套件" },
  { id: "pc", label: "Tauri PC", desc: "标题栏 / 分栏 / 工作台标签 / 右键菜单" },
  { id: "app", label: "Mobile App", desc: "React Native / Expo 原生原语适配" },
  { id: "mini-app", label: "Mini App", desc: "Taro 4 适配层 + 原生 WXSS 样式" },
  { id: "ai-ecosystem", label: "AI 生态组件", desc: "useWashiChat / 审批卡 / 流式 Markdown" },
  { id: "charts-suite", label: "图表套件", desc: "Area / Bar / Line / Combo / Tracker" },
];

export interface AiToolingViewProps {
  onOpenComponents?: (componentId?: string) => void;
  onOpenFoundations?: () => void;
}

export function AiToolingView({ onOpenComponents, onOpenFoundations }: AiToolingViewProps) {
  const [selectedTool, setSelectedTool] = useState<string>(MCP_TOOLS[0].name);
  const [mcpTab, setMcpTab] = useState<"json" | "claude" | "cli">("json");
  const [skillTab, setSkillTab] = useState<"agents" | "cursor" | "claude">("agents");
  const [docTab, setDocTab] = useState<"skill" | "llms">("skill");
  const [cliTarget, setCliTarget] = useState<string>("web");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeTool = MCP_TOOLS.find((t) => t.name === selectedTool) ?? MCP_TOOLS[0];
  const activeMcpCfg = MCP_CLIENT_CONFIGS[mcpTab];
  const activeSkillCfg = SKILL_INSTALL_SNIPPETS[skillTab];
  const activeDocRaw = docTab === "skill" ? skillMdRaw : llmsTxtRaw;
  const cliCommand = `pnpm washi:add ${cliTarget} --to src/washi --alias @/washi`;

  const copyText = (key: string, text: string, message: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    toast.success(message);
    window.setTimeout(() => {
      setCopiedKey((curr) => (curr === key ? null : curr));
    }, 1600);
  };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas">
      {/* Top Banner */}
      <div className="border-b border-separator bg-surface">
        <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-6 px-5 py-10 md:px-8 md:py-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-[660px]">
              <div className="mb-2 font-mono text-[12px] text-fg-muted">
                @washi/mcp-server · skills/washi-ui/SKILL.md · Registry CLI
              </div>
              <h1 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.022em] text-fg sm:text-[34px]">
                MCP 与 Agent Skill 接入中心
              </h1>
              <p className="mt-3 text-[14.5px] leading-[23px] text-fg-secondary">
                为 AI 编程助手提供实时可查的组件源码、四端设计令牌与硬性工程护栏。连接 Washi MCP Server 与 Skill 后，AI 生成的每一个界面都会严格遵循和纸视觉语言与跨端架构边界。
              </p>
            </div>

            <div className="grid shrink-0 grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { val: "6 个", label: "MCP 工具" },
                { val: "4 项", label: "MCP 资源" },
                { val: "5 种", label: "令牌导出" },
                { val: "0 依赖", label: "stdio 服务" },
              ].map((stat) => (
                <div key={stat.label} className="w-paper min-w-[100px] rounded-[12px] px-3.5 py-2.5 text-center">
                  <div className="w-num text-[17px] font-medium text-fg">{stat.val}</div>
                  <div className="mt-0.5 whitespace-nowrap text-[11px] text-fg-muted">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-12 px-5 py-10 md:px-8">
        {/* ==================== 1. Washi MCP Server ==================== */}
        <section aria-label="Washi MCP Server" className="flex flex-col gap-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <h2 className="text-[20px] font-semibold tracking-[-0.018em] text-fg">
              零依赖本地 MCP Server：让 AI 读真实源码，而不是猜 API
            </h2>
            <span className="inline-flex w-fit items-center gap-1.5 rounded-[6px] bg-fill px-2.5 py-1 font-mono text-[11.5px] text-fg-secondary">
              @washi/mcp-server v1.0.0 · stdio · 10 tools + 7 resources + 4 prompts
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left: Tool Explorer List */}
            <div className="flex flex-col gap-2.5 lg:col-span-5">
              <div className="text-[12px] font-medium text-fg-muted">6 个内置 MCP 工具（点击查看调用示例）</div>
              <div className="flex flex-col gap-2">
                {MCP_TOOLS.map((tool) => {
                  const active = tool.name === activeTool.name;
                  return (
                    <button
                      key={tool.name}
                      type="button"
                      onClick={() => setSelectedTool(tool.name)}
                      className={cn(
                        "w-paper flex w-full cursor-pointer flex-col gap-1.5 rounded-[12px] p-3.5 text-left transition-[box-shadow,border-color] duration-[var(--w-dur-fast)]",
                        active ? "ring-2 ring-accent/40" : "hover:shadow-raised"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={cn("font-mono text-[12.5px] font-medium", active ? "text-accent" : "text-fg")}>
                          {tool.name}
                        </span>
                        <span className="rounded-[5px] bg-fill px-1.5 py-0.5 text-[10.5px] text-fg-secondary">
                          {tool.tag}
                        </span>
                      </div>
                      <p className="text-[12px] leading-[18px] text-fg-secondary">{tool.summary}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Tool Inspector & Client Config */}
            <div className="flex flex-col gap-4 lg:col-span-7">
              {/* Tool Call / Response Preview */}
              <div className="w-paper flex flex-col gap-3.5 rounded-[14px] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-mono text-[13.5px] font-medium text-fg">{activeTool.name}</div>
                    <div className="mt-0.5 text-[12px] text-fg-muted">参数：{activeTool.params}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText("tool-call", activeTool.sampleCall, "已复制 JSON-RPC 调用示例")}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-canvas px-2.5 py-1 text-[11.5px] font-medium text-fg-secondary shadow-field transition-colors hover:text-fg"
                  >
                    {copiedKey === "tool-call" ? <Check className="size-3.5 text-success-fg" /> : <Copy className="size-3.5" />}
                    <span>{copiedKey === "tool-call" ? "已复制" : "复制请求"}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-medium text-fg-muted">JSON-RPC Request</span>
                    <pre className="h-[196px] overflow-auto rounded-[10px] border border-separator bg-canvas p-3 font-mono text-[11.5px] leading-[18px] text-fg">
                      {activeTool.sampleCall}
                    </pre>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-medium text-fg-muted">Tool Response 预览</span>
                    <pre className="h-[196px] overflow-auto rounded-[10px] border border-separator bg-canvas p-3 font-mono text-[11.5px] leading-[18px] text-fg-secondary">
                      {activeTool.sampleResponse}
                    </pre>
                  </div>
                </div>
              </div>

              {/* Client Connection Config */}
              <div className="w-paper flex flex-col gap-3.5 rounded-[14px] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[13.5px] font-medium text-fg">
                    <Terminal className="size-4 text-accent" />
                    <span>接入你的 AI 编程客户端</span>
                  </div>
                  <Segment
                    size="sm"
                    ariaLabel="选择 MCP 客户端类型"
                    value={mcpTab}
                    onChange={setMcpTab}
                    options={[
                      { value: "json", label: "JSON 配置" },
                      { value: "claude", label: "Claude Code" },
                      { value: "cli", label: "本地自检" },
                    ]}
                  />
                </div>

                <p className="text-[12.5px] text-fg-secondary">{activeMcpCfg.hint}</p>

                <div className="relative">
                  <pre className="overflow-x-auto rounded-[10px] border border-separator bg-canvas p-3.5 pr-20 font-mono text-[12px] leading-[19px] text-fg">
                    {activeMcpCfg.code}
                  </pre>
                  <button
                    type="button"
                    onClick={() => copyText(`mcp-${mcpTab}`, activeMcpCfg.code, "已复制 MCP 配置")}
                    className="absolute top-2.5 right-2.5 inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-surface px-2.5 py-1 text-[11.5px] font-medium text-fg-secondary shadow-field transition-colors hover:text-fg"
                  >
                    {copiedKey === `mcp-${mcpTab}` ? <Check className="size-3.5 text-success-fg" /> : <Copy className="size-3.5" />}
                    <span>{copiedKey === `mcp-${mcpTab}` ? "已复制" : "复制"}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 2. Washi Agent Skill ==================== */}
        <section aria-label="Washi Agent Skill" className="flex flex-col gap-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <h2 className="text-[20px] font-semibold tracking-[-0.018em] text-fg">
              内置设计护栏 Skill：让 AI 每次写页面都保持统一质感
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="https://github.com/hunyed15/washi/blob/main/skills/washi-ui/SKILL.md"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-border-strong bg-surface px-3 text-[12.5px] font-medium text-fg transition-colors hover:bg-surface-muted"
              >
                <BookOpen className="size-3.5 text-fg-secondary" />
                <span>GitHub 查看 SKILL.md</span>
              </a>
              <a
                href="https://github.com/hunyed15/washi/blob/main/llms.txt"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-border-strong bg-surface px-3 text-[12.5px] font-medium text-fg transition-colors hover:bg-surface-muted"
              >
                <Code className="size-3.5 text-fg-secondary" />
                <span>查看 llms.txt</span>
              </a>
            </div>
          </div>

          {/* 6 Guardrails */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {GUARDRAILS.map((rule) => (
              <div key={rule.index} className="w-paper flex flex-col gap-2 rounded-[14px] p-4.5">
                <div className="flex items-center justify-between">
                  <span className="w-num font-mono text-[11.5px] font-medium text-accent">{rule.index}</span>
                  <ShieldCheck className="size-4 text-success-fg" />
                </div>
                <h3 className="text-[14.5px] font-medium text-fg">{rule.title}</h3>
                <p className="text-[12.5px] leading-[19px] text-fg-secondary">{rule.desc}</p>
              </div>
            ))}
          </div>

          {/* Install + Raw SKILL.md / llms.txt Viewer */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="w-paper flex flex-col gap-3.5 rounded-[14px] p-5 lg:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[14px] font-medium text-fg">安装 Skill 到你的项目</span>
                <Segment
                  size="sm"
                  ariaLabel="选择 Skill 目录位置"
                  value={skillTab}
                  onChange={setSkillTab}
                  options={[
                    { value: "agents", label: "Antigravity" },
                    { value: "cursor", label: "Cursor" },
                    { value: "claude", label: "Claude" },
                  ]}
                />
              </div>

              <div className="text-[12px] text-fg-muted">
                目标路径：<code className="rounded bg-fill px-1.5 py-0.5 font-mono text-[11.5px] text-fg">{activeSkillCfg.path}</code>
              </div>

              <div className="relative">
                <pre className="overflow-x-auto rounded-[10px] border border-separator bg-canvas p-3.5 pr-16 font-mono text-[11.5px] leading-[19px] text-fg">
                  {activeSkillCfg.code}
                </pre>
                <button
                  type="button"
                  onClick={() => copyText(`skill-${skillTab}`, activeSkillCfg.code, "已复制 Skill 安装命令")}
                  className="absolute top-2.5 right-2.5 inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-surface px-2 py-1 text-[11px] font-medium text-fg-secondary shadow-field hover:text-fg"
                >
                  {copiedKey === `skill-${skillTab}` ? <Check className="size-3 text-success-fg" /> : <Copy className="size-3" />}
                  <span>{copiedKey === `skill-${skillTab}` ? "已复制" : "复制"}</span>
                </button>
              </div>

              <div className="mt-auto rounded-[10px] border border-separator bg-canvas p-3.5 text-[12px] leading-[19px] text-fg-secondary">
                <div className="font-medium text-fg">推荐协作方式</div>
                <p className="mt-1">
                  将 <span className="font-mono text-fg">SKILL.md</span> 放入项目作为常驻规则，同时接入 <span className="font-mono text-fg">washi-ui</span> MCP Server：Skill 负责约束设计审美与架构红线，MCP 负责按需查询实时源码与多端令牌。
                </p>
              </div>
            </div>

            <div className="w-paper flex flex-col gap-3 rounded-[14px] p-5 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Segment
                  size="sm"
                  ariaLabel="切换规范文档预览"
                  value={docTab}
                  onChange={setDocTab}
                  options={[
                    { value: "skill", label: "SKILL.md 原文" },
                    { value: "llms", label: "llms.txt 索引" },
                  ]}
                />
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      `raw-${docTab}`,
                      activeDocRaw,
                      docTab === "skill" ? "已复制完整 SKILL.md" : "已复制完整 llms.txt"
                    )
                  }
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] bg-canvas px-2.5 py-1.5 text-[12px] font-medium text-fg-secondary shadow-field transition-colors hover:text-fg"
                >
                  {copiedKey === `raw-${docTab}` ? <Check className="size-3.5 text-success-fg" /> : <Copy className="size-3.5" />}
                  <span>{copiedKey === `raw-${docTab}` ? "已复制全文" : "一键复制全文"}</span>
                </button>
              </div>

              <pre className="h-[280px] overflow-auto rounded-[10px] border border-separator bg-canvas p-4 font-mono text-[11.5px] leading-[18.5px] whitespace-pre-wrap text-fg-secondary">
                {activeDocRaw}
              </pre>
            </div>
          </div>
        </section>

        {/* ==================== 3. Registry CLI Copy-to-Project ==================== */}
        <section aria-label="Registry CLI" className="w-paper flex flex-col gap-5 rounded-[14px] p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <h2 className="text-[19px] font-semibold tracking-[-0.018em] text-fg">
              按需拷贝可编译源码，自动解析依赖并重写导入路径
            </h2>
            <div className="flex items-center gap-2">
              {onOpenComponents && (
                <Button variant="secondary" size="sm" onPress={() => onOpenComponents("ai-ecosystem")}>
                  <span>查看 AI 组件演示</span>
                  <ArrowRight className="size-3.5" />
                </Button>
              )}
              {onOpenFoundations && (
                <Button variant="ghost" size="sm" onPress={onOpenFoundations}>
                  <span>查看设计令牌</span>
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {CLI_PRESETS.map((preset) => {
              const active = cliTarget === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setCliTarget(preset.id)}
                  className={cn(
                    "flex cursor-pointer flex-col gap-1 rounded-[10px] border p-3 text-left transition-colors",
                    active
                      ? "border-accent bg-accent-soft/60"
                      : "border-separator bg-canvas hover:border-border-strong"
                  )}
                >
                  <span className={cn("text-[12.5px] font-medium", active ? "text-accent-soft-fg" : "text-fg")}>
                    {preset.label}
                  </span>
                  <span className="text-[11px] leading-[16px] text-fg-muted">{preset.desc}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-separator bg-canvas px-3.5 py-2.5 font-mono text-[12.5px] text-fg">
            <span className="flex items-center gap-2 overflow-x-auto">
              <Layers className="size-3.5 shrink-0 text-accent" />
              <span>$ {cliCommand}</span>
            </span>
            <button
              type="button"
              onClick={() => copyText("cli-add", cliCommand, "已复制 Registry CLI 命令")}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[6px] bg-surface px-2.5 py-1 font-sans text-[11.5px] font-medium text-fg-secondary shadow-field hover:text-fg"
            >
              {copiedKey === "cli-add" ? <Check className="size-3.5 text-success-fg" /> : <Copy className="size-3.5" />}
              <span>{copiedKey === "cli-add" ? "已复制" : "复制命令"}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
