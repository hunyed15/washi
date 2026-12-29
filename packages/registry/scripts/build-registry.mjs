import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildApiIndex } from "./build-api-index.mjs";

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

/**
 * Recursively resolves every relative `./` and `../` TS/TSX import starting from `seedFiles`
 * so copied registry items compile completely standalone in external consumer projects.
 */
function resolveLocalFiles(seedFiles) {
  const resolved = new Set();
  const queue = [...seedFiles];
  while (queue.length > 0) {
    const rel = queue.shift();
    if (!rel || resolved.has(rel)) continue;
    const abs = path.join(rootDir, rel);
    if (!fs.existsSync(abs)) continue;
    resolved.add(rel);
    if (!/\.(ts|tsx)$/.test(rel)) continue;
    const text = fs.readFileSync(abs, "utf8");
    const dir = path.posix.dirname(rel);
    const re = /(?:import|export)\s+(?:type\s+)?[\s\S]*?\s+from\s+["'](\.[^"']+)["']/g;
    let m;
    while ((m = re.exec(text)) !== null) {
      const base = path.posix.normalize(path.posix.join(dir, m[1]));
      const cands = [base, `${base}.tsx`, `${base}.ts`, `${base}/index.tsx`, `${base}/index.ts`];
      for (const c of cands) {
        if (fs.existsSync(path.join(rootDir, c))) {
          if (!resolved.has(c)) queue.push(c);
          break;
        }
      }
    }
  }
  return Array.from(resolved).sort();
}

function toPackageName(spec) {
  if (spec.startsWith("@")) {
    const parts = spec.split("/");
    return parts.length >= 2 ? `${parts[0]}/${parts[1]}` : spec;
  }
  return spec.split("/")[0];
}

/**
 * Scans static runtime imports across all resolved files so `washi:add` prints/installs
 * the exact npm dependencies (and @washi/* registry dependencies) needed to compile standalone.
 */
function inferDepsFromFiles(files, extraDeps = []) {
  const npmDeps = new Set(extraDeps);
  const regDeps = new Set();
  for (const rel of files) {
    if (!/\.(ts|tsx)$/.test(rel)) continue;
    const abs = path.join(rootDir, rel);
    if (!fs.existsSync(abs)) continue;
    const text = fs.readFileSync(abs, "utf8");
    const re = /(?:^|\n)\s*(?:import|export)\s+(?!type\b)[\s\S]*?\s+from\s+["']([^"']+)["']/g;
    let m;
    while ((m = re.exec(text)) !== null) {
      const spec = m[1];
      if (spec.startsWith(".") || spec.startsWith("node:")) continue;
      if (spec === "react" || spec === "react-dom" || spec.startsWith("react/") || spec.startsWith("react-dom/")) {
        continue;
      }
      if (spec.startsWith("@washi/")) {
        const mod = spec.replace(/^@washi\//, "").split("/")[0];
        if (mod && mod !== "web") regDeps.add(mod);
        continue;
      }
      npmDeps.add(toPackageName(spec));
    }
  }
  return {
    dependencies: Array.from(npmDeps).sort(),
    registryDependencies: Array.from(regDeps).sort(),
  };
}

function toKebabSlug(name) {
  return name
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase();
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
      "Single-source Neutral-Modern + opt-in washi/gov-blue WCAG AA tokens outputting theme.css, element-plus.css (Vue 3 bridge), tokens.json, tokens.dtcg.json (W3C DTCG), tokens.wxss (WeChat/uni-app), and tokens.rn.{ts,js}",
    files: [
      ...collectFiles("packages/tokens/src"),
      "packages/tokens/dist/theme.css",
      "packages/tokens/dist/element-plus.css",
      "packages/tokens/dist/tokens.json",
      "packages/tokens/dist/tokens.dtcg.json",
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
      "Zero-DOM pure TypeScript logic: WCAG 2.1 contrast/palette engine, ISO QR encoder (uqr), streaming Markdown parser, i18n (zh-CN/zh-TW/en-US), password strength, real-clock date presets, Vercel AI SDK adapter",
    files: collectFiles("packages/core/src"),
    dependencies: ["uqr"],
    registryDependencies: [],
  },
  {
    id: "web",
    package: "@washi/web",
    platform: "web",
    description:
      "React 19 + HeroUI v3 + Tailwind v4 Web & AI Agent UI library with subpath entries (core/charts/ai), reactive WashiProvider, optional peers (katex/mermaid/recharts/shiki), and 0-violation WCAG a11y",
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
      "tailwind-merge",
    ],
    registryDependencies: ["tokens", "core"],
  },
  {
    id: "pc",
    package: "@washi/pc",
    platform: "pc",
    description:
      "Tauri / Electron desktop workbench shell (WindowTitlebar, ActivityRail, W3C APG WorkbenchTabs, horizontal/vertical SplitPane, StatusBar, useGlobalShortcut)",
    files: collectFiles("packages/pc/src"),
    dependencies: ["@gravity-ui/icons"],
    registryDependencies: ["web", "core"],
  },
  {
    id: "app",
    package: "@washi/app",
    platform: "app",
    description:
      "Route B zero-DOM React Native / Expo kit (WashiAppProvider + MobileShell, MobileButton, MobileInput, MobileCard, MobileBadge, MobileListGroup, SwipeCell, PullToRefresh, ResultView, BottomTabBar, ActionSheet)",
    files: collectFiles("packages/app/src"),
    dependencies: [],
    registryDependencies: ["tokens", "core"],
  },
  {
    id: "mini-app",
    package: "@washi/mini-app",
    platform: "mini-app",
    description:
      "Route B zero-DOM Taro 4 / WeChat WXSS Mini App kit (WashiMiniProvider + CapsuleNavbar, NoticeBar, GridMenu, MiniButton, MiniCellGroup, MiniPopup, PickupCodeCard, SkuActionBar, CascaderPicker, MiniTabBar + WXSS)",
    files: collectFiles("packages/mini-app/src"),
    dependencies: [],
    registryDependencies: ["tokens", "core"],
  },
];

const bundleItems = [
  {
    id: "washi-provider",
    module: "web",
    files: resolveLocalFiles(["packages/web/src/components/WashiProvider.tsx", "packages/web/src/utils.ts"]),
    exports: ["WashiProvider", "useWashi", "useIsDarkMode", "cn"],
    dependencies: ["clsx", "tailwind-merge"],
    registryDependencies: ["core"],
  },
  {
    id: "multi-select",
    module: "web",
    files: resolveLocalFiles(["packages/web/src/components/CommunityInputs.tsx"]),
    exports: ["MultiSelect", "PasswordInput", "PresetDateRangePicker"],
    dependencies: ["@gravity-ui/icons"],
    registryDependencies: ["core", "washi-provider"],
  },
  {
    id: "community-data",
    module: "web",
    files: resolveLocalFiles([
      "packages/web/src/components/CommunityData.tsx",
      "packages/web/src/components/DonutChartCard.tsx",
    ]),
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
    dependencies: ["@gravity-ui/icons"],
    registryDependencies: ["core", "washi-provider"],
  },
  {
    id: "modern-primitives",
    module: "web",
    files: resolveLocalFiles([
      "packages/web/src/components/FormField.tsx",
      "packages/web/src/components/InteractivePrimitives.tsx",
      "packages/web/src/components/SplitButton.tsx",
      "packages/web/src/components/FacetedFilter.tsx",
      "packages/web/src/components/Resilience.tsx",
      "packages/web/src/components/pro/CommandDialog.tsx",
    ]),
    exports: [
      "FormField",
      "useFormField",
      "CopyButton",
      "InlineEdit",
      "SplitButton",
      "FacetedFilter",
      "WashiErrorBoundary",
      "SkeletonBlock",
      "SkeletonCard",
      "SkeletonTable",
      "CommandDialog",
    ],
    dependencies: ["@gravity-ui/icons"],
    registryDependencies: ["washi-provider", "context-menu"],
  },
  {
    id: "charts",
    module: "web",
    files: resolveLocalFiles([
      "packages/web/src/components/Charts.tsx",
      "packages/web/src/components/DonutChartCard.tsx",
      "packages/web/src/entries/charts.ts",
    ]),
    exports: [
      "AreaChartCard",
      "BarChartCard",
      "LineChartCard",
      "ComboChartCard",
      "DonutChartCard",
      "BarList",
    ],
    dependencies: ["recharts"],
    registryDependencies: ["washi-provider"],
  },
  {
    id: "enterprise-b-end",
    module: "web",
    files: resolveLocalFiles([
      "packages/web/src/components/ListFilterBar.tsx",
      "packages/web/src/components/Navigation.tsx",
      "packages/web/src/components/EnterpriseWidgets.tsx",
    ]),
    exports: [
      "ListFilterBar",
      "Pagination",
      "Breadcrumbs",
      "TreeView",
      "Descriptions",
      "Timeline",
      "FileDropzone",
      "Stepper",
      "ChartCard",
    ],
    dependencies: ["@gravity-ui/icons"],
    registryDependencies: ["core", "washi-provider", "context-menu"],
  },
  {
    id: "context-menu",
    module: "web",
    files: resolveLocalFiles([
      "packages/web/src/components/ContextMenu.tsx",
      "packages/web/src/components/FloatingPortal.tsx",
      "packages/web/src/components/overlayStack.ts",
    ]),
    exports: ["ContextMenu", "FloatingPortal"],
    dependencies: [],
    registryDependencies: ["washi-provider"],
  },
  {
    id: "ai-ecosystem",
    module: "web",
    files: resolveLocalFiles([
      "packages/web/src/components/agent/AiEcosystem.tsx",
      "packages/web/src/components/agent/StreamingMarkdown.tsx",
      "packages/web/src/components/agent/ComposerPanel.tsx",
      "packages/web/src/components/agent/ApprovalCard.tsx",
      "packages/web/src/components/agent/GenerativeUIContainer.tsx",
      "packages/web/src/components/agent/useWashiChat.ts",
    ]),
    exports: [
      "WelcomePrompts",
      "MessageActions",
      "AutoScrollContainer",
      "StreamingMarkdown",
      "ComposerPanel",
      "ApprovalCard",
      "GenerativeUIContainer",
      "GenerativeUIRenderer",
      "createGenerativeRegistry",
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
      "useGlobalShortcut",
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
      "MobileButton",
      "MobileInput",
      "MobileCard",
      "MobileBadge",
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
      "MiniButton",
      "MiniCellGroup",
      "MiniPopup",
      "PickupCodeCard",
      "SkuActionBar",
      "CascaderPicker",
      "MiniTabBar",
    ],
    dependencies: [],
    registryDependencies: ["tokens", "core"],
  },
];

const apiIndex = buildApiIndex();
const templateItems = parseTemplates();
const items = bundleItems.map((item) => {
  const inferred = inferDepsFromFiles(item.files, item.dependencies ?? []);
  return {
    ...item,
    dependencies: inferred.dependencies,
    registryDependencies: Array.from(
      new Set([...(item.registryDependencies ?? []), ...inferred.registryDependencies])
    ).sort(),
  };
});
const existingItemIds = new Set(items.map((it) => it.id));

// Generate granular self-contained installable items for EVERY @washi/web component file
const fileGroups = new Map();
for (const sym of apiIndex.symbols) {
  if (sym.package !== "@washi/web" || sym.category === "heroui-bridge") continue;
  if (!fileGroups.has(sym.file)) fileGroups.set(sym.file, []);
  fileGroups.get(sym.file).push(sym);
}
for (const [file, syms] of fileGroups.entries()) {
  const base = path.basename(file, path.extname(file));
  const id = toKebabSlug(base);
  if (existingItemIds.has(id)) continue;
  existingItemIds.add(id);
  const resolvedFiles = resolveLocalFiles([file]);
  const inferred = inferDepsFromFiles(resolvedFiles);
  items.push({
    id,
    module: "web",
    files: resolvedFiles,
    exports: syms.map((s) => s.name),
    dependencies: inferred.dependencies,
    registryDependencies: inferred.registryDependencies,
  });
}

const registry = {
  $schema: "https://washi.ui/schema/registry.v3.json",
  name: "washi-ui",
  version: "3.0.0",
  platforms: ["web", "pc", "app", "mini-app"],
  totalSymbols: apiIndex.totalSymbols,
  modules,
  items,
  templates: templateItems.map((t) => t.templateId),
  templateItems,
};

const outPath = path.join(rootDir, "packages/registry/registry.json");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(registry, null, 2) + "\n", "utf8");

// Sync self-contained assets into @washi/mcp-server/assets so published npm/npx package is 100% relocatable
const mcpAssetsDir = path.join(rootDir, "packages/mcp-server/assets");
const assetPairs = [
  ["DESIGN.md", "DESIGN.md"],
  ["llms.txt", "llms.txt"],
  ["skills/washi-ui/SKILL.md", "SKILL.md"],
  ["packages/registry/api-index.json", "api-index.json"],
  ["packages/registry/registry.json", "registry.json"],
  ["packages/tokens/dist/theme.css", "tokens/theme.css"],
  ["packages/tokens/dist/element-plus.css", "tokens/element-plus.css"],
  ["packages/tokens/dist/tokens.json", "tokens/tokens.json"],
  ["packages/tokens/dist/tokens.dtcg.json", "tokens/tokens.dtcg.json"],
  ["packages/tokens/dist/tokens.wxss", "tokens/tokens.wxss"],
  ["packages/tokens/dist/tokens.rn.ts", "tokens/tokens.rn.ts"],
  ["packages/web/src/styles/washi.css", "styles/washi.css"],
];
for (const [srcRel, destRel] of assetPairs) {
  const srcFull = path.join(rootDir, srcRel);
  if (!fs.existsSync(srcFull)) continue;
  const destFull = path.join(mcpAssetsDir, destRel);
  fs.mkdirSync(path.dirname(destFull), { recursive: true });
  fs.copyFileSync(srcFull, destFull);
}

console.log(
  `[washi-registry] wrote ${modules.length} modules, ${items.length} items (with transitive deps), ${templateItems.length} templates + synced mcp-server assets`
);
