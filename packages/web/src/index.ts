export { cn } from "./utils";
export {
  WashiProvider,
  useWashi,
  useIsDarkMode,
  type WashiContextValue,
  type WashiDensity,
  type WashiPalette,
  type WashiProviderProps,
  type WashiThemePreference,
} from "./components/WashiProvider";
export { FloatingPortal, type FloatingPortalProps } from "./components/FloatingPortal";
export {
  AreaChartCard,
  BarChartCard,
  BarList,
  ComboChartCard,
  LineChartCard,
  type AreaChartCardProps,
  type BarChartCardProps,
  type BarListItem,
  type BarListProps,
  type BaseChartCardProps,
  type ChartSeriesSpec,
  type ComboChartCardProps,
  type LineChartCardProps,
} from "./components/Charts";

// Core Washi surfaces, layout, navigation, controls, forms & feedback (built on @heroui/react v3)
export { AppShell, type AppShellProps } from "./components/AppShell";
export { Button, type ButtonProps, type ButtonSize, type ButtonVariant } from "./components/Button";
export { SplitButton, type SplitButtonOption, type SplitButtonProps } from "./components/SplitButton";
export { CopyButton, InlineEdit, type CopyButtonProps, type InlineEditProps } from "./components/InteractivePrimitives";
export { FormField, useFormField, type FormFieldContextValue, type FormFieldProps } from "./components/FormField";
export {
  useWashiForm,
  type FieldValidationRule,
  type UseWashiFormOptions,
  type ValidationSchema,
  type WashiFormHandle,
} from "./components/useWashiForm";
export {
  MetricStrip,
  type MetricStripItem,
  type MetricStripProps,
} from "./components/MetricStrip";
export { FacetedFilter, type FacetedFilterOption, type FacetedFilterProps } from "./components/FacetedFilter";
export {
  SkeletonBlock,
  SkeletonCard,
  SkeletonTable,
  WashiErrorBoundary,
  type SkeletonBlockProps,
  type SkeletonCardProps,
  type SkeletonTableProps,
  type WashiErrorBoundaryFallbackProps,
  type WashiErrorBoundaryProps,
} from "./components/Resilience";
export { Card, type CardElevation, type CardProps } from "./components/Card";
export {
  Chip,
  StatusDot,
  TrendChip,
  type ChipAppearance,
  type ChipProps,
  type ChipTone,
  type StatusDotProps,
  type TrendChipProps,
} from "./components/Chip";
export { Segment, type SegmentOption, type SegmentProps } from "./components/Segment";
export { Avatar, AvatarGroup, EmptyState, type AvatarProps, type EmptyStateProps } from "./components/Display";
export { Accordion, type AccordionItemData, type AccordionProps } from "./components/Accordion";
export { Breadcrumbs, Pagination, type BreadcrumbItemData, type BreadcrumbsProps, type PaginationProps } from "./components/Navigation";
export { ActionMenu, type ActionMenuItem, type ActionMenuProps, type ActionMenuSection } from "./components/ActionMenu";
export {
  ContextMenu,
  type ContextMenuItem,
  type ContextMenuProps,
  type ContextMenuSection,
} from "./components/ContextMenu";
export { Input, type InputProps } from "./components/Input";
export { Textarea, type TextareaProps } from "./components/Textarea";
export { SearchField, type SearchFieldProps } from "./components/SearchField";
export { NumberField, type NumberFieldProps } from "./components/NumberField";
export {
  ComboBox,
  DatePicker,
  DateRangePicker,
  OtpInput,
  type ComboBoxOption,
  type ComboBoxProps,
  type DatePickerProps,
  type DateRangePickerProps,
  type DateRangeValue,
  type OtpInputProps,
} from "./components/FormAdvanced";
export { Select, type SelectOption, type SelectProps } from "./components/Select";
export { RadioGroup, type RadioGroupProps, type RadioOption } from "./components/RadioGroup";
export { Checkbox, Switch, type CheckboxProps, type SwitchProps } from "./components/SelectionControls";
export { Alert, type AlertProps, type AlertTone } from "./components/Alert";
export { AlertDialog, Dialog, Drawer, type AlertDialogProps, type DialogProps, type DrawerProps } from "./components/Overlays";
export {
  BadgeAnchor,
  ProgressBar,
  TagList,
  type BadgeAnchorProps,
  type ProgressBarProps,
  type TagItemData,
  type TagListProps,
} from "./components/Feedback";
export {
  DataTable,
  type DataTableColumn,
  type DataTableEditableSpec,
  type DataTableProps,
} from "./components/DataTable";
export { ListFilterBar, type ListFilterBarProps } from "./components/ListFilterBar";
export { CodeBlock, DiffViewer, type CodeBlockProps, type DiffLine, type DiffViewerProps } from "./components/CodeBlock";
export {
  ChartCard,
  Descriptions,
  FileDropzone,
  Stepper,
  Timeline,
  TreeView,
  type ChartCardProps,
  type DescriptionItem,
  type DescriptionsProps,
  type FileDropzoneProps,
  type StepItem,
  type StepperProps,
  type TimelineItem,
  type TimelineProps,
  type TreeNodeData,
  type TreeViewProps,
  type UploadFileItem,
} from "./components/EnterpriseWidgets";
export {
  ActionSheet,
  BottomTabBar,
  type ActionSheetItem,
  type ActionSheetProps,
  type BottomTabBarProps,
  type BottomTabItem,
} from "./components/MobilePrimitives";
export {
  MultiSelect,
  PasswordInput,
  PresetDateRangePicker,
  type MultiSelectOption,
  type MultiSelectProps,
  type PasswordInputProps,
  type PresetDateRangePickerProps,
} from "./components/CommunityInputs";
export {
  AnnouncementBar,
  CategoryBar,
  ImageZoom,
  Marquee,
  NumberTicker,
  PackageManagerCode,
  QRCodeCard,
  Tracker,
  type AnnouncementBarProps,
  type CategoryBarProps,
  type CategorySegment,
  type ImageZoomProps,
  type MarqueeProps,
  type NumberTickerProps,
  type PackageManagerCodeProps,
  type PackageManagerCommand,
  type QRCodeCardProps,
  type TrackerProps,
  type TrackerSlot,
} from "./components/CommunityData";
export {
  DonutChartCard,
  type DonutChartCardProps,
  type DonutSlice,
} from "./components/DonutChartCard";

// Data & Pro showcase widgets
export { KpiCard, type KpiCardProps } from "./components/KpiCard";
export { CommandMenu, type CommandItem, type CommandMenuProps } from "./components/pro/CommandMenu";
export { CommandDialog, type CommandDialogProps } from "./components/pro/CommandDialog";
export { KanbanBoard, type KanbanBoardProps, type KanbanColumn, type KanbanTask } from "./components/pro/KanbanBoard";
export { ScheduleCard, type ScheduleCardProps, type ScheduleEvent } from "./components/pro/ScheduleCard";
export { ActivityRings, type ActivityRingsProps, type RingMetric } from "./components/pro/ActivityRings";

// AI / Agent components
export { AgentAvatar, UserAvatar, type AgentAvatarProps, type UserAvatarProps } from "./components/agent/AgentAvatar";
export { ReasoningPanel, type ReasoningPanelProps } from "./components/agent/ReasoningPanel";
export { AgentProgress, type AgentProgressProps } from "./components/agent/AgentProgress";
export { ToolCallCard, type ToolCallCardProps } from "./components/agent/ToolCallCard";
export { ApprovalCard, type ApprovalCardProps } from "./components/agent/ApprovalCard";
export { SourcesBar, type SourcesBarProps } from "./components/agent/SourcesBar";
export {
  ComposerPanel,
  type ComposerPanelProps,
  type MentionOption,
  type SlashCommandOption,
} from "./components/agent/ComposerPanel";
export { StreamingMarkdown, type StreamingMarkdownProps } from "./components/agent/StreamingMarkdown";
export { ArtifactCard, type ArtifactCardProps } from "./components/agent/ArtifactCard";
export {
  QuestionnaireCard,
  type QuestionnaireCardProps,
  type QuestionnaireItem,
  type QuestionnaireOption,
} from "./components/agent/QuestionnaireCard";
export {
  GenerativeUIContainer,
  GenerativeUIRenderer,
  createGenerativeRegistry,
  type GenerativeUIContainerProps,
  type GenerativeUIRegistryMap,
  type GenerativeUIRendererProps,
  type GenerativeWidgetSpec,
} from "./components/agent/GenerativeUIContainer";
export { VoiceInputBar, type VoiceInputBarProps } from "./components/agent/VoiceInputBar";
export { TokenQuotaMeter, type TokenQuotaMeterProps, type TokenSegment } from "./components/agent/TokenQuotaMeter";
export {
  AssistantMessage,
  UserMessage,
  type AssistantMessageProps,
  type UserMessageProps,
} from "./components/agent/ChatMessage";
export {
  AutoScrollContainer,
  MessageActions,
  WelcomePrompts,
  type AutoScrollContainerProps,
  type MessageActionsProps,
  type WelcomePromptItem,
  type WelcomePromptsProps,
} from "./components/agent/AiEcosystem";
export {
  useWashiChat,
  type UseWashiChatOptions,
  type WashiChatStatus,
  type WashiChatTransport,
  type WashiChatTransportContext,
} from "./components/agent/useWashiChat";
export type {
  AgentRunStatus,
  AgentStep,
  ApprovalOption,
  ApprovalRequest,
  AttachmentItem,
  EffortLevel,
  ModelOption,
  PermissionMode,
  QueuedPrompt,
  SourceItem,
  StepStatus,
  ToolCallItem,
} from "./components/agent/types";

// Official HeroUI v3 primitives (automatically bridged to @washi/tokens)
export {
  Badge,
  ButtonGroup,
  Description,
  Dropdown,
  FieldError,
  InputGroup,
  Kbd,
  Label,
  ListBox,
  Menu,
  Meter,
  Modal,
  Popover,
  ProgressCircle,
  Radio,
  Separator,
  Sheet,
  Skeleton,
  Slider,
  Spinner,
  Surface,
  Table,
  Tabs,
  Tag,
  TagGroup,
  TextField,
  Toast,
  toast,
  toastQueue,
  Tooltip,
} from "@heroui/react";
