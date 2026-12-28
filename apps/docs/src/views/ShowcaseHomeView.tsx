import {
  ArrowDownToLine,
  ArrowRight,
  Check,
  Code,
  Copy,
  Display,
  FilePlus,
  Funnel,
  Globe,
  Layers,
  Magnifier,
  Moon,
  PersonPlus,
  ShieldCheck,
  Sliders,
  Smartphone,
  Sparkles,
  Terminal,
} from "@gravity-ui/icons";
import {
  ActivityRings,
  BarList,
  Button,
  CommandMenu,
  KanbanBoard,
  KpiCard,
  ScheduleCard,
  Segment,
  Tracker,
  cn,
  toast,
} from "@washi/web";
import { ActivityRail, ShortcutBadge, SplitPane, StatusBar, WindowTitlebar } from "@washi/pc";
import { MobileShell, ResultView, SwipeCell } from "@washi/app";
import { CapsuleNavbar, NoticeBar, PickupCodeCard, SkuActionBar } from "@washi/mini-app";
import { useState, type ReactNode } from "react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";

export interface ShowcaseHomeViewProps {
  onOpenComponents: (componentId?: string) => void;
  onOpenTemplates: () => void;
  onOpenFoundations?: () => void;
  onOpenAiTooling?: () => void;
}

function PlatformIcons({ mobile = true }: { mobile?: boolean }) {
  return (
    <span className="flex items-center gap-1.5 text-fg-muted/75" aria-hidden="true">
      <Globe className="size-3.5" />
      <Display className="size-3.5" />
      {mobile && <Smartphone className="size-3.5" />}
    </span>
  );
}

function ShowcaseTile({
  title,
  subtitle,
  onClick,
  children,
  fade = true,
  center = false,
}: {
  title: string;
  subtitle?: string;
  onClick: () => void;
  children: ReactNode;
  fade?: boolean;
  center?: boolean;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className="w-paper group flex cursor-pointer flex-col overflow-hidden rounded-[14px] text-left transition-shadow duration-[var(--w-dur-fast)] hover:shadow-raised"
    >
      <div
        className={cn(
          "relative m-1.5 mb-0 h-[228px] overflow-hidden rounded-[10px] bg-canvas",
          center ? "flex items-center justify-center p-5" : "p-4 pb-0",
          fade && "w-stage-fade"
        )}
      >
        {children}
      </div>

      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-baseline gap-2">
          <span className="text-[13.5px] font-medium text-fg transition-colors group-hover:text-accent">
            {title}
          </span>
          {subtitle && <span className="text-[11.5px] text-fg-muted">{subtitle}</span>}
        </div>
        <PlatformIcons />
      </div>
    </div>
  );
}

const MINI_GRID_ROWS = [
  { region: "ap-east-1", status: "正常", busy: false, cap: 26, spark: [12, 18, 16, 22, 20, 26] },
  { region: "us-west-2", status: "正常", busy: false, cap: 19, spark: [20, 17, 19, 15, 18, 19] },
  { region: "eu-central", status: "高负载", busy: true, cap: 89, spark: [54, 62, 70, 78, 84, 89] },
  { region: "ap-south-1", status: "正常", busy: false, cap: 14, spark: [10, 12, 11, 13, 12, 14] },
];

const DESIGN_PRINCIPLES = [
  {
    index: "01",
    title: "和纸微环影层次",
    en: "Whisper Surface",
    desc: "以中性微灰画布托起纯白层叠纸面，用克制的微环影区分层级而非堆叠粗重边框，让数据与操作自然聚焦。",
  },
  {
    index: "02",
    title: "平衡几何与呼吸感",
    en: "Balanced Geometry",
    desc: "8px 交互控件、14px 卡片容器、4px 空间阶梯与 500 中等字重，兼顾复杂业务密度与长时间阅读的舒适感。",
  },
  {
    index: "03",
    title: "克制色阶与 AA 无障碍",
    en: "Calm & Accessible",
    desc: "黑曜石与钴蓝只留给关键行动点，数据图表默认低饱和岩灰；浅暗双色全量通过 WCAG 2.1 AA 对比度检验。",
  },
  {
    index: "04",
    title: "单源令牌零漂移",
    en: "Single-Source Tokens",
    desc: "一份设计令牌同步生成 Web CSS、JSON、WXSS 与原生对象，明暗主题与紧凑密度即时切换，跨端视觉始终如一。",
  },
];

const PLATFORM_TABS = [
  { value: "web" as const, label: "Web 应用", pkg: "@washi/web" },
  { value: "pc" as const, label: "桌面工作台", pkg: "@washi/pc" },
  { value: "app" as const, label: "移动 App", pkg: "@washi/app" },
  { value: "mini" as const, label: "Mini App", pkg: "@washi/mini-app" },
];

function MiniSpark({ data, color }: { data: number[]; color: string }) {
  const pts = data.map((v, i) => ({ i, v }));
  return (
    <div className="h-5 w-14">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={pts} margin={{ top: 2, right: 1, bottom: 2, left: 1 }}>
          <Area
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={1.5}
            fill="transparent"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

const MCP_QUICK_TOOLS = [
  { name: "washi_list_modules", desc: "6 大跨端模组与 53 套模板索引" },
  { name: "washi_search_components", desc: "按关键词与终端类型实时检索" },
  { name: "washi_get_source", desc: "读取最新 TS / CSS / WXSS 源码" },
  { name: "washi_get_tokens", desc: "导出 json / css / wxss / rn 令牌" },
  { name: "washi_get_guidelines", desc: "返回 DESIGN.md + SKILL.md 护栏" },
];

const MCP_SNIPPET = `{
  "mcpServers": {
    "washi-ui": {
      "command": "node",
      "args": ["<path-to-washi>/packages/mcp-server/src/index.mjs"]
    }
  }
}`;

export function ShowcaseHomeView({
  onOpenComponents,
  onOpenTemplates,
  onOpenFoundations,
  onOpenAiTooling,
}: ShowcaseHomeViewProps) {
  const [activePlatform, setActivePlatform] = useState<"web" | "pc" | "app" | "mini">("web");
  const [quickMode, setQuickMode] = useState<"cli" | "mcp" | "skill">("cli");
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [copiedMcp, setCopiedMcp] = useState(false);

  const installCmd =
    quickMode === "mcp"
      ? "pnpm mcp  # stdio MCP Server (5 tools)"
      : quickMode === "skill"
        ? "cp -R skills/washi-ui .agents/skills/washi-ui"
        : activePlatform === "web"
          ? "pnpm washi:add web --to src/washi"
          : activePlatform === "pc"
            ? "pnpm washi:add pc --to src/washi"
            : activePlatform === "app"
              ? "pnpm washi:add app --to src/washi"
              : "pnpm washi:add mini-app --to src/washi";

  const copyCommand = () => {
    const textToCopy = quickMode === "mcp" ? "pnpm mcp" : installCmd;
    navigator.clipboard?.writeText(textToCopy).catch(() => {});
    setCopiedCmd(true);
    toast.success(
      quickMode === "mcp"
        ? "已复制 MCP 启动命令"
        : quickMode === "skill"
          ? "已复制 Skill 接入命令"
          : "已复制安装命令"
    );
    window.setTimeout(() => setCopiedCmd(false), 1600);
  };

  const copyMcpJson = () => {
    navigator.clipboard?.writeText(MCP_SNIPPET).catch(() => {});
    setCopiedMcp(true);
    toast.success("已复制 MCP 客户端 JSON 配置");
    window.setTimeout(() => setCopiedMcp(false), 1600);
  };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas">
      {/* ==================== 1. Official Brand Hero ==================== */}
      <div className="border-b border-separator bg-surface">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-10 px-5 pt-12 pb-11 md:px-8 md:pt-16 md:pb-12">
          <section className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-separator bg-canvas px-3 py-1 text-[11.5px] font-medium text-fg-secondary">
                <span className="size-1.5 rounded-full bg-accent" />
                <span>Washi（和纸）UI · v2.1</span>
                <span className="text-border-strong">/</span>
                <span className="font-mono text-[11px] text-fg-muted">Web · PC · App · Mini App</span>
              </div>

              <h1 className="text-[36px] font-medium leading-[1.12] tracking-[-0.032em] text-fg sm:text-[48px]">
                一纸贯通四端，
                <span className="block text-fg-muted">为工程与 AI 而生的界面系统。</span>
              </h1>

              <p className="mt-4 max-w-[580px] text-[15px] leading-[24px] text-fg-secondary">
                Washi 以克制的纸面层次、严格的语义令牌与物理隔离的跨端架构，为 Web 应用、Tauri 桌面软件、移动原生与 Mini App 提供统一设计语言，并内建面向 AI 协作的流式组件与规范护栏。
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <Button variant="ink" size="md" onPress={() => onOpenComponents()}>
                  <span>浏览组件库</span>
                  <ArrowRight className="size-4" />
                </Button>
                <Button variant="secondary" size="md" onPress={onOpenTemplates}>
                  <span>探索 53 套场景模板</span>
                </Button>
                {onOpenAiTooling && (
                  <Button variant="secondary" size="md" onPress={onOpenAiTooling}>
                    <Sparkles className="size-3.5 text-accent" />
                    <span>MCP &amp; Skill 接入</span>
                  </Button>
                )}
                {onOpenFoundations && (
                  <Button variant="ghost" size="md" onPress={onOpenFoundations}>
                    <span>设计规范</span>
                  </Button>
                )}
              </div>
            </div>

            {/* Right Quick-Install & Proof Card */}
            <div className="lg:col-span-5">
              <div className="w-paper flex flex-col gap-3.5 rounded-[14px] p-4.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-fg">
                    <Terminal className="size-3.5 text-accent" />
                    <span>
                      {quickMode === "cli"
                        ? "双轨接入 · 源码直拷"
                        : quickMode === "mcp"
                          ? "Washi MCP · 5 个实时工具"
                          : "Agent Skill · 视觉护栏"}
                    </span>
                  </span>
                  <div className="inline-flex items-center rounded-[7px] bg-canvas p-0.5 text-[11px]">
                    {(
                      [
                        { id: "cli", label: "CLI" },
                        { id: "mcp", label: "MCP" },
                        { id: "skill", label: "Skill" },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setQuickMode(m.id)}
                        className={cn(
                          "cursor-pointer rounded-[5px] px-2 py-0.5 font-medium transition-colors",
                          quickMode === m.id
                            ? "bg-surface text-fg shadow-thumb"
                            : "text-fg-muted hover:text-fg"
                        )}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-[9px] border border-separator bg-canvas px-3 py-2.5 font-mono text-[12px] text-fg">
                  <span className="truncate">
                    <span className="mr-1.5 text-fg-muted select-none">$</span>
                    {installCmd}
                  </span>
                  <button
                    type="button"
                    aria-label="复制安装命令"
                    onClick={copyCommand}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-[6px] bg-surface px-2 py-1 font-sans text-[11px] font-medium text-fg-secondary shadow-field transition-colors hover:text-fg"
                  >
                    {copiedCmd ? (
                      <Check className="size-3 text-success-fg" />
                    ) : (
                      <Copy className="size-3" />
                    )}
                    <span>{copiedCmd ? "已复制" : "复制"}</span>
                  </button>
                </div>

                <div className="grid grid-cols-4 divide-x divide-separator border-t border-separator pt-3 text-center">
                  <div className="px-1">
                    <div className="w-num text-[17px] font-medium text-fg">50+</div>
                    <div className="text-[11px] text-fg-muted">组件族</div>
                  </div>
                  <div className="px-1">
                    <div className="w-num text-[17px] font-medium text-fg">53</div>
                    <div className="text-[11px] text-fg-muted">全端模板</div>
                  </div>
                  <div className="px-1">
                    <div className="w-num text-[17px] font-medium text-fg">AA</div>
                    <div className="text-[11px] text-fg-muted">对比达标</div>
                  </div>
                  <div className="px-1">
                    <div className="w-num text-[17px] font-medium text-fg">3 语</div>
                    <div className="text-[11px] text-fg-muted">简/繁/EN</div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-14 px-5 py-12 md:px-8">
        {/* ==================== 2. Design Philosophy (和纸设计理念) ==================== */}
        <section aria-label="设计理念" className="flex flex-col gap-5">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <div className="font-mono text-[11px] font-medium tracking-wider text-accent uppercase">
                Design Philosophy
              </div>
              <h2 className="mt-1 text-[22px] font-medium tracking-[-0.02em] text-fg">
                安静、精密、克制秩序的和纸美学
              </h2>
            </div>
            <p className="max-w-[420px] text-[13px] leading-[20px] text-fg-secondary">
              好的工具界面不抢占注意力。Washi 将视觉噪音降到最低，把清晰度留给业务数据与关键决策。
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {DESIGN_PRINCIPLES.map((item) => (
              <div key={item.index} className="w-paper flex flex-col justify-between gap-4 rounded-[14px] p-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="w-num font-mono text-[11.5px] font-medium text-accent">
                      {item.index}
                    </span>
                    <span className="font-mono text-[10.5px] text-fg-muted">{item.en}</span>
                  </div>
                  <h3 className="mt-3 text-[15px] font-medium text-fg">{item.title}</h3>
                  <p className="mt-2 text-[12.5px] leading-[20px] text-fg-secondary">{item.desc}</p>
                </div>
                <div className="h-[2px] w-8 rounded-full bg-fill" />
              </div>
            ))}
          </div>
        </section>

        {/* ==================== 3. True Multi-Platform Architecture (一源四端真跨端) ==================== */}
        <section aria-label="多端工程优势" className="flex flex-col gap-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <div className="font-mono text-[11px] font-medium tracking-wider text-accent uppercase">
                True Multi-Platform
              </div>
              <h2 className="mt-1 text-[22px] font-medium tracking-[-0.02em] text-fg">
                零 DOM 隔离架构，一套体系驱动四个终端
              </h2>
            </div>

            <Segment
              size="sm"
              ariaLabel="选择目标终端"
              value={activePlatform}
              onChange={setActivePlatform}
              options={PLATFORM_TABS.map((t) => ({ value: t.value, label: t.label }))}
            />
          </div>

          <div className="w-paper grid grid-cols-1 gap-6 overflow-hidden rounded-[14px] p-5 lg:grid-cols-12 lg:p-6">
            {/* Left Platform Narrative */}
            <div className="flex flex-col justify-between gap-5 lg:col-span-5">
              <div className="flex flex-col gap-3">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-[6px] bg-accent-soft px-2.5 py-1 font-mono text-[11.5px] font-medium text-accent-soft-fg">
                  {PLATFORM_TABS.find((t) => t.value === activePlatform)?.pkg}
                </span>

                {activePlatform === "web" && (
                  <>
                    <h3 className="text-[19px] font-medium tracking-[-0.015em] text-fg">
                      现代 Web 与数据密集型控制台
                    </h3>
                    <p className="text-[13.5px] leading-[22px] text-fg-secondary">
                      提供 <code className="rounded bg-fill px-1 font-mono text-[12px]">core / charts / ai</code> 独立子路径按需树摇；内置万行虚拟滚动表格、拖拽看板、全套标准化图表与无障碍浮层体系。
                    </p>
                    <ul className="mt-1 flex flex-col gap-2 text-[13px] text-fg-secondary">
                      <li className="flex items-center gap-2"><Check className="size-3.5 shrink-0 text-success-fg" /> 全量支持 Next.js App Router 服务端架构与 ref 透传</li>
                      <li className="flex items-center gap-2"><Check className="size-3.5 shrink-0 text-success-fg" /> 视口级 FloatingPortal 自动翻转，免疫容器裁切</li>
                      <li className="flex items-center gap-2"><Check className="size-3.5 shrink-0 text-success-fg" /> 精简按需代码高亮、KaTeX 公式与 Mermaid 流程图</li>
                    </ul>
                  </>
                )}

                {activePlatform === "pc" && (
                  <>
                    <h3 className="text-[19px] font-medium tracking-[-0.015em] text-fg">
                      Tauri / Electron 桌面工作台套件
                    </h3>
                    <p className="text-[13.5px] leading-[22px] text-fg-secondary">
                      专为高效率桌面客户端打造，原生集成无边框窗口拖拽区、可调指针分栏、多文档标签页、右键上下文菜单与紧凑密度模式。
                    </p>
                    <ul className="mt-1 flex flex-col gap-2 text-[13px] text-fg-secondary">
                      <li className="flex items-center gap-2"><Check className="size-3.5 shrink-0 text-success-fg" /> WindowTitlebar 内置窗口拖拽区与 macOS / Windows 双风格</li>
                      <li className="flex items-center gap-2"><Check className="size-3.5 shrink-0 text-success-fg" /> SplitPane 支持鼠标指针拖拽与键盘方向键精确调宽</li>
                      <li className="flex items-center gap-2"><Check className="size-3.5 shrink-0 text-success-fg" /> ContextMenu 光标处展开与完整键盘快捷键导航</li>
                    </ul>
                  </>
                )}

                {activePlatform === "app" && (
                  <>
                    <h3 className="text-[19px] font-medium tracking-[-0.015em] text-fg">
                      零 DOM 依赖的移动原生适配层
                    </h3>
                    <p className="text-[13.5px] leading-[22px] text-fg-secondary">
                      彻底切断 Web DOM 依赖，通过 WashiAppProvider 注入 React Native / Expo 原生原语，与 @washi/tokens/rn 令牌无缝协同。
                    </p>
                    <ul className="mt-1 flex flex-col gap-2 text-[13px] text-fg-secondary">
                      <li className="flex items-center gap-2"><Check className="size-3.5 shrink-0 text-success-fg" /> CI 静态门禁保证零 react-dom 与 Web 样式污染</li>
                      <li className="flex items-center gap-2"><Check className="size-3.5 shrink-0 text-success-fg" /> 严格遵守移动原生 ViewStyle / TextStyle 属性规范</li>
                      <li className="flex items-center gap-2"><Check className="size-3.5 shrink-0 text-success-fg" /> 内置 MobileShell、SwipeCell、ResultView 与 ActionSheet</li>
                    </ul>
                  </>
                )}

                {activePlatform === "mini" && (
                  <>
                    <h3 className="text-[19px] font-medium tracking-[-0.015em] text-fg">
                      Taro 与原生 WXSS 双轨 Mini App 套件
                    </h3>
                    <p className="text-[13.5px] leading-[22px] text-fg-secondary">
                      通过 WashiMiniProvider 适配 Taro 4 组件体系，并同步导出纯 tokens.wxss 与 mini-app.wxss 样式表，兼顾微信与多端小程序引擎。
                    </p>
                    <ul className="mt-1 flex flex-col gap-2 text-[13px] text-fg-secondary">
                      <li className="flex items-center gap-2"><Check className="size-3.5 shrink-0 text-success-fg" /> 内置胶囊导航、金刚区网格、核销凭证卡与 SKU 结算条</li>
                      <li className="flex items-center gap-2"><Check className="size-3.5 shrink-0 text-success-fg" /> 纯弹性布局与标准 page 令牌，全小程序引擎原生兼容</li>
                      <li className="flex items-center gap-2"><Check className="size-3.5 shrink-0 text-success-fg" /> 与 Web / App 共享 @washi/core 纯逻辑与标准二维码</li>
                    </ul>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                <Button
                  variant="ink"
                  size="sm"
                  onPress={() =>
                    onOpenComponents(
                      activePlatform === "web"
                        ? "charts-suite"
                        : activePlatform === "pc"
                          ? "pc-workbench"
                          : activePlatform === "app"
                            ? "app-mobile-kit"
                            : "mini-app-kit"
                    )
                  }
                >
                  <span>查看模组交互文档</span>
                  <ArrowRight className="size-3.5" />
                </Button>
                <Button variant="secondary" size="sm" onPress={onOpenTemplates}>
                  <span>浏览对应业务模板</span>
                </Button>
              </div>
            </div>

            {/* Right Live Interactive Stage */}
            <div className="flex items-center justify-center rounded-[12px] bg-canvas p-4 sm:p-6 lg:col-span-7">
              {activePlatform === "web" && (
                <div className="flex w-full max-w-[540px] flex-col gap-3.5">
                  <Tracker
                    title="多区域推理集群可用性"
                    uptimeLabel="99.98% SLA"
                    data={Array.from({ length: 22 }, (_, i) => ({
                      key: String(i),
                      tone: i === 15 ? "warning" : "success",
                      tooltip: `Day ${i + 1}: 正常`,
                    }))}
                  />
                  <BarList
                    title="四端实时会话分布"
                    items={[
                      { name: "Web 控制台", value: 58420, formattedValue: "58.4k" },
                      { name: "Tauri PC 工作台", value: 24180, formattedValue: "24.2k" },
                      { name: "移动 App & Mini App", value: 19060, formattedValue: "19.1k" },
                    ]}
                  />
                </div>
              )}

              {activePlatform === "pc" && (
                <div className="w-paper flex w-full max-w-[560px] flex-col overflow-hidden rounded-[12px]">
                  <WindowTitlebar
                    title="Washi Studio"
                    subtitle="Desktop"
                    onSearchClick={() => toast.info("已呼出全局命令面板 (⌘K)")}
                  />
                  <div className="flex h-44">
                    <ActivityRail
                      activeId="files"
                      onChange={() => {}}
                      items={[
                        { id: "files", label: "工作区", icon: <Layers /> },
                        { id: "term", label: "终端", icon: <Terminal />, badge: 2 },
                        { id: "sec", label: "审计", icon: <ShieldCheck /> },
                      ]}
                    />
                    <SplitPane
                      className="flex-1"
                      defaultLeftPercent={38}
                      left={
                        <div className="flex flex-col gap-1.5 text-[12px] text-fg-secondary">
                          <div className="font-medium text-fg">packages/</div>
                          <div className="pl-2 font-mono text-[11.5px]">tokens / core</div>
                          <div className="pl-2 font-mono text-[11.5px] text-accent">web / pc / app</div>
                        </div>
                      }
                      right={
                        <div className="flex flex-col gap-1.5 font-mono text-[12px] text-fg">
                          <span className="text-fg-muted">// 拖拽中间分隔线实时调宽</span>
                          <span>export const radius = 8;</span>
                          <span className="text-success-fg">✓ 0 drift · WCAG AA</span>
                        </div>
                      }
                    />
                  </div>
                  <StatusBar
                    statusLabel="Tauri 运行时就绪"
                    rightItems={["UTF-8", <ShortcutBadge key="k" keys={["⌘", "K"]} />]}
                  />
                </div>
              )}

              {activePlatform === "app" && (
                <div className="w-full max-w-[360px]">
                  <MobileShell title="审批工作台" subtitle="Washi Native">
                    <SwipeCell
                      title="网关灰度扩容 · NO.402"
                      subtitle="点击展开快捷操作"
                      actions={[
                        { id: "ok", label: "通过", tone: "accent", onPress: () => toast.success("已批准") },
                        { id: "no", label: "驳回", tone: "danger", onPress: () => toast.warning("已驳回") },
                      ]}
                    />
                    <ResultView
                      tone="success"
                      title="配置校验通过"
                      description="所有移动端令牌与安全区已就绪"
                      primaryActionLabel="确认归档"
                      onPrimaryAction={() => toast.success("已归档")}
                    />
                  </MobileShell>
                </div>
              )}

              {activePlatform === "mini" && (
                <div className="w-paper flex w-full max-w-[360px] flex-col overflow-hidden rounded-[20px] bg-canvas">
                  <CapsuleNavbar title="鲜序优选" subtitle="Mini App · 180m" />
                  <div className="flex flex-col gap-2.5 p-3">
                    <NoticeBar text="早高峰门店自提免排队，支持扫码核销" />
                    <PickupCodeCard
                      code="A042"
                      storeName="上海静安嘉里店 · 自提"
                      statusLabel="制作中"
                      etaText="预计 3 分钟后取餐"
                      onShowQr={() => toast.info("已打开核销码")}
                    />
                    <SkuActionBar
                      cartCount={2}
                      priceLabel="¥38.00"
                      onPrimaryPress={() => toast.success("下单成功")}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ==================== 4. Live Component Gallery (精选组件现场体验) ==================== */}
        <section aria-label="组件精选展示" className="flex flex-col gap-5">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <div className="font-mono text-[11px] font-medium tracking-wider text-accent uppercase">
                Live Components
              </div>
              <h2 className="mt-1 text-[22px] font-medium tracking-[-0.02em] text-fg">
                开箱即用的高频业务原语
              </h2>
            </div>
            <Button variant="ghost" size="sm" onPress={() => onOpenComponents()}>
              <span>查看全部 50 组组件</span>
              <ArrowRight className="size-3.5" />
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            <ShowcaseTile title="CommandMenu" subtitle="命令面板" onClick={() => onOpenComponents("command-menu")}>
              <div className="pointer-events-none translate-y-1">
                <CommandMenu
                  compact
                  placeholder="搜索命令或页面…"
                  items={[
                    { id: "c1", group: "快捷操作", label: "新建订单", icon: <FilePlus className="size-3.5" />, shortcut: ["⌘", "N"] },
                    { id: "c2", group: "快捷操作", label: "邀请团队成员", icon: <PersonPlus className="size-3.5" />, shortcut: ["⌘", "I"] },
                    { id: "c3", group: "快捷操作", label: "导出本月账单", icon: <ArrowDownToLine className="size-3.5" />, shortcut: ["⌘", "E"] },
                    { id: "c4", group: "偏好设置", label: "切换暗色主题", icon: <Moon className="size-3.5" />, shortcut: ["⌘", "D"] },
                  ]}
                />
              </div>
            </ShowcaseTile>

            <ShowcaseTile title="KanbanBoard" subtitle="拖拽看板" onClick={() => onOpenComponents("kanban-board")}>
              <div className="pointer-events-none -mr-24 w-[460px]">
                <KanbanBoard
                  className="grid-cols-2 md:grid-cols-2"
                  columns={[
                    {
                      id: "todo",
                      title: "待处理",
                      tasks: [
                        {
                          id: "k1",
                          title: "重构移动端结账流程",
                          description: "将三步结算合并为单页，降低跳出率",
                          comments: 5,
                          attachments: 2,
                          assignee: "陈思远",
                          assigneeTone: "accent",
                        },
                        {
                          id: "k2",
                          title: "接入支付异常告警",
                          description: "对接群机器人与值班轮换",
                          comments: 2,
                          assignee: "林可欣",
                          assigneeTone: "success",
                        },
                      ],
                    },
                    {
                      id: "doing",
                      title: "进行中",
                      tasks: [
                        {
                          id: "k3",
                          title: "升级 OAuth 登录",
                          description: "替换旧版回调中间件并补充单测",
                          comments: 1,
                          assignee: "王浩然",
                          assigneeTone: "warning",
                        },
                      ],
                    },
                  ]}
                />
              </div>
            </ShowcaseTile>

            <ShowcaseTile title="KpiCard" subtitle="指标趋势卡" onClick={() => onOpenComponents("kpi-card")} fade={false} center>
              <div className="w-full max-w-[296px]">
                <KpiCard
                  className="shadow-studio"
                  label="本月集群请求量"
                  value="24,410"
                  trend={{ value: "3.5%", direction: "up" }}
                  footnote="较上月同期增长"
                  tone="accent"
                  sparkline={[14, 18, 16, 23, 21, 28, 32, 30, 38]}
                />
              </div>
            </ShowcaseTile>

            <ShowcaseTile title="ScheduleCard" subtitle="日程排期" onClick={() => onOpenComponents("schedule-card")}>
              <div className="pointer-events-none translate-y-1">
                <ScheduleCard
                  weekday="周日"
                  day="27"
                  events={[
                    { id: "e1", title: "每日站会", time: "09:30 – 10:00", tone: "stone" },
                    { id: "e2", title: "架构评审 1:1", time: "14:00 – 15:00", tone: "teal", joinable: true, liveNow: true },
                    { id: "e3", title: "版本发布同步", time: "16:30 – 17:00", tone: "accent" },
                  ]}
                />
              </div>
            </ShowcaseTile>

            <ShowcaseTile title="DataTable" subtitle="万行虚拟表格" onClick={() => onOpenComponents("data-table")}>
              <div className="pointer-events-none flex flex-col gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-paper inline-flex h-6 items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-fg-secondary">
                    <Funnel className="size-2.5" /> 筛选
                  </span>
                  <span className="w-paper inline-flex h-6 items-center gap-1 rounded-[6px] px-2 text-[11px] font-medium text-fg-secondary">
                    <Sliders className="size-2.5" /> 列显隐
                  </span>
                  <span className="w-paper ml-auto inline-flex h-6 items-center gap-1 rounded-[6px] px-2.5 text-[11px] text-fg-muted">
                    <Magnifier className="size-2.5" /> 搜索节点…
                  </span>
                </div>

                <div className="w-paper overflow-hidden rounded-[10px]">
                  <div className="grid grid-cols-12 border-b border-separator bg-surface-muted/50 px-3 py-1.5 text-[10.5px] font-medium text-fg-secondary">
                    <span className="col-span-3">状态</span>
                    <span className="col-span-3">区域</span>
                    <span className="col-span-3">负载</span>
                    <span className="col-span-3 text-right">趋势</span>
                  </div>
                  <div className="divide-y divide-separator">
                    {MINI_GRID_ROWS.map((r) => (
                      <div key={r.region} className="grid grid-cols-12 items-center px-3 py-2 text-[11.5px]">
                        <span className="col-span-3 inline-flex items-center gap-1.5 text-[11px] font-medium text-fg-secondary">
                          <span className={cn("size-1.5 rounded-full", r.busy ? "bg-warning" : "bg-success")} />
                          {r.status}
                        </span>
                        <span className="col-span-3 truncate font-mono text-[11px] text-fg">{r.region}</span>
                        <span className="w-num col-span-3 flex items-center gap-1.5 text-[11px] text-fg-secondary">
                          <span className="h-1.5 w-8 overflow-hidden rounded-[3px] bg-fill">
                            <span
                              className={cn("block h-full rounded-[3px]", r.busy ? "bg-fg" : "bg-fg-muted/75")}
                              style={{ width: `${r.cap}%` }}
                            />
                          </span>
                          {r.cap}%
                        </span>
                        <span className="col-span-3 flex justify-end">
                          <MiniSpark data={r.spark} color="var(--w-chart-2)" />
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </ShowcaseTile>

            <ShowcaseTile title="ActivityRings" subtitle="目标达成环" onClick={() => onOpenComponents("activity-rings")} fade={false} center>
              <ActivityRings
                className="w-full"
                title="本周交付指标"
                score="94"
                subtitle="综合分"
                rings={[
                  { label: "按期上线", value: "18", target: "20", percent: 90, color: "var(--w-chart-1)" },
                  { label: "单测覆盖", value: "92%", target: "95%", percent: 94, color: "var(--w-chart-2)" },
                  { label: "问题清零", value: "14", target: "16", percent: 84, color: "var(--w-chart-3)" },
                ]}
              />
            </ShowcaseTile>
          </div>
        </section>

        {/* ==================== 5. AI-Native & Engineering Workflow (AI 协作与工程优势) ==================== */}
        <section aria-label="AI 与工程优势" className="flex flex-col gap-5">
          <div>
            <div className="font-mono text-[11px] font-medium tracking-wider text-accent uppercase">
              AI-Native Engineering
            </div>
            <h2 className="mt-1 text-[22px] font-medium tracking-[-0.02em] text-fg">
              让设计与代码在 AI 协作中永不跑偏
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="w-paper flex flex-col gap-3 rounded-[14px] p-5">
              <span className="flex size-9 items-center justify-center rounded-[9px] bg-accent-soft text-accent">
                <Sparkles className="size-4" />
              </span>
              <h3 className="text-[15px] font-medium text-fg">原生 AI 交互与流式状态机</h3>
              <p className="text-[13px] leading-[20px] text-fg-secondary">
                提供 useWashiChat 流式引擎、思考链、工具调用、人工确认卡、KaTeX 公式与 Mermaid 流程图，让智能体的每一步执行都清晰可见。
              </p>
              <button
                type="button"
                onClick={() => onOpenComponents("ai-ecosystem")}
                className="mt-auto inline-flex w-fit cursor-pointer items-center gap-1 text-[12.5px] font-medium text-accent hover:underline"
              >
                查看 AI 组件套件 <ArrowRight className="size-3.5" />
              </button>
            </div>

            <div className="w-paper flex flex-col gap-3 rounded-[14px] p-5">
              <span className="flex size-9 items-center justify-center rounded-[9px] bg-fill text-fg">
                <Code className="size-4" />
              </span>
              <h3 className="text-[15px] font-medium text-fg">双轨分发：按需包 + 源码直拷</h3>
              <p className="text-[13px] leading-[20px] text-fg-secondary">
                支持 core / charts / ai 子路径按需引入，也可通过 washi:add 一键拷贝可编译源码与 53 套完整业务模板并自动重写导入路径。
              </p>
              <button
                type="button"
                onClick={onOpenTemplates}
                className="mt-auto inline-flex w-fit cursor-pointer items-center gap-1 text-[12.5px] font-medium text-accent hover:underline"
              >
                浏览 53 套业务模板 <ArrowRight className="size-3.5" />
              </button>
            </div>

            <div className="w-paper flex flex-col gap-3 rounded-[14px] p-5">
              <span className="flex size-9 items-center justify-center rounded-[9px] bg-success-soft text-success-fg">
                <ShieldCheck className="size-4" />
              </span>
              <h3 className="text-[15px] font-medium text-fg">Skill 护栏 + MCP 实时上下文</h3>
              <p className="text-[13px] leading-[20px] text-fg-secondary">
                内置 DESIGN.md、SKILL.md、静态风格漂移检测与零依赖 MCP 服务，让 AI 编程工具实时读取最新源码、令牌与规范。
              </p>
              {onOpenAiTooling ? (
                <button
                  type="button"
                  onClick={onOpenAiTooling}
                  className="mt-auto inline-flex w-fit cursor-pointer items-center gap-1 text-[12.5px] font-medium text-accent hover:underline"
                >
                  进入 MCP &amp; Skill 接入指南 <ArrowRight className="size-3.5" />
                </button>
              ) : (
                onOpenFoundations && (
                  <button
                    type="button"
                    onClick={onOpenFoundations}
                    className="mt-auto inline-flex w-fit cursor-pointer items-center gap-1 text-[12.5px] font-medium text-accent hover:underline"
                  >
                    查看规范与令牌 <ArrowRight className="size-3.5" />
                  </button>
                )
              )}
            </div>
          </div>

          {/* Dedicated MCP & Skill Capability Panel on Homepage */}
          <div className="w-paper grid grid-cols-1 gap-5 rounded-[14px] p-5 lg:grid-cols-12 lg:p-6">
            <div className="flex flex-col gap-3 lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-accent-soft px-2 py-0.5 font-mono text-[11px] font-medium text-accent-soft-fg">
                  @washi/mcp-server
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-fill px-2 py-0.5 font-mono text-[11px] font-medium text-fg-secondary">
                  skills/washi-ui/SKILL.md
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-fill px-2 py-0.5 font-mono text-[11px] font-medium text-fg-secondary">
                  llms.txt
                </span>
              </div>

              <h3 className="text-[17px] font-medium tracking-[-0.015em] text-fg">
                零依赖 stdio MCP Server 与 Agent Skill 开箱即用
              </h3>
              <p className="text-[13px] leading-[20px] text-fg-secondary">
                兼容 Antigravity、Cursor、Claude Code 与 VS Code。MCP 暴露 5 个实时工具直接读取仓库源码与四端令牌，Skill 配合 <code className="rounded bg-fill px-1 font-mono text-[11.5px]">pnpm check:washi</code> 门禁锁死视觉与跨端边界。
              </p>

              <div className="grid grid-cols-1 gap-1.5 pt-1 sm:grid-cols-2">
                {MCP_QUICK_TOOLS.map((tool) => (
                  <div
                    key={tool.name}
                    className="flex flex-col rounded-[8px] border border-separator bg-canvas px-3 py-2"
                  >
                    <span className="font-mono text-[11.5px] font-medium text-fg">{tool.name}</span>
                    <span className="mt-0.5 text-[11px] text-fg-muted">{tool.desc}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 lg:col-span-6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-medium text-fg-secondary">
                  MCP 客户端配置（Antigravity / Cursor / Claude Code）
                </span>
                <button
                  type="button"
                  onClick={copyMcpJson}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] bg-canvas px-2.5 py-1 text-[11.5px] font-medium text-fg-secondary shadow-field transition-colors hover:text-fg"
                >
                  {copiedMcp ? <Check className="size-3 text-success-fg" /> : <Copy className="size-3" />}
                  <span>{copiedMcp ? "已复制" : "复制 JSON"}</span>
                </button>
              </div>

              <pre className="overflow-x-auto rounded-[10px] border border-separator bg-canvas p-3.5 font-mono text-[11.5px] leading-[19px] text-fg">
                {MCP_SNIPPET}
              </pre>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[12px] text-fg-muted">
                  支持一键复制完整 <span className="font-mono text-fg-secondary">SKILL.md</span> 与 <span className="font-mono text-fg-secondary">llms.txt</span>
                </span>
                {onOpenAiTooling && (
                  <Button variant="ink" size="sm" onPress={onOpenAiTooling}>
                    <span>查看完整 MCP &amp; Skill 文档</span>
                    <ArrowRight className="size-3.5" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 6. Official Bottom CTA & Footer ==================== */}
        <footer className="w-paper flex flex-col gap-6 rounded-[14px] p-6 sm:p-8">
          <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-[18px] font-medium tracking-[-0.015em] text-fg">
                用一套克制而锋利的界面语言，开始你的下一个全端项目
              </h2>
              <p className="mt-1 text-[13px] text-fg-secondary">
                支持浅暗双色、紧凑桌面密度、简/繁/英三语切换与自动化无障碍验证。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button variant="ink" size="md" onPress={() => onOpenComponents("button")}>
                <span>开始使用</span>
                <ArrowRight className="size-4" />
              </Button>
              {onOpenAiTooling && (
                <Button variant="secondary" size="md" onPress={onOpenAiTooling}>
                  <span>MCP &amp; Skill 接入</span>
                </Button>
              )}
              <Button variant="secondary" size="md" onPress={onOpenTemplates}>
                <span>探索模板库</span>
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-separator pt-4 text-[12px] text-fg-muted">
            <span className="font-medium text-fg-secondary">Washi（和纸）UI · v2.1</span>
            <span>Web · Tauri PC · Mobile App · Mini App · WCAG 2.1 AA</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
