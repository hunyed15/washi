import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "../../..");

function collectFiles(relDir) {
  const absDir = path.join(rootDir, relDir);
  if (!fs.existsSync(absDir)) return [];
  const results = [];
  const walk = (cur) => {
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (/\.(ts|tsx|css|wxss)$/.test(entry.name)) {
        results.push(path.relative(rootDir, full).replace(/\\/g, "/"));
      }
    }
  };
  walk(absDir);
  return results.sort();
}

function parseTemplates() {
  const registryPath = path.join(rootDir, "apps/docs/src/views/templates/meta.ts");
  if (!fs.existsSync(registryPath)) return [];
  const text = fs.readFileSync(registryPath, "utf8");
  const blocks = [];
  const re =
    /id:\s*"([^"]+)",\s*\r?\n\s*atlasId:\s*"([^"]+)",\s*\r?\n\s*group:\s*"([^"]+)",\s*\r?\n\s*platforms:\s*\[([^\]]+)\],\s*\r?\n\s*title:\s*"([^"]+)",\s*\r?\n\s*productName:\s*"([^"]+)"/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    const id = m[1];
    const group = m[3];
    const platforms = m[4]
      .split(",")
      .map((s) => s.trim().replace(/^"|"$/g, ""))
      .filter(Boolean);
    const title = m[5];
    const productName = m[6];
    // Locate template implementation file
    let sourceFile = "apps/docs/src/views/templates/registry.tsx";
    const candidates = [
      "apps/docs/src/views/templates/ScenarioTemplates.tsx",
      "apps/docs/src/views/templates/QDataTemplate.tsx",
      "apps/docs/src/views/templates/DataHubTemplate.tsx",
      "apps/docs/src/views/templates/GovTemplates.tsx",
      "apps/docs/src/views/templates/BusinessTemplatesP0.tsx",
      "apps/docs/src/views/templates/BusinessTemplatesP1.tsx",
      "apps/docs/src/views/templates/BrandTemplates.tsx",
      "apps/docs/src/views/templates/AppTemplatesA.tsx",
      "apps/docs/src/views/templates/AppTemplatesB.tsx",
      "apps/docs/src/views/templates/ExperimentalTemplates.tsx",
    ];
    for (const cand of candidates) {
      const full = path.join(rootDir, cand);
      if (fs.existsSync(full) && fs.readFileSync(full, "utf8").includes(id)) {
        sourceFile = cand;
        break;
      }
    }
    blocks.push({
      id: `template-${id}`,
      templateId: id,
      group,
      platforms,
      title,
      productName,
      files: [
        sourceFile,
        "apps/docs/src/views/templates/TemplateChrome.tsx",
        "apps/docs/src/views/templates/types.ts",
        "apps/docs/src/data/demo.ts",
      ],
      registryDependencies: ["web"],
    });
  }
  return blocks;
}

const modules = [
  {
    id: "tokens",
    package: "@washi/tokens",
    platform: "all",
    description:
      "Single-source light/dark WCAG AA tokens outputting theme.css, element-plus.css (Vue 3 / Element Plus bridge), tokens.json, tokens.wxss (WeChat/uni-app), and tokens.rn.ts (React Native)",
    files: [
      ...collectFiles("packages/tokens/src"),
      "packages/tokens/dist/theme.css",
      "packages/tokens/dist/element-plus.css",
      "packages/tokens/dist/tokens.wxss",
      "packages/tokens/dist/tokens.rn.ts",
    ].filter((f) => fs.existsSync(path.join(rootDir, f))),
    dependencies: [],
    registryDependencies: [],
  },
  {
    id: "core",
    package: "@washi/core",
    platform: "all",
    description:
      "Zero-DOM pure TypeScript logic: ISO QR encoder (uqr), streaming Markdown parser, i18n, password strength, real-clock date presets, Vercel AI SDK adapter",
    files: collectFiles("packages/core/src"),
    dependencies: ["uqr"],
    registryDependencies: [],
  },
  {
    id: "web",
    package: "@washi/web",
    platform: "web",
    description:
      "React 19 + HeroUI v3 + Tailwind v4 Web & AI Agent UI library with subpath entries (core/charts/ai), WashiProvider, and full keyboard/a11y",
    files: collectFiles("packages/web/src"),
    dependencies: [
      "@dnd-kit/core",
      "@dnd-kit/sortable",
      "@dnd-kit/utilities",
      "@gravity-ui/icons",
      "@heroui/react",
      "@heroui/styles",
      "@internationalized/date",
      "@tanstack/react-table",
      "clsx",
      "katex",
      "mermaid",
      "recharts",
      "shiki",
      "tailwind-merge",
    ],
    registryDependencies: ["tokens", "core"],
  },
  {
    id: "pc",
    package: "@washi/pc",
    platform: "pc",
    description:
      "Tauri / Electron desktop workbench shell (data-tauri-drag-region WindowTitlebar, ActivityRail, WorkbenchTabs, pointer-drag SplitPane, StatusBar)",
    files: collectFiles("packages/pc/src"),
    dependencies: ["@gravity-ui/icons"],
    registryDependencies: ["web", "core"],
  },
  {
    id: "app",
    package: "@washi/app",
    platform: "app",
    description:
      "Route B zero-DOM Mobile App kit (WashiAppProvider primitive adapter for React Native / Expo + MobileShell, MobileListGroup, SwipeCell, PullToRefresh, ResultView, BottomTabBar, ActionSheet)",
    files: collectFiles("packages/app/src"),
    dependencies: [],
    registryDependencies: ["tokens", "core"],
  },
  {
    id: "mini-app",
    package: "@washi/mini-app",
    platform: "mini-app",
    description:
      "Route B zero-DOM Mini App kit (WashiMiniProvider primitive adapter for Taro 4 + CapsuleNavbar, NoticeBar, GridMenu, PickupCodeCard, SkuActionBar, CascaderPicker, MiniTabBar + WXSS stylesheet)",
    files: collectFiles("packages/mini-app/src"),
    dependencies: [],
    registryDependencies: ["tokens", "core"],
  },
];

const items = [
  {
    id: "washi-provider",
    module: "web",
    files: ["packages/web/src/components/WashiProvider.tsx", "packages/web/src/utils.ts"],
    exports: ["WashiProvider", "useWashi", "cn"],
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["core"],
  },
  {
    id: "multi-select",
    module: "web",
    files: ["packages/web/src/components/CommunityInputs.tsx"],
    exports: ["MultiSelect", "PasswordInput", "PresetDateRangePicker"],
    dependencies: ["@gravity-ui/icons"],
    registryDependencies: ["core", "washi-provider"],
  },
  {
    id: "community-data",
    module: "web",
    files: ["packages/web/src/components/CommunityData.tsx"],
    exports: [
      "Tracker",
      "CategoryBar",
      "DonutChartCard",
      "PackageManagerCode",
      "QRCodeCard",
      "ImageZoom",
      "NumberTicker",
      "Marquee",
      "AnnouncementBar",
    ],
    dependencies: ["@gravity-ui/icons", "recharts"],
    registryDependencies: ["core", "washi-provider"],
  },
  {
    id: "charts",
    module: "web",
    files: ["packages/web/src/components/Charts.tsx", "packages/web/src/entries/charts.ts"],
    exports: ["AreaChartCard", "BarChartCard", "LineChartCard", "ComboChartCard", "BarList"],
    dependencies: ["recharts"],
    registryDependencies: ["washi-provider"],
  },
  {
    id: "enterprise-b-end",
    module: "web",
    files: [
      "packages/web/src/components/ListFilterBar.tsx",
      "packages/web/src/components/Navigation.tsx",
      "packages/web/src/components/EnterpriseWidgets.tsx",
    ],
    exports: ["ListFilterBar", "Pagination", "Breadcrumbs", "TreeView", "Descriptions", "Timeline", "FileDropzone", "Stepper", "ChartCard"],
    dependencies: ["@gravity-ui/icons"],
    registryDependencies: ["core", "washi-provider", "context-menu"],
  },
  {
    id: "context-menu",
    module: "web",
    files: [
      "packages/web/src/components/ContextMenu.tsx",
      "packages/web/src/components/FloatingPortal.tsx",
      "packages/web/src/components/overlayStack.ts",
    ],
    exports: ["ContextMenu", "FloatingPortal"],
    dependencies: [],
    registryDependencies: ["washi-provider"],
  },
  {
    id: "ai-ecosystem",
    module: "web",
    files: [
      "packages/web/src/components/agent/AiEcosystem.tsx",
      "packages/web/src/components/agent/StreamingMarkdown.tsx",
      "packages/web/src/components/agent/ComposerPanel.tsx",
      "packages/web/src/components/agent/ApprovalCard.tsx",
      "packages/web/src/components/agent/useWashiChat.ts",
    ],
    exports: [
      "WelcomePrompts",
      "MessageActions",
      "AutoScrollContainer",
      "StreamingMarkdown",
      "ComposerPanel",
      "ApprovalCard",
      "useWashiChat",
    ],
    dependencies: ["@gravity-ui/icons"],
    registryDependencies: ["core"],
  },
  {
    id: "pc-workbench",
    module: "pc",
    files: ["packages/pc/src/components.tsx", "packages/pc/src/index.ts"],
    exports: [
      "WindowTitlebar",
      "ActivityRail",
      "WorkbenchTabs",
      "SplitPane",
      "StatusBar",
      "ShortcutBadge",
    ],
    dependencies: ["@gravity-ui/icons"],
    registryDependencies: ["web", "core"],
  },
  {
    id: "app-mobile",
    module: "app",
    files: [
      "packages/app/src/primitives.tsx",
      "packages/app/src/components.tsx",
      "packages/app/src/index.ts",
    ],
    exports: [
      "WashiAppProvider",
      "useWashiApp",
      "MobileShell",
      "MobileListGroup",
      "SwipeCell",
      "PullToRefresh",
      "ResultView",
      "BottomTabBar",
      "ActionSheet",
    ],
    dependencies: [],
    registryDependencies: ["tokens", "core"],
  },
  {
    id: "mini-app-kit",
    module: "mini-app",
    files: [
      "packages/mini-app/src/primitives.tsx",
      "packages/mini-app/src/components.tsx",
      "packages/mini-app/src/index.ts",
      "packages/mini-app/src/mini-app.css",
      "packages/mini-app/src/mini-app.wxss",
    ],
    exports: [
      "WashiMiniProvider",
      "useWashiMini",
      "CapsuleNavbar",
      "NoticeBar",
      "GridMenu",
      "PickupCodeCard",
      "SkuActionBar",
      "CascaderPicker",
      "MiniTabBar",
    ],
    dependencies: [],
    registryDependencies: ["tokens", "core"],
  },
];

const templateItems = parseTemplates();

const registry = {
  $schema: "https://washi.ui/schema/registry.v2.json",
  name: "washi-ui",
  version: "2.3.0",
  platforms: ["web", "pc", "app", "mini-app"],
  modules,
  items,
  templates: templateItems.map((t) => t.templateId),
  templateItems,
};

const outPath = path.join(rootDir, "packages/registry/registry.json");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(registry, null, 2) + "\n", "utf8");
console.log(
  `[washi-registry] wrote ${modules.length} modules, ${items.length} items, ${templateItems.length} installable templates -> ${outPath}`
);
