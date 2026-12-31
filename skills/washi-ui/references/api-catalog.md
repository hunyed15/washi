# Washi UI Complete Public API Catalog (Auto-Generated)

> Generated directly from TypeScript AST (`packages/registry/api-index.json`). Total public symbols: **202**.
> Never guess prop names—call MCP `washi_get_component_api({ name })` for exact prop types & defaults.

## `@washi/app` (14)

| Symbol | Kind | Category | Key Props | Optional Peers |
| --- | --- | --- | --- | --- |
| `ActionSheet` | component | mobile | `open`, `onClose`, `title?`, `items`, `cancelLabel?` | — |
| `BottomTabBar` | component | mobile | `items`, `activeId`, `onChange` | — |
| `defaultWebAppPrimitives` | utility | mobile | — | — |
| `MobileBadge` | component | mobile | `label`, `tone?` | — |
| `MobileButton` | component | mobile | `label`, `onPress?`, `variant?`, `size?`, `loading?` | — |
| `MobileCard` | component | mobile | `title?`, `subtitle?`, `rightSlot?`, `children` | — |
| `MobileInput` | component | mobile | `label?`, `value?`, `onChangeText?`, `placeholder?`, `error?` | — |
| `MobileListGroup` | component | mobile | `title?`, `items` | — |
| `MobileShell` | component | mobile | `title`, `subtitle?`, `onBack?`, `rightSlot?`, `bottomSlot?` | — |
| `PullToRefresh` | component | mobile | `onRefresh`, `refreshing?`, `lastUpdatedLabel?`, `children` | — |
| `ResultView` | component | mobile | `tone?`, `title`, `description?`, `primaryActionLabel?`, `onPrimaryAction?` | — |
| `SwipeCell` | component | mobile | `title`, `subtitle?`, `actions` | — |
| `useWashiApp` | hook | mobile | — | — |
| `WashiAppProvider` | component | mobile | `primitives?`, `theme?`, `locale?`, `children` | — |

## `@washi/core` (17)

| Symbol | Kind | Category | Key Props | Optional Peers |
| --- | --- | --- | --- | --- |
| `adjustHexLightnessForContrast` | utility | core-logic | — | — |
| `computeQuotaPercent` | utility | core-logic | — | — |
| `evaluateContrast` | utility | core-logic | — | — |
| `evaluatePasswordStrength` | utility | core-logic | — | — |
| `formatDurationTimer` | utility | core-logic | — | — |
| `fromAiSdkMessage` | utility | core-logic | `id`, `role`, `parts?`, `content?` | — |
| `generateAccessibleBrandPalette` | utility | core-logic | — | — |
| `generateQrMatrix` | utility | core-logic | — | — |
| `getContrastRatio` | utility | core-logic | — | — |
| `getDatePresetRange` | utility | core-logic | — | — |
| `getRelativeLuminance` | utility | core-logic | — | — |
| `getWashiMessages` | utility | core-logic | — | — |
| `parseHexColor` | utility | core-logic | — | — |
| `parseMarkdownBlocks` | utility | core-logic | — | `mermaid` |
| `parseSseChunk` | utility | core-logic | — | — |
| `sanitizeHref` | utility | core-logic | — | — |
| `sortAndFilterRows` | utility | core-logic | — | — |

## `@washi/mini-app` (13)

| Symbol | Kind | Category | Key Props | Optional Peers |
| --- | --- | --- | --- | --- |
| `CapsuleNavbar` | component | mini-app | `title`, `subtitle?`, `onBack?`, `onMenuPress?`, `onClosePress?` | — |
| `CascaderPicker` | component | mini-app | `title?`, `options`, `onComplete?` | — |
| `defaultWebMiniPrimitives` | utility | mini-app | — | — |
| `GridMenu` | component | mini-app | `items`, `columns?` | — |
| `MiniButton` | component | mini-app | `label`, `onClick?`, `variant?`, `size?`, `loading?` | — |
| `MiniCellGroup` | component | mini-app | `title?`, `items` | — |
| `MiniPopup` | component | mini-app | `open`, `onClose`, `title?`, `children` | — |
| `MiniTabBar` | component | mini-app | `items`, `activeId`, `onChange` | — |
| `NoticeBar` | component | mini-app | `text`, `tone?`, `closable?`, `onAction?`, `actionLabel?` | — |
| `PickupCodeCard` | component | mini-app | `code`, `storeName`, `statusLabel`, `etaText?`, `onShowQr?` | — |
| `SkuActionBar` | component | mini-app | `cartCount?`, `priceLabel?`, `secondaryLabel?`, `primaryLabel?`, `onCartPress?` | — |
| `useWashiMini` | hook | mini-app | — | — |
| `WashiMiniProvider` | component | mini-app | `primitives?`, `theme?`, `locale?`, `children` | — |

## `@washi/pc` (7)

| Symbol | Kind | Category | Key Props | Optional Peers |
| --- | --- | --- | --- | --- |
| `ActivityRail` | component | desktop | `items`, `activeId`, `onChange`, `footerSlot?`, `className?` | — |
| `ShortcutBadge` | component | desktop | `keys`, `className?` | — |
| `SplitPane` | component | desktop | `left`, `right`, `orientation?`, `defaultLeftPercent?`, `minLeftPercent?` | — |
| `StatusBar` | component | desktop | `leftItems?`, `rightItems?`, `statusTone?`, `statusLabel?`, `className?` | — |
| `useGlobalShortcut` | hook | desktop | — | — |
| `WindowTitlebar` | component | desktop | `title`, `subtitle?`, `platform?`, `onSearchClick?`, `searchPlaceholder?` | — |
| `WorkbenchTabs` | component | desktop | `tabs`, `activeId`, `onSelect`, `onClose?`, `onNewTab?` | — |

## `@washi/tokens` (13)

| Symbol | Kind | Category | Key Props | Optional Peers |
| --- | --- | --- | --- | --- |
| `chart` | token | tokens | — | — |
| `color` | token | tokens | — | — |
| `font` | token | tokens | — | — |
| `iris` | token | tokens | — | — |
| `motion` | token | tokens | — | — |
| `optInPalettes` | token | tokens | — | — |
| `palette` | token | tokens | — | — |
| `radius` | token | tokens | — | — |
| `shadow` | token | tokens | — | — |
| `shadowRN` | token | tokens | — | — |
| `size` | token | tokens | — | — |
| `space` | token | tokens | — | — |
| `tokens` | token | tokens | — | — |

## `@washi/web/core` (75)

| Symbol | Kind | Category | Key Props | Optional Peers |
| --- | --- | --- | --- | --- |
| `Accordion` | component | primitives | `items`, `allowsMultipleExpanded?`, `defaultExpandedKeys?`, `variant?`, `hideSeparator?` | — |
| `ActionMenu` | component | overlay | `trigger`, `sections`, `placement?`, `onAction?`, `className?` | — |
| `ActionSheet` | component | primitives | `open`, `onClose`, `title?`, `items`, `cancelLabel?` | — |
| `Alert` | component | feedback | `ref?`, `tone?`, `title`, `description?`, `action?` | — |
| `AlertDialog` | component | overlay | `open`, `onClose`, `onConfirm`, `title`, `description` | — |
| `AnnouncementBar` | component | primitives | `tag?`, `text`, `actionLabel?`, `onAction?`, `className?` | — |
| `AppShell` | component | navigation | `sidebar`, `header`, `children`, `inspector?`, `sidebarOpen?` | — |
| `Avatar` | component | primitives | `name`, `src?`, `size?`, `tone?`, `status?` | — |
| `AvatarGroup` | component | primitives | `children`, `maxLabel?` | — |
| `BadgeAnchor` | component | feedback | `count?`, `max?`, `showZero?`, `dot?`, `tone?` | — |
| `BottomTabBar` | component | primitives | `items`, `activeId`, `onChange`, `className?` | — |
| `Breadcrumbs` | component | navigation | `items`, `className?` | — |
| `Button` | component | primitives | `ref?`, `variant?`, `size?`, `loading?`, `loadingDelayMs?` | — |
| `Card` | component | primitives | `ref?`, `elevation?`, `padding?` | — |
| `Checkbox` | component | forms | `checked?`, `defaultChecked?`, `indeterminate?`, `onChange?`, `name?` | — |
| `Chip` | component | primitives | `ref?`, `tone?`, `appearance?`, `size?`, `icon?` | — |
| `cn` | utility | primitives | — | — |
| `CodeBlock` | component | data | `code`, `language?`, `filename?`, `showLineNumbers?`, `maxHeightClass?` | `shiki` |
| `ComboBox` | component | forms | `name?`, `label?`, `description?`, `error?`, `placeholder?` | — |
| `CommandDialog` | component | overlay | `open`, `onOpenChange`, `items`, `placeholder?`, `enableShortcut?` | — |
| `CommandMenu` | component | navigation | `items`, `placeholder?`, `compact?`, `shortcutHint?`, `onClose?` | — |
| `ContextMenu` | component | overlay | `sections`, `onAction?`, `children`, `className?` | — |
| `CopyButton` | component | primitives | `value`, `label?`, `copiedLabel?`, `showLabel?`, `variant?` | — |
| `DataTable` | component | data | `rows`, `columns`, `getRowId`, `searchable?`, `searchPlaceholder?` | — |
| `DatePicker` | component | forms | `label?`, `description?`, `error?`, `value?`, `defaultValue?` | — |
| `DateRangePicker` | component | forms | `label?`, `description?`, `error?`, `value?`, `defaultValue?` | — |
| `Descriptions` | component | data | `title?`, `items`, `columns?`, `className?` | — |
| `Dialog` | component | overlay | `open`, `onClose`, `title`, `description?`, `children` | — |
| `DiffViewer` | component | data | `filename`, `lines`, `additions?`, `deletions?`, `className?` | — |
| `Drawer` | component | overlay | `open`, `onClose`, `title`, `description?`, `side?` | — |
| `EmptyState` | component | primitives | `icon`, `title`, `description`, `action?`, `className?` | — |
| `FacetedFilter` | component | forms | `title`, `options`, `selected`, `onChange`, `searchable?` | — |
| `FileDropzone` | component | data | `title?`, `hint?`, `accept?`, `files`, `onFilesAdd?` | — |
| `FloatingPortal` | component | overlay | `open`, `anchorRef`, `onClose`, `placement?`, `matchWidth?` | — |
| `FormField` | component | forms | `label`, `htmlFor?`, `description?`, `error?`, `required?` | — |
| `ImageZoom` | component | primitives | `src?`, `alt`, `caption?`, `fallback?`, `className?` | — |
| `InlineEdit` | component | primitives | `value`, `onSave`, `placeholder?`, `ariaLabel?`, `disabled?` | — |
| `Input` | component | forms | `ref?`, `label?`, `description?`, `error?`, `size?` | — |
| `KanbanBoard` | component | data | `columns`, `onTaskClick?`, `onAddClick?`, `onMoveTask?`, `onReorderTask?` | — |
| `ListFilterBar` | component | data | `children`, `advancedFilters?`, `defaultExpanded?`, `actions?`, `selectionBar?` | — |
| `Marquee` | component | primitives | `items`, `pauseOnHover?`, `reverse?`, `durationSec?`, `className?` | — |
| `MetricStrip` | component | primitives | `items`, `variant?`, `compact?`, `className?` | — |
| `MultiSelect` | component | forms | `ref?`, `name?`, `label?`, `description?`, `error?` | — |
| `NumberField` | component | forms | `ref?`, `label?`, `description?`, `error?`, `value?` | — |
| `NumberTicker` | component | primitives | `value`, `prefix?`, `suffix?`, `decimals?`, `durationMs?` | — |
| `OtpInput` | component | forms | `label?`, `description?`, `error?`, `length?`, `value?` | — |
| `PackageManagerCode` | component | primitives | `commands`, `title?`, `className?` | — |
| `Pagination` | component | navigation | `page`, `totalPages`, `totalItems?`, `onChange`, `pageSize?` | — |
| `PasswordInput` | component | forms | `ref?`, `name?`, `label?`, `description?`, `error?` | — |
| `PresetDateRangePicker` | component | forms | `label?`, `description?`, `value?`, `defaultValue?`, `onChange?` | — |
| `ProgressBar` | component | feedback | `label?`, `value?`, `maxValue?`, `tone?`, `size?` | — |
| `QRCodeCard` | component | primitives | `value`, `title?`, `subtitle?`, `ecc?`, `sizePx?` | — |
| `RadioGroup` | component | forms | `label?`, `description?`, `error?`, `options`, `value` | — |
| `ScheduleCard` | component | data | `weekday`, `day`, `events`, `onJoin?`, `className?` | — |
| `SearchField` | component | forms | `ref?`, `label?`, `description?`, `placeholder?`, `value?` | — |
| `Segment` | component | navigation | `options`, `value`, `onChange`, `size?`, `layoutId?` | — |
| `Select` | component | forms | `label?`, `description?`, `error?`, `placeholder?`, `name?` | — |
| `SkeletonBlock` | component | feedback | `className?` | — |
| `SkeletonCard` | component | feedback | `lines?`, `hasHeader?`, `className?` | — |
| `SkeletonTable` | component | feedback | `rows?`, `columns?`, `className?` | — |
| `SplitButton` | component | primitives | `label`, `icon?`, `onPrimaryClick`, `options`, `variant?` | — |
| `StatusDot` | component | primitives | `tone?`, `label`, `live?`, `muted?` | — |
| `Stepper` | component | data | `steps`, `activeIndex`, `onStepClick?`, `className?` | — |
| `Switch` | component | forms | `checked?`, `defaultChecked?`, `onChange?`, `name?`, `value?` | — |
| `TagList` | component | feedback | `label?`, `items`, `selectedIds?`, `onSelectionChange?`, `onRemove?` | — |
| `Textarea` | component | forms | `ref?`, `label?`, `description?`, `error?`, `variant?` | — |
| `Timeline` | component | data | `items`, `className?` | — |
| `TreeView` | component | data | `nodes`, `selectedId?`, `onSelect?`, `defaultExpandedIds?`, `checkable?` | — |
| `TrendChip` | component | primitives | `value`, `direction?`, `positive?`, `appearance?`, `className?` | — |
| `useFormField` | hook | forms | — | — |
| `useIsDarkMode` | hook | primitives | — | — |
| `useWashi` | hook | primitives | — | — |
| `useWashiForm` | hook | forms | `initialValues`, `rules?`, `focusFirstError?` | — |
| `WashiErrorBoundary` | component | feedback | `children`, `title?`, `description?`, `resetKeys?`, `onError?` | — |
| `WashiProvider` | component | primitives | `locale?`, `density?`, `dir?`, `theme?`, `palette?` | — |

## `@washi/web/charts` (11)

| Symbol | Kind | Category | Key Props | Optional Peers |
| --- | --- | --- | --- | --- |
| `ActivityRings` | component | charts | `title`, `score`, `subtitle?`, `rings`, `className?` | — |
| `AreaChartCard` | component | charts | `title`, `subtitle?`, `metric?`, `trend?`, `periods?` | `recharts` |
| `BarChartCard` | component | charts | `title`, `subtitle?`, `metric?`, `trend?`, `periods?` | `recharts` |
| `BarList` | component | charts | `title?`, `subtitle?`, `items`, `sortOrder?`, `onValueClick?` | — |
| `CategoryBar` | component | charts | `title?`, `segments`, `markerPercent?`, `className?` | — |
| `ChartCard` | component | charts | `title`, `subtitle?`, `metric?`, `trend?`, `periods?` | — |
| `ComboChartCard` | component | charts | `title`, `subtitle?`, `metric?`, `trend?`, `periods?` | `recharts` |
| `DonutChartCard` | component | charts | `title`, `subtitle?`, `centerLabel?`, `centerValue?`, `trend?` | `recharts` |
| `KpiCard` | component | charts | `label`, `value`, `trend?`, `footnote?`, `icon?` | `recharts` |
| `LineChartCard` | component | charts | `title`, `subtitle?`, `metric?`, `trend?`, `periods?` | `recharts` |
| `Tracker` | component | charts | `title?`, `uptimeLabel?`, `data`, `className?` | — |

## `@washi/web/ai` (22)

| Symbol | Kind | Category | Key Props | Optional Peers |
| --- | --- | --- | --- | --- |
| `AgentAvatar` | component | ai | `size?`, `active?`, `label?`, `className?` | — |
| `AgentProgress` | component | ai | `steps`, `title?`, `defaultOpen?`, `className?` | — |
| `ApprovalCard` | component | ai | `request`, `onDecide`, `onSkip?`, `enableHotkeys?`, `className?` | — |
| `ArtifactCard` | component | ai | `title`, `kind`, `version?`, `language?`, `summary?` | — |
| `AssistantMessage` | component | ai | `agentName?`, `modelName?`, `streaming?`, `copyText?`, `onRegenerate?` | — |
| `AutoScrollContainer` | component | ai | `children`, `maxHeightClass?`, `watchKey?`, `className?` | — |
| `ComposerPanel` | component | ai | `value`, `onChange`, `onSubmit`, `onStop?`, `status?` | — |
| `createGenerativeRegistry` | utility | ai | — | — |
| `GenerativeUIContainer` | component | ai | `schemaType`, `title?`, `status`, `data?`, `renderReady?` | — |
| `GenerativeUIRenderer` | component | ai | `registry`, `schemaType`, `data`, `status?`, `title?` | — |
| `MessageActions` | component | ai | `contentToCopy`, `branchIndex?`, `branchCount?`, `onBranchChange?`, `onRegenerate?` | — |
| `QuestionnaireCard` | component | ai | `title?`, `questions`, `onSubmit`, `onSkip?`, `className?` | — |
| `ReasoningPanel` | component | ai | `durationSec?`, `streaming?`, `summary`, `defaultOpen?`, `className?` | — |
| `SourcesBar` | component | ai | `sources`, `className?` | — |
| `StreamingMarkdown` | component | ai | `content`, `streaming?`, `sources?`, `onCitationClick?`, `className?` | `katex`, `mermaid` |
| `TokenQuotaMeter` | component | ai | `usedTokens`, `limitTokens`, `segments`, `onCompact?`, `className?` | — |
| `ToolCallCard` | component | ai | `tool`, `defaultOpen?`, `className?` | — |
| `UserAvatar` | component | ai | `initials`, `size?`, `className?` | — |
| `UserMessage` | component | ai | `content`, `attachments?`, `timestamp?`, `className?` | — |
| `useWashiChat` | hook | ai | `initialMessages?`, `endpoint?`, `headers?`, `transport?`, `onError?` | — |
| `VoiceInputBar` | component | ai | `recording`, `durationSec?`, `transcript?`, `onToggleRecord`, `onCancel?` | — |
| `WelcomePrompts` | component | ai | `title?`, `subtitle?`, `prompts`, `onSelect`, `className?` | — |

## `@washi/web` (30)

| Symbol | Kind | Category | Key Props | Optional Peers |
| --- | --- | --- | --- | --- |
| `Badge` | component | heroui-bridge | — | — |
| `ButtonGroup` | component | heroui-bridge | — | — |
| `Description` | component | heroui-bridge | — | — |
| `Dropdown` | component | heroui-bridge | — | — |
| `FieldError` | component | heroui-bridge | — | — |
| `InputGroup` | component | heroui-bridge | — | — |
| `Kbd` | component | heroui-bridge | — | — |
| `Label` | component | heroui-bridge | — | — |
| `ListBox` | component | heroui-bridge | — | — |
| `Menu` | component | heroui-bridge | — | — |
| `Meter` | component | heroui-bridge | — | — |
| `Modal` | component | heroui-bridge | — | — |
| `Popover` | component | heroui-bridge | — | — |
| `ProgressCircle` | component | heroui-bridge | — | — |
| `Radio` | component | heroui-bridge | — | — |
| `Separator` | component | heroui-bridge | — | — |
| `Sheet` | component | heroui-bridge | — | — |
| `Skeleton` | component | heroui-bridge | — | — |
| `Slider` | component | heroui-bridge | — | — |
| `Spinner` | component | heroui-bridge | — | — |
| `Surface` | component | heroui-bridge | — | — |
| `Table` | component | heroui-bridge | — | — |
| `Tabs` | component | heroui-bridge | — | — |
| `Tag` | component | heroui-bridge | — | — |
| `TagGroup` | component | heroui-bridge | — | — |
| `TextField` | component | heroui-bridge | — | — |
| `toast` | utility | heroui-bridge | — | — |
| `Toast` | component | heroui-bridge | — | — |
| `toastQueue` | utility | heroui-bridge | — | — |
| `Tooltip` | component | heroui-bridge | — | — |
