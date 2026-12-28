export type ComponentCategory = "basic" | "form" | "feedback" | "data" | "ai" | "platform";

export interface ComponentMetaItem {
  id: string;
  name: string;
  category: ComponentCategory;
  summary: string;
}

export const CATEGORY_ORDER: ComponentCategory[] = ["basic", "form", "feedback", "data", "ai", "platform"];

export const CATEGORY_LABELS: Record<ComponentCategory, string> = {
  basic: "基础组件",
  form: "表单控件",
  feedback: "反馈与浮层",
  data: "数据与工作流",
  ai: "AI 组件",
  platform: "多端模组",
};

export const COMPONENT_META: ComponentMetaItem[] = [
  {
    "id": "button",
    "name": "Button",
    "category": "basic",
    "summary": "基于 @heroui/react 与 React Aria 的按钮组件，内置光学图标微调、按压缩放与按钮组支持。"
  },
  {
    "id": "card",
    "name": "Card",
    "category": "basic",
    "summary": "纯白微环影卡片容器，提供 Header、Title、Description、Body 和 Footer 组合插槽。"
  },
  {
    "id": "chip",
    "name": "Chip",
    "category": "basic",
    "summary": "用来标注状态、分类和同比涨跌的胶囊标签，使用柔和半透明语义色保持克制。"
  },
  {
    "id": "segment",
    "name": "Segment",
    "category": "basic",
    "summary": "基于 HeroUI Tabs 的分段控件，4.5% 半透明油墨轨道配合平滑原生 SelectionIndicator 滑块。"
  },
  {
    "id": "avatar",
    "name": "Avatar",
    "category": "basic",
    "summary": "基于 HeroUI Avatar，展示用户头像或姓名缩写，支持在线状态点和头像组堆叠。"
  },
  {
    "id": "breadcrumbs",
    "name": "Breadcrumbs",
    "category": "basic",
    "summary": "展示当前所在层级路径，使用光学右箭头分隔，支持点击返回上级。"
  },
  {
    "id": "accordion",
    "name": "Accordion",
    "category": "basic",
    "summary": "基于 HeroUI Accordion 的平滑手风琴面板，适合 FAQ、配置分组和详情折叠。"
  },
  {
    "id": "input",
    "name": "Input",
    "category": "form",
    "summary": "基于 HeroUI TextField 与 InputGroup，默认纯白微环影表单，卡片内可切换半透明 secondary 变体。"
  },
  {
    "id": "select",
    "name": "Select",
    "category": "form",
    "summary": "基于 HeroUI Select 与 React Aria ListBox 的浮层选择器，支持 Portal 渲染与键盘导航。"
  },
  {
    "id": "search-field",
    "name": "SearchField",
    "category": "form",
    "summary": "带光学搜索图标、一键清空按钮与快捷键徽标的专用检索输入框。"
  },
  {
    "id": "number-field",
    "name": "NumberField",
    "category": "form",
    "summary": "基于 HeroUI NumberField 的数值步进器，强制开启等宽数字对齐（.w-num）。"
  },
  {
    "id": "radio-group",
    "name": "RadioGroup",
    "category": "form",
    "summary": "支持常规单选列表与卡片式选项行的单选组，适合套餐选择与配置切换。"
  },
  {
    "id": "switch",
    "name": "Switch & Checkbox",
    "category": "form",
    "summary": "基于 HeroUI Switch / Checkbox，内置 150ms SVG 描边勾选动画与无障碍焦点环。"
  },
  {
    "id": "alert",
    "name": "Alert",
    "category": "feedback",
    "summary": "HeroUI 风格的纯白浮起提示卡，仅由语义图标与标题着色，避免刺眼整块糖果底色。"
  },
  {
    "id": "dialog",
    "name": "Dialog & Drawer",
    "category": "feedback",
    "summary": "基于 HeroUI Modal / Drawer，支持 React Aria Portal、焦点陷阱与 GPU 进出场过渡。"
  },
  {
    "id": "action-menu",
    "name": "ActionMenu",
    "category": "feedback",
    "summary": "基于 HeroUI Dropdown 与 Menu 的浮层操作菜单，支持分组、图标、快捷键与危险操作。"
  },
  {
    "id": "toast-progress",
    "name": "Toast & Progress",
    "category": "feedback",
    "summary": "轻提示队列 Toast、进度条 ProgressBar、加载骨架与角标徽章 BadgeAnchor、标签筛选 TagList。"
  },
  {
    "id": "empty-state",
    "name": "EmptyState",
    "category": "feedback",
    "summary": "列表无数据或首次使用时给出明确解释和下一步操作。"
  },
  {
    "id": "kpi-card",
    "name": "KpiCard",
    "category": "data",
    "summary": "仪表盘顶部关键指标卡，数字自动等宽对齐，可选趋势胶囊与迷你折线图。"
  },
  {
    "id": "data-table",
    "name": "DataTable",
    "category": "data",
    "summary": "双层表圈托盘表头 + 内层白色数据行的嵌套式表格，支持搜索筛选和点击列排序。"
  },
  {
    "id": "pagination",
    "name": "Pagination",
    "category": "data",
    "summary": "基于 HeroUI Pagination 的企业分页控件，支持自动折叠页码、每页条数切换、快速跳页与等宽数字排版。"
  },
  {
    "id": "list-filter-bar",
    "name": "ListFilterBar",
    "category": "data",
    "summary": "中后台与政务列表页标准筛选条：首行筛选 + 可折叠高级筛选 + 右侧主操作栏 + 批量选择提示条。"
  },
  {
    "id": "command-menu",
    "name": "CommandMenu",
    "category": "data",
    "summary": "键盘优先的命令面板，支持模糊搜索、分组列表和物理按键风格快捷键提示。"
  },
  {
    "id": "kanban-board",
    "name": "KanbanBoard",
    "category": "data",
    "summary": "多列任务看板，半透明列托盘配浮起白色任务卡，支持计数、评论附件与负责人头像。"
  },
  {
    "id": "schedule-card",
    "name": "ScheduleCard",
    "category": "data",
    "summary": "紧凑日程议程卡，左侧大号日期、右侧色标会议条、当前时间虚线与快捷加入按钮。"
  },
  {
    "id": "activity-rings",
    "name": "ActivityRings",
    "category": "data",
    "summary": "多层圆角端点活动环与指标明细卡，适用于目标达成、健康得分或交付 SLA 概览。"
  },
  {
    "id": "composer-panel",
    "name": "ComposerPanel",
    "category": "ai",
    "summary": "带分支/目录/上下文用量条的浮动对话输入框，集成附件、权限模式、模型和推理深度切换。"
  },
  {
    "id": "agent-progress",
    "name": "AgentProgress",
    "category": "ai",
    "summary": "折叠式多步骤任务进度卡，把正在进行的步骤和剩余数量清楚标出来。"
  },
  {
    "id": "tool-call",
    "name": "ToolCallCard",
    "category": "ai",
    "summary": "展示工具名称、摘要和执行耗时，点击可展开查看原始入参和返回结果。"
  },
  {
    "id": "approval-card",
    "name": "ApprovalCard",
    "category": "ai",
    "summary": "在对话流里直接让用户确认关键操作，支持数字键 1–9 选选项，确认后原地变成回执。"
  },
  {
    "id": "reasoning-sources",
    "name": "Reasoning & Sources",
    "category": "ai",
    "summary": "可折叠的推理过程、来源引用列表与助手头像。"
  },
  {
    "id": "date-picker",
    "name": "DatePicker & Range",
    "category": "form",
    "summary": "单日与日期区间选择器，基于 HeroUI v3 日历浮层与 ISO 日期值封装。"
  },
  {
    "id": "combo-box",
    "name": "ComboBox",
    "category": "form",
    "summary": "支持输入检索与描述辅助文本的自动完成下拉选择器。"
  },
  {
    "id": "otp-input",
    "name": "OtpInput",
    "category": "form",
    "summary": "4 位或 6 位分段数字验证码输入框，支持自动聚焦推进与完成回调。"
  },
  {
    "id": "file-dropzone",
    "name": "FileDropzone",
    "category": "form",
    "summary": "支持拖拽与点击选中的文件上传区，内置进度条与状态徽标。"
  },
  {
    "id": "alert-dialog",
    "name": "AlertDialog & Stepper",
    "category": "feedback",
    "summary": "危险操作二次确认弹窗与多步流程向导条。"
  },
  {
    "id": "mobile-primitives",
    "name": "BottomTabBar & ActionSheet",
    "category": "feedback",
    "summary": "面向移动 App 与 Mini App 的底部标签导航及操作菜单面板。"
  },
  {
    "id": "code-diff",
    "name": "CodeBlock & DiffViewer",
    "category": "data",
    "summary": "带行号与一键复制的代码展示块，以及增量代码变更 Diff 视图。"
  },
  {
    "id": "timeline-descriptions",
    "name": "Timeline & Descriptions",
    "category": "data",
    "summary": "垂直时间线事件流与多列键值详情属性网格。"
  },
  {
    "id": "tree-chart",
    "name": "TreeView & ChartCard",
    "category": "data",
    "summary": "支持三态勾选（checked/indeterminate）、锁定标识与节点悬停操作的树形目录，及周期切换图表外壳。"
  },
  {
    "id": "ai-streaming-artifact",
    "name": "StreamingMarkdown & Artifact",
    "category": "ai",
    "summary": "带行内引用溯源角的流式 Markdown 渲染器与右侧画布 Artifact 卡片。"
  },
  {
    "id": "ai-questionnaire-genui",
    "name": "Questionnaire & GenerativeUI",
    "category": "ai",
    "summary": "多题结构化追问卡与 Schema 驱动动态组件容器（带骨架与降级态）。"
  },
  {
    "id": "ai-voice-quota",
    "name": "VoiceInputBar & TokenQuota",
    "category": "ai",
    "summary": "实时语音波形输入条与上下文明细配额弹窗。"
  },
  {
    "id": "multi-select-password",
    "name": "MultiSelect & PasswordInput",
    "category": "form",
    "summary": "Origin UI 风格多选标签输入框与实时密码强度校验控件。"
  },
  {
    "id": "tracker-donut",
    "name": "Tracker, CategoryBar & Donut",
    "category": "data",
    "summary": "Tremor 风格服务可用性状态条、多段占比进度条与环图统计卡。"
  },
  {
    "id": "charts-suite",
    "name": "Area, Bar, Line, Combo & BarList",
    "category": "data",
    "summary": "Tremor 风格标准数据图表家族（AreaChartCard / BarChartCard / LineChartCard / ComboChartCard / BarList），默认低饱和岩灰主色。"
  },
  {
    "id": "dev-dx-widgets",
    "name": "PackageManager, QR & Ticker",
    "category": "data",
    "summary": "Kibo UI / Magic UI 风格的包管理器切换命令条、二维码卡片、图片放大、动态数字与公告横幅。"
  },
  {
    "id": "ai-ecosystem",
    "name": "WelcomePrompts & MessageActions",
    "category": "ai",
    "summary": "Ant Design X / Vercel AI Elements / assistant-ui 风格的欢迎推荐卡、消息分支动作栏、智能粘底滚动容器及 Mermaid/Math 渲染。"
  },
  {
    "id": "pc-workbench",
    "name": "PC 桌面工作台 (@washi/pc)",
    "category": "platform",
    "summary": "面向 Tauri / Electron 桌面软件的窗口标题栏、主活动图标栏、多文档标签页、可调分栏与底部状态条。"
  },
  {
    "id": "app-mobile-kit",
    "name": "移动 App 套件 (@washi/app)",
    "category": "platform",
    "summary": "Vant / TDesign 风格的 390px 移动外壳、分组列表、左滑操作行、下拉刷新条与结果状态页。"
  },
  {
    "id": "mini-app-kit",
    "name": "Mini App 套件 (@washi/mini-app)",
    "category": "platform",
    "summary": "支持 Taro React 19 与纯 WXSS/uni-app（mini-app.css）的双轨 Mini App 套件，内置胶囊导航、金刚区、取餐核销码、SKU 结算条与地区级联选择。"
  }
];
