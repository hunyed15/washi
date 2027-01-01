#!/usr/bin/env node
/**
 * @washi/mcp-server v1.0.0 — Zero-dependency MCP (Model Context Protocol) stdio server
 * Powered by live TypeScript AST API introspection (180+ public symbols),
 * WCAG 2.1 contrast & accessible palette generation, multi-platform UI planning,
 * anti-hallucination import & a11y code auditing, project inspection,
 * 7 live MCP resources, and 4 guided MCP prompts.
 */
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "../../..");
const bundledAssetsDir = path.resolve(__dirname, "../assets");

const ASSET_FALLBACK_MAP = {
  "DESIGN.md": "DESIGN.md",
  "llms.txt": "llms.txt",
  "skills/washi-ui/SKILL.md": "SKILL.md",
  "packages/registry/api-index.json": "api-index.json",
  "packages/registry/registry.json": "registry.json",
  "packages/tokens/dist/theme.css": "tokens/theme.css",
  "packages/tokens/dist/element-plus.css": "tokens/element-plus.css",
  "packages/tokens/dist/tokens.json": "tokens/tokens.json",
  "packages/tokens/dist/tokens.dtcg.json": "tokens/tokens.dtcg.json",
  "packages/tokens/dist/tokens.wxss": "tokens/tokens.wxss",
  "packages/tokens/dist/tokens.rn.ts": "tokens/tokens.rn.ts",
  "packages/web/src/styles/washi.css": "styles/washi.css",
};

function resolveDataFile(rel) {
  const monorepoFull = path.join(rootDir, rel);
  if (fs.existsSync(monorepoFull)) return monorepoFull;
  const mapped = ASSET_FALLBACK_MAP[rel];
  if (mapped) {
    const bundledFull = path.join(bundledAssetsDir, mapped);
    if (fs.existsSync(bundledFull)) return bundledFull;
  }
  return null;
}

function readJson(rel) {
  const full = resolveDataFile(rel);
  return full ? JSON.parse(fs.readFileSync(full, "utf8")) : null;
}

function readText(rel) {
  const full = resolveDataFile(rel);
  return full ? fs.readFileSync(full, "utf8") : "";
}

/* ---------- Pure Zero-Dep WCAG 2.1 Contrast & Brand Palette Math ---------- */
function parseHex(hex) {
  const clean = String(hex ?? "").trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return {
      r: parseInt(clean[0] + clean[0], 16),
      g: parseInt(clean[1] + clean[1], 16),
      b: parseInt(clean[2] + clean[2], 16),
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }
  return null;
}

function rgbToHex({ r, g, b }) {
  const c = (n) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [c(r), c(g), c(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function rgbToHsl({ r, g, b }) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return { h: h * 60, s, l };
}

function hslToRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = (((h % 360) + 360) % 360) / 60;
  const x = c * (1 - Math.abs((hp % 2) - 1));
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (hp < 1) [r1, g1, b1] = [c, x, 0];
  else if (hp < 2) [r1, g1, b1] = [x, c, 0];
  else if (hp < 3) [r1, g1, b1] = [0, c, x];
  else if (hp < 4) [r1, g1, b1] = [0, x, c];
  else if (hp < 5) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  const m = l - c / 2;
  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
}

function relLuminance(hex) {
  const rgb = parseHex(hex);
  if (!rgb) return 0;
  const lin = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(rgb.r) + 0.7152 * lin(rgb.g) + 0.0722 * lin(rgb.b);
}

function contrastRatio(fgHex, bgHex) {
  const l1 = relLuminance(fgHex);
  const l2 = relLuminance(bgHex);
  return Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100;
}

function solveContrastHex(hex, bgHex, minRatio = 4.5, preferDir) {
  const rgb = parseHex(hex);
  if (!rgb) return null;
  if (contrastRatio(hex, bgHex) >= minRatio) return rgbToHex(rgb);
  const { h, s, l } = rgbToHsl(rgb);
  const dir = preferDir ?? (relLuminance(bgHex) > 0.5 ? "darker" : "lighter");
  const step = dir === "darker" ? -0.01 : 0.01;
  let curL = l;
  for (let i = 0; i < 100; i++) {
    curL = Math.max(0.03, Math.min(0.97, curL + step));
    const cand = rgbToHex(hslToRgb(h, s, curL));
    if (contrastRatio(cand, bgHex) >= minRatio) return cand;
  }
  return dir === "darker" ? "#111214" : "#F4F5F7";
}

function buildBrandPalette(brandHex, paletteName = "brand") {
  const safeName = String(paletteName).replace(/[^a-zA-Z0-9_-]/g, "") || "brand";
  const rgb = parseHex(brandHex);
  if (!rgb) return null;
  const { h, s, l } = rgbToHsl(rgb);

  const lightAccent = solveContrastHex(rgbToHex(rgb), "#FFFFFF", 4.6, "darker");
  const lightRgb = parseHex(lightAccent);
  const lightHsl = rgbToHsl(lightRgb);
  const lightHover = rgbToHex(hslToRgb(lightHsl.h, lightHsl.s, Math.max(0.12, lightHsl.l - 0.06)));
  const lightSoftFg = solveContrastHex(lightHover, "#FFFFFF", 5.2, "darker");

  const darkSeed = rgbToHex(hslToRgb(h, Math.min(0.95, s + 0.04), Math.min(0.56, Math.max(0.42, l))));
  const darkAccent = solveContrastHex(darkSeed, "#FFFFFF", 4.6, "darker");
  const darkRgb = parseHex(darkAccent);
  const darkHsl = rgbToHsl(darkRgb);
  const darkHover = solveContrastHex(
    rgbToHex(hslToRgb(darkHsl.h, darkHsl.s, Math.max(0.14, darkHsl.l - 0.05))),
    "#FFFFFF",
    4.6,
    "darker"
  );
  const darkSoftFg = solveContrastHex(
    rgbToHex(hslToRgb(h, Math.min(0.95, s), 0.74)),
    "#131418",
    7.0,
    "lighter"
  );

  const lightSoft = `rgba(${lightRgb.r}, ${lightRgb.g}, ${lightRgb.b}, 0.085)`;
  const darkSoft = `rgba(${darkRgb.r}, ${darkRgb.g}, ${darkRgb.b}, 0.16)`;

  const css = `[data-palette="${safeName}"] {\n  --w-accent: ${lightAccent};\n  --w-accent-hover: ${lightHover};\n  --w-accent-fg: #FFFFFF;\n  --w-accent-soft: ${lightSoft};\n  --w-accent-soft-fg: ${lightSoftFg};\n  --w-focus: ${lightAccent};\n}\n\n[data-theme="dark"][data-palette="${safeName}"],\n.dark[data-palette="${safeName}"],\n[data-theme="dark"] [data-palette="${safeName}"],\n.dark [data-palette="${safeName}"] {\n  --w-accent: ${darkAccent};\n  --w-accent-hover: ${darkHover};\n  --w-accent-fg: #FFFFFF;\n  --w-accent-soft: ${darkSoft};\n  --w-accent-soft-fg: ${darkSoftFg};\n  --w-focus: ${darkAccent};\n}`;

  return {
    name: safeName,
    inputHex: rgbToHex(rgb),
    light: {
      accent: lightAccent,
      accentHover: lightHover,
      accentSoft: lightSoft,
      accentSoftFg: lightSoftFg,
      buttonContrast: contrastRatio("#FFFFFF", lightAccent),
      linkContrast: contrastRatio(lightSoftFg, "#FFFFFF"),
    },
    dark: {
      accent: darkAccent,
      accentHover: darkHover,
      accentSoft: darkSoft,
      accentSoftFg: darkSoftFg,
      buttonContrast: contrastRatio("#FFFFFF", darkAccent),
      linkContrast: contrastRatio(darkSoftFg, "#131418"),
    },
    css,
  };
}

/* ---------- MCP Resources ---------- */
const RESOURCES = [
  {
    uri: "washi://design-spec",
    name: "Washi DESIGN.md (v3.0)",
    description:
      "Authoritative Washi v3.0 design specification: Neutral-Modern default, opt-in washi & gov-blue palettes, WCAG AA rules, and specialized engine boundaries.",
    mimeType: "text/markdown",
    file: "DESIGN.md",
  },
  {
    uri: "washi://skill",
    name: "Washi Agent SKILL.md (v3.0)",
    description:
      "Executable AI coding agent skill with MCP-first workflow, anti-slop guardrails, and Route B cross-platform isolation rules.",
    mimeType: "text/markdown",
    file: "skills/washi-ui/SKILL.md",
  },
  {
    uri: "washi://llms",
    name: "Washi llms.txt (v3.0)",
    description: "Compact LLM index of all Washi modules, subpaths, 180+ exports, and tooling commands.",
    mimeType: "text/plain",
    file: "llms.txt",
  },
  {
    uri: "washi://api-index",
    name: "Washi AST Public API Index (JSON)",
    description:
      "TypeScript Compiler AST-extracted schema of every exported component, hook, utility, props type, default, and subpath across all Washi packages.",
    mimeType: "application/json",
    file: "packages/registry/api-index.json",
  },
  {
    uri: "washi://tokens/css",
    name: "Washi CSS Tokens (theme.css)",
    description: "Compiled CSS custom properties for default neutral-modern, dark, washi, and gov-blue palettes.",
    mimeType: "text/css",
    file: "packages/tokens/dist/theme.css",
  },
  {
    uri: "washi://tokens/dtcg",
    name: "Washi W3C DTCG Design Tokens (tokens.dtcg.json)",
    description: "W3C Design Tokens Community Group interoperable JSON for Figma Tokens Studio, Style Dictionary v4, and Terrazzo.",
    mimeType: "application/json",
    file: "packages/tokens/dist/tokens.dtcg.json",
  },
  {
    uri: "washi://tokens/element-plus",
    name: "Washi Element Plus CSS Bridge (Vue 3)",
    description: "Zero-JS, zero-Tailwind Washi design bridge for Vue 3 + Element Plus applications.",
    mimeType: "text/css",
    file: "packages/tokens/dist/element-plus.css",
  },
];

/* ---------- MCP Prompts ---------- */
const PROMPTS = [
  {
    name: "build-washi-screen",
    description: "Design and implement a production UI screen using Washi components without guessing APIs.",
    arguments: [
      { name: "feature", description: "Feature or screen description (e.g. 'API Keys management page')", required: true },
      { name: "platform", description: "Target platform: web | pc | app | mini-app | vue-element-plus", required: false },
    ],
  },
  {
    name: "audit-washi-ui",
    description: "Audit existing frontend code for Washi token hygiene, anti-slop discipline, WCAG a11y, and Route B isolation.",
    arguments: [
      { name: "platform", description: "Target platform: web | pc | app | mini-app | vue", required: false },
    ],
  },
  {
    name: "create-brand-palette",
    description: "Generate a WCAG 2.1 AA verified Light & Dark [data-palette] override from a brand hex color.",
    arguments: [
      { name: "brandHex", description: "Brand accent hex color (e.g. '#0EA5E9')", required: true },
      { name: "paletteName", description: "Custom data-palette attribute name (e.g. 'acme')", required: false },
    ],
  },
  {
    name: "migrate-vue-element-plus",
    description: "Apply Washi tokens and Element Plus bridge CSS to an existing Vue 3 project without rewriting business logic.",
    arguments: [
      { name: "palette", description: "Preferred palette: default | gov-blue | washi", required: false },
    ],
  },
];

/* ---------- MCP Tools (10 Powerhouse Tools) ---------- */
const TOOLS = [
  {
    name: "washi_list_modules",
    description:
      "List all 6 Washi multi-platform modules (tokens, core, web, pc, app, mini-app), default & opt-in palettes, live AST symbol counts by category, and installable items.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "washi_search_components",
    description:
      "Search across ALL 180+ AST-indexed Washi components, hooks, utilities, prop names, modules, and templates by keyword, category, platform, or template group.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Keyword to search in component names, prop names, descriptions, or templates" },
        platform: {
          type: "string",
          enum: ["all", "web", "pc", "app", "mini-app", "core"],
          description: "Optional platform filter",
        },
        category: {
          type: "string",
          enum: [
            "all",
            "primitives",
            "forms",
            "data",
            "overlay",
            "navigation",
            "feedback",
            "charts",
            "ai",
            "desktop",
            "mobile",
            "mini-app",
            "core-logic",
            "heroui-bridge",
          ],
          description: "Optional component category filter",
        },
        group: {
          type: "string",
          enum: ["all", "auth", "portal", "middle", "admin", "commerce", "saas", "crm", "marketing", "agent-pc", "app", "mini"],
          description: "Optional template domain group filter",
        },
      },
    },
  },
  {
    name: "washi_get_component_api",
    description:
      "Return the exact TypeScript AST-extracted Props schema (name, type, required, defaultValue, description), subpath import, optional peer dependencies, and minimal JSX usage snippet for any Washi component, hook, or utility. Prefer this over dumping raw source files.",
    inputSchema: {
      type: "object",
      properties: {
        name: {
          type: "string",
          description: "Exported component/hook/utility name (e.g. 'DataTable', 'SplitButton', 'CommandDialog', 'MobileButton', 'useGlobalShortcut')",
        },
        platform: {
          type: "string",
          enum: ["web", "pc", "app", "mini-app", "core"],
          description: "Optional platform disambiguator when a component exists on multiple platforms (e.g. 'ActionSheet' or 'BottomTabBar')",
        },
      },
      required: ["name"],
    },
  },
  {
    name: "washi_get_source",
    description:
      "Read live source code of any Washi component/hook/utility, module, registry item, template id, or safe relative file under packages/ or apps/docs/src/views/templates/.",
    inputSchema: {
      type: "object",
      properties: {
        idOrPath: {
          type: "string",
          description: "Export name (e.g. 'DataTable', 'SplitButton'), module/item/template id, or safe relative path",
        },
        platform: {
          type: "string",
          enum: ["web", "pc", "app", "mini-app", "core"],
          description: "Optional platform filter when resolving ambiguous symbol names",
        },
      },
      required: ["idOrPath"],
    },
  },
  {
    name: "washi_get_tokens",
    description:
      "Fetch live Washi design tokens in json, dtcg (W3C Design Tokens JSON), css, element-plus (Vue 3 / Element Plus CSS bridge), wxss (Mini App), rn (React Native), or styles (washi.css).",
    inputSchema: {
      type: "object",
      properties: {
        format: {
          type: "string",
          enum: ["json", "dtcg", "css", "element-plus", "wxss", "rn", "styles"],
          description: "Target token or stylesheet output format",
        },
      },
    },
  },
  {
    name: "washi_check_contrast",
    description:
      "Evaluate WCAG 2.1 contrast ratio for any foreground/background hex pair (with nearest compliant suggestion if failing), OR generate a complete WCAG AA verified Light & Dark [data-palette] CSS override from a single brandHex.",
    inputSchema: {
      type: "object",
      properties: {
        foreground: { type: "string", description: "Foreground hex color (e.g. '#5A5E6B')" },
        background: { type: "string", description: "Background hex color (e.g. '#FFFFFF')" },
        brandHex: { type: "string", description: "Optional brand accent hex to generate a complete AA Light+Dark [data-palette] CSS override" },
        paletteName: { type: "string", description: "Optional custom palette attribute name (default 'brand')" },
      },
    },
  },
  {
    name: "washi_plan_ui",
    description:
      "Plan a UI feature or screen: maps requirements and target platform to exact Washi components, optimal subpath imports, optional peers, specialized engine boundaries (X6/CodeMirror/ECharts), and install commands.",
    inputSchema: {
      type: "object",
      properties: {
        prompt: { type: "string", description: "Description of the screen, workflow, or UI problem" },
        platform: {
          type: "string",
          enum: ["web", "pc", "app", "mini-app", "vue-element-plus"],
          description: "Target platform (default: web)",
        },
      },
      required: ["prompt"],
    },
  },
  {
    name: "washi_get_guidelines",
    description:
      "Return the authoritative Washi v3.0 DESIGN.md and skills/washi-ui/SKILL.md rules for AI coding agents.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "washi_audit_code",
    description:
      "Run deep Washi static audit on TS/TSX/Vue code: token hygiene, anti-slop rules, WCAG a11y checks, Route B isolation, RN StyleSheet / Mini App Flex hygiene, and anti-hallucination verification of @washi/* imports against the live AST API index.",
    inputSchema: {
      type: "object",
      properties: {
        code: { type: "string", description: "Source code snippet to audit" },
        platform: {
          type: "string",
          enum: ["web", "pc", "app", "mini-app", "core", "vue"],
          description: "Target platform (default: web)",
        },
      },
      required: ["code"],
    },
  },
  {
    name: "washi_inspect_project",
    description:
      "Inspect a local project directory (package.json & lockfiles) to detect framework (React/Next/Vite/Vue/Tauri/RN/Taro), Tailwind v4, Element Plus, and existing @washi/* setup, returning exact integration steps.",
    inputSchema: {
      type: "object",
      properties: {
        projectDir: { type: "string", description: "Absolute or relative directory path to inspect (defaults to Washi workspace root)" },
      },
    },
  },
];

/* ---------- Deep Multi-Platform Code Auditor ---------- */
const AUDIT_RULES = [
  {
    id: "no-raw-tailwind-palette",
    severity: "error",
    message: "禁止直接使用 Tailwind 默认色板类（请改用语义类如 bg-canvas / bg-surface / bg-accent / text-fg）",
    regex: /\b(?:bg|text|border|ring|fill|stroke)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/g,
  },
  {
    id: "no-hex-in-tsx",
    severity: "error",
    message: "禁止在组件代码中硬编码十六进制色值（请使用 --w-* 语义令牌或 @washi/tokens）",
    regex: /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g,
  },
  {
    id: "no-arbitrary-spacing",
    severity: "error",
    message: "禁止任意像素内外边距（如 p-[7px]），请使用 4px 间距阶梯",
    regex: /\b[pm][xytrbl]?-\[\d+px\]/g,
  },
  {
    id: "a11y-clickable-div",
    severity: "warning",
    message: "WCAG 2.1.1: 避免在 <div>/<span> 上直接绑定 onClick，请改用 <button> 或补充 role 与键盘事件",
    regex: /<(?:div|span)\b(?![^>]*\b(?:role=|onKeyDown=))[^>]*\bonClick=/g,
  },
  {
    id: "a11y-img-missing-alt",
    severity: "error",
    message: "WCAG 1.1.1: <img> 必须提供 alt 属性（装饰图使用 alt=\"\"）",
    regex: /<img\b(?![^>]*\balt=)[^>]*>/g,
  },
  {
    id: "a11y-outline-none-without-focus-ring",
    severity: "warning",
    message: "WCAG 2.4.7: 使用 outline-none 时必须搭配 .w-focus-ring 或显式 focus-visible 焦点样式",
    regex: /\boutline-none\b(?![^"']*(?:focus-visible:|w-focus-ring|focus:ring|focus:shadow))/g,
  },
  {
    id: "unslop-no-transition-all",
    severity: "warning",
    message: "unslop: 避免使用 transition-all，请显式指定过渡属性（如 transition-colors / transition-[width]）",
    regex: /\btransition-all\b/g,
  },
  {
    id: "unslop-no-uppercase-eyebrow",
    severity: "warning",
    message: "unslop: 避免大写宽字距眉标（uppercase + tracking-wider），让标题本身承担层级",
    regex: /uppercase[^\n"]*(?:tracking-wider|tracking-widest)|(?:tracking-wider|tracking-widest)[^\n"]*uppercase/g,
  },
  {
    id: "unslop-no-greeting-exclamation",
    severity: "warning",
    message: "unslop: 业务工作台避免问候式标题或感叹号（如 欢迎回来 / 下午好！）",
    regex: /(?:欢迎回来|下午好|上午好|Welcome back)[^\n<"]*/g,
  },
  {
    id: "unslop-no-hover-scale",
    severity: "warning",
    message: "unslop: 避免卡片/按钮 hover:scale 上跳动画，改用颜色或轻阴影阶跃",
    regex: /\b(?:group-)?hover:scale-/g,
  },
];

function getValidSymbolsByPackage(apiIndex) {
  const map = new Map();
  for (const sym of apiIndex?.symbols ?? []) {
    if (!map.has(sym.package)) map.set(sym.package, new Set());
    map.get(sym.package).add(sym.name);
    if (sym.subpath && sym.subpath !== sym.package) {
      if (!map.has(sym.subpath)) map.set(sym.subpath, new Set());
      map.get(sym.subpath).add(sym.name);
    }
  }
  // @washi/pc re-exports @washi/web/core & @washi/core (never pulls charts/ai optional peers)
  const pcSet = map.get("@washi/pc") ?? new Set();
  for (const s of map.get("@washi/web/core") ?? []) pcSet.add(s);
  for (const s of map.get("@washi/core") ?? []) pcSet.add(s);
  map.set("@washi/pc", pcSet);
  // @washi/app and @washi/mini-app re-export @washi/core
  for (const p of ["@washi/app", "@washi/mini-app"]) {
    const set = map.get(p) ?? new Set();
    for (const s of map.get("@washi/core") ?? []) set.add(s);
    map.set(p, set);
  }
  return map;
}

function auditSnippet(code, platform = "web", apiIndex = null) {
  const findings = [];
  const raw = String(code ?? "");
  const lines = raw.split(/\r?\n/);
  const isNative = platform === "core" || platform === "app" || platform === "mini-app";
  const validByPkg = getValidSymbolsByPackage(apiIndex);

  lines.forEach((line, idx) => {
    if (line.includes("washi-ignore")) return;
    for (const rule of AUDIT_RULES) {
      if (platform === "vue" && rule.id === "a11y-clickable-div") continue;
      const m = line.match(rule.regex);
      if (m) {
        findings.push({
          line: idx + 1,
          rule: rule.id,
          severity: rule.severity,
          match: m[0],
          message: rule.message,
        });
      }
    }

    // Route B isolation
    if (isNative) {
      const domImport = line.match(
        /from\s+["'](?:@washi\/web(?:\/[^"']*)?|@heroui\/react|react-dom|@gravity-ui\/icons)["']/
      );
      if (domImport) {
        findings.push({
          line: idx + 1,
          rule: "route-b-native-isolation",
          severity: "error",
          match: domImport[0],
          message: `Route B 铁律：${platform} 禁止依赖 Web DOM 包或图标库`,
        });
      }
    }

    // React Native StyleSheet checks
    if (platform === "app") {
      const numFw = line.match(/\bfontWeight\s*:\s*\d{3}\b/);
      if (numFw) {
        findings.push({
          line: idx + 1,
          rule: "rn-string-font-weight",
          severity: "error",
          match: numFw[0],
          message: 'React Native 要求 fontWeight 为字符串（如 fontWeight: "500"），数字字重会在真机报红屏',
        });
      }
      const boxShadow = line.match(/\bboxShadow\s*:/);
      if (boxShadow) {
        findings.push({
          line: idx + 1,
          rule: "rn-no-box-shadow",
          severity: "error",
          match: boxShadow[0],
          message: "React Native ViewStyle 不支持 CSS boxShadow，请使用 @washi/tokens 的 shadowRN",
        });
      }
    }

    // WeChat Mini App flex check
    if (platform === "mini-app") {
      if (/flexDirection\s*:\s*["']row["']/.test(line) && !/display\s*:\s*["'](?:inline-)?flex["']/.test(line)) {
        const ctxBlock = lines.slice(Math.max(0, idx - 3), Math.min(lines.length, idx + 4)).join(" ");
        if (!/display\s*:\s*["'](?:inline-)?flex["']/.test(ctxBlock)) {
          findings.push({
            line: idx + 1,
            rule: "mini-app-explicit-flex",
            severity: "warning",
            match: 'flexDirection: "row"',
            message: '微信小程序 <view> 默认 display: block，使用 flexDirection: "row" 时务必显式声明 display: "flex"',
          });
        }
      }
    }

  });

  // Multi-line anti-hallucination @washi/* import verifier (handles Prettier multiline imports + unknown subpaths)
  if (apiIndex) {
    const knownSubpaths = new Set([
      ...validByPkg.keys(),
      "@washi/tokens/theme.css",
      "@washi/tokens/element-plus.css",
      "@washi/tokens/tokens.json",
      "@washi/tokens/dtcg",
      "@washi/tokens/wxss",
      "@washi/tokens/rn",
      "@washi/web/styles.css",
      "@washi/web/ai.css",
      "@washi/pc/styles.css",
      "@washi/app/primitives",
      "@washi/mini-app/primitives",
      "@washi/mini-app/css",
      "@washi/mini-app/wxss",
    ]);
    const multiImpRe = /import\s+(?!type\b)\{([^}]*)\}\s+from\s+["'](@washi\/[^"']+)["']/g;
    let impMatch;
    while ((impMatch = multiImpRe.exec(raw)) !== null) {
      const lineNum = raw.slice(0, impMatch.index).split(/\r?\n/).length;
      const pkg = impMatch[2];
      const validSet = validByPkg.get(pkg);
      if (!validSet) {
        if (!knownSubpaths.has(pkg)) {
          findings.push({
            line: lineNum,
            rule: "washi-invalid-import",
            severity: "error",
            match: pkg,
            message: `未知的 Washi 子路径 "${pkg}"，请调用 washi_list_modules 核对合法子路径`,
          });
        }
        continue;
      }
      const specifiers = impMatch[1]
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .filter((s) => !s.startsWith("type "));
      for (const spec of specifiers) {
        const importedName = spec.split(/\s+as\s+/)[0].trim();
        if (!importedName || validSet.has(importedName)) continue;
        const alt = (apiIndex.symbols ?? []).find((sym) => sym.name === importedName);
        findings.push({
          line: lineNum,
          rule: "washi-invalid-import",
          severity: "error",
          match: `${importedName} from "${pkg}"`,
          message: alt
            ? `"${importedName}" 不在 "${pkg}" 中导出，实际位于 "${alt.subpath}"`
            : `"${importedName}" 不是 Washi 公共导出符号，请先调用 washi_search_components 核对真实组件名`,
        });
      }
    }

    // AST-backed JSX Prop Hallucination Detector (catches wrong prop names against api-index.json)
    const COMMON_REACT_PROPS = new Set([
      "key", "ref", "id", "className", "style", "children", "role", "tabIndex", "title", "dir", "lang", "hidden", "slot",
    ]);
    const PROP_FIX_HINTS = {
      "Button.disabled": 'Button 基于 HeroUI v3，禁用请使用 isDisabled 而非 disabled',
      "Button.onClick": 'Button 推荐使用 onPress（支持键盘/触控统一触发）',
      "CodeBlock.title": 'CodeBlock 请使用 filename 而非 title',
      "DiffViewer.title": 'DiffViewer 请使用 filename 而非 title',
      "Tracker.slots": 'Tracker 数据属性为 data 而非 slots',
      "DataTable.dense": 'DataTable 请使用 density="compact" 而非 dense',
      "DataTable.sortable": 'DataTable 排序请在列定义中提供 sortValue',
      "Chip.dot": '语义圆点状态请使用 <StatusDot tone="..." label="..." /> 而非 Chip.dot',
      "QRCodeCard.size": 'QRCodeCard 尺寸属性为 sizePx 而非 size',
    };
    const STRICT_PROP_COMPONENTS = new Set([
      "Button", "Chip", "StatusDot", "TrendChip", "MetricStrip", "KpiCard", "DataTable", "TreeView",
      "CodeBlock", "DiffViewer", "Tracker", "CategoryBar", "Stepper", "Timeline", "Descriptions",
      "Pagination", "ListFilterBar", "FacetedFilter", "SplitButton", "Dialog", "Drawer",
      "AlertDialog", "CommandDialog", "KanbanBoard", "QRCodeCard", "AreaChartCard",
      "BarChartCard", "LineChartCard", "ComboChartCard", "DonutChartCard", "BarList",
    ]);
    const symbolPropMap = new Map();
    for (const sym of apiIndex.symbols ?? []) {
      if (STRICT_PROP_COMPONENTS.has(sym.name) && Array.isArray(sym.props) && sym.props.length > 0) {
        symbolPropMap.set(sym.name, new Set(sym.props.map((p) => p.name)));
      }
    }
    const jsxTagRe = /<([A-Z][A-Za-z0-9]*)(\s+[^<>]*?)?\/?>/g;
    let tagMatch;
    while ((tagMatch = jsxTagRe.exec(raw)) !== null) {
      const compName = tagMatch[1];
      const attrBlob = tagMatch[2] ?? "";
      if (!attrBlob || !symbolPropMap.has(compName)) continue;
      const allowedProps = symbolPropMap.get(compName);
      const tagLine = raw.slice(0, tagMatch.index).split(/\r?\n/).length;
      // Strip brace expressions so inner object keys aren't confused with JSX props
      const cleanedAttrs = attrBlob.replace(/=\{[^}]*\}/g, "={}").replace(/="[^"]*"/g, '=""').replace(/='[^']*'/g, "=''");
      const attrRe = /\b([a-zA-Z][a-zA-Z0-9_-]*)(?:\s*=|\s|\/|$)/g;
      let am;
      while ((am = attrRe.exec(cleanedAttrs)) !== null) {
        const propName = am[1];
        if (COMMON_REACT_PROPS.has(propName) || propName.startsWith("aria-") || propName.startsWith("data-")) {
          continue;
        }
        const hintKey = `${compName}.${propName}`;
        if (PROP_FIX_HINTS[hintKey]) {
          findings.push({
            line: tagLine,
            rule: "washi-unknown-prop",
            severity: propName === "onClick" ? "warning" : "error",
            match: `<${compName} ${propName} />`,
            message: PROP_FIX_HINTS[hintKey],
          });
          continue;
        }
        if (compName !== "Button" && !allowedProps.has(propName)) {
          findings.push({
            line: tagLine,
            rule: "washi-unknown-prop",
            severity: "warning",
            match: `<${compName} ${propName} />`,
            message: `${compName} 未声明属性 "${propName}"，请调用 washi_get_component_api({ name: "${compName}" }) 核对真实 Props`,
          });
        }
      }
    }
  }

  // Big-Tech Subtraction & Aesthetic Restraint Audits (Law 0: Cut copy, No box-in-box, 90% monochrome)
  const primaryBtnMatches = raw.match(/variant=["']primary["']/g) ?? [];
  if (primaryBtnMatches.length >= 3) {
    findings.push({
      line: 1,
      rule: "bigtech-too-many-primary-ctas",
      severity: "warning",
      match: `${primaryBtnMatches.length}x variant="primary"`,
      message: `单屏出现 ${primaryBtnMatches.length} 个实心主按钮，会稀释视觉焦点；大厂规范要求一屏仅保留 1-2 个主按钮，其余降级为 secondary / ghost`,
    });
  }

  const coloredChipMatches = raw.match(/<Chip\b[^>]*\btone=["'](?:accent|success|warning|danger)["']/g) ?? [];
  if (coloredChipMatches.length >= 6) {
    findings.push({
      line: 1,
      rule: "bigtech-color-chip-spam",
      severity: "warning",
      match: `${coloredChipMatches.length}x colored <Chip>`,
      message: `页面出现 ${coloredChipMatches.length} 处彩色底色 Chip，容易显得碎和小气；请遵循 90% 黑白灰原则，表格状态改用 <StatusDot />，普通标签用 neutral`,
    });
  }

  if (/\bw-soft-panel\b/.test(raw) && /\bw-inner-tile\b/.test(raw)) {
    findings.push({
      line: 1,
      rule: "bigtech-box-in-box",
      severity: "warning",
      match: "w-soft-panel + w-inner-tile",
      message: "检测到框套框嵌套（w-soft-panel 内嵌 w-inner-tile）；大厂页面遵循外宽内紧，改用单层 <MetricStrip /> 或留白/细线分组",
    });
  }

  const bannedCopyRe = /欢迎回来|一站式|智能赋能|打造极致|数据驱动未来|开启您的/;
  const bannedCopyMatch = raw.match(bannedCopyRe);
  if (bannedCopyMatch) {
    const lineNum = raw.slice(0, bannedCopyMatch.index ?? 0).split(/\r?\n/).length;
    findings.push({
      line: lineNum,
      rule: "bigtech-banned-microcopy",
      severity: "warning",
      match: bannedCopyMatch[0],
      message: `检测到典型 AI 废话套话 "${bannedCopyMatch[0]}"；大厂页面敢删 60% 解释短句，只保留实体标题、核心指标与关键操作`,
    });
  }

  // Single Default Palette Discipline: disallow unrequested multi-palette switcher buttons in UI
  const hasPaletteSwitcherUi =
    /(?:和纸暖白[\s\S]{0,160}政务亮蓝|政务亮蓝[\s\S]{0,160}和纸暖白|\bsetPreviewPalette\b|\bsetPalette\s*\()/m.test(raw);
  if (hasPaletteSwitcherUi) {
    findings.push({
      line: 1,
      rule: "no-unrequested-palette-switcher",
      severity: "warning",
      match: "multi-palette switcher UI",
      message: "Washi 默认只保留唯一中性大厂配色（明/暗两态），不要在业务页面或顶栏里添加多色板切换按钮",
    });
  }

  // Native Desktop (@washi/pc) Anti-Web-Wrapper Discipline
  if (platform === "pc") {
    const webCardWrap = raw.match(/\b(?:w-soft-panel|w-paper|rounded-\[1[4-9]px\]|rounded-2xl)\b/);
    if (webCardWrap) {
      const lineNum = raw.slice(0, webCardWrap.index ?? 0).split(/\r?\n/).length;
      findings.push({
        line: lineNum,
        rule: "pc-no-web-card-wrapper",
        severity: "warning",
        match: webCardWrap[0],
        message: `桌面端禁止套用 Web 悬浮圆角卡片（${webCardWrap[0]}），以免产生“PC 套壳感”；请改用无缝贴边 1px 细线 SplitPane + 38px 统一 WindowTitlebar + 22px StatusBar`,
      });
    }
  }

  const errorCount = findings.filter((f) => f.severity === "error").length;
  const warningCount = findings.filter((f) => f.severity === "warning").length;
  return {
    passed: errorCount === 0,
    platform,
    errorCount,
    warningCount,
    findings,
  };
}

/* ---------- Intelligent Multi-Platform UI Planner ---------- */
const INTENT_RULES = [
  { match: /table|grid|list|crud|台账|列表|表格|筛选|分页|状态/i, web: ["ListFilterBar", "FacetedFilter", "DataTable", "StatusDot", "Pagination"], vue: ["el-table + .w-gov-table", "el-pagination", "ListFilterBar pattern"] },
  { match: /form|login|setting|表单|登录|密码|设置|配置|校验/i, web: ["useWashiForm", "FormField", "Input", "Select", "MultiSelect", "PasswordInput", "DatePicker", "Switch", "Button"], vue: ["el-form", "el-input", "el-select", "element-plus.css"] },
  { match: /command|shortcut|search|搜索|快捷键|命令/i, web: ["CommandDialog", "CommandMenu", "SearchField"], pc: ["WindowTitlebar", "useGlobalShortcut", "CommandDialog"] },
  { match: /ai|agent|chat|llm|rag|知识库|对话|智能体|工作台|流式/i, web: ["useWashiChat", "AutoScrollContainer", "AssistantMessage", "UserMessage", "StreamingMarkdown", "ReasoningPanel", "ToolCallCard", "ApprovalCard", "SourcesBar", "ComposerPanel", "GenerativeUIRenderer", "TokenQuotaMeter"] },
  { match: /chart|kpi|dashboard|analytics|看板|统计|报表|图表|指标|总览/i, web: ["MetricStrip", "KpiCard", "AreaChartCard", "BarChartCard", "LineChartCard", "ComboChartCard", "DonutChartCard", "BarList", "Tracker", "CategoryBar"] },
  { match: /tree|rbac|role|permission|目录|权限|分类树/i, web: ["TreeView", "InlineEdit", "SplitButton"] },
  { match: /kanban|board|task|看板|任务|拖拽/i, web: ["KanbanBoard", "Drawer", "InlineEdit"] },
  { match: /code|sql|diff|log|代码|差异|快照/i, web: ["CodeBlock", "DiffViewer", "CopyButton"] },
  { match: /modal|dialog|drawer|confirm|delete|弹窗|抽屉|删除|确认/i, web: ["Dialog", "Drawer", "AlertDialog", "SplitButton"] },
  { match: /error|loading|skeleton|容错|骨架|降级/i, web: ["WashiErrorBoundary", "SkeletonCard", "SkeletonTable", "EmptyState"] },
  { match: /desktop|tauri|electron|ide|桌面|分栏/i, pc: ["WindowTitlebar", "ActivityRail", "WorkbenchTabs", "SplitPane", "StatusBar", "ContextMenu", "useGlobalShortcut"] },
  { match: /mobile|ios|android|expo|rn|移动/i, app: ["WashiAppProvider", "MobileShell", "MobileCard", "MobileButton", "MobileInput", "MobileListGroup", "SwipeCell", "BottomTabBar", "ActionSheet"] },
  { match: /mini|wechat|taro|uni-app|小程序|核销|商城/i, mini: ["WashiMiniProvider", "CapsuleNavbar", "NoticeBar", "GridMenu", "MiniCellGroup", "MiniButton", "MiniPopup", "PickupCodeCard", "SkuActionBar", "MiniTabBar"] },
];

const ENGINE_BOUNDARIES = [
  { match: /dag|canvas|lineage|flow|画布|拓扑|血缘|流程图/i, engine: "AntV X6 / Dagre / React Flow", rule: "保留专业图形画布内核，仅用 --w-surface / --w-border-strong / --w-accent 统一外壳与抽屉样式" },
  { match: /sql.*ide|code.*editor|monaco|codemirror|在线编辑/i, engine: "CodeMirror 6 / Monaco Editor", rule: "Washi CodeBlock 仅用于只读代码展示；在线可编辑 IDE 请保留专业编辑器并绑定 --w-font-mono 与 --w-shadow-field" },
  { match: /map|geo|地图|大屏|echarts/i, engine: "ECharts / Mapbox", rule: "重型地图与多维 BI 保留 ECharts，色序依次绑定 --w-chart-1 -> --w-accent -> --w-success/warning/danger" },
];

function planUi(prompt, platform = "web", apiIndex) {
  const text = String(prompt ?? "");
  const recommendedNames = new Set();
  const engineNotes = [];

  for (const rule of ENGINE_BOUNDARIES) {
    if (rule.match.test(text)) {
      engineNotes.push({ engine: rule.engine, guidance: rule.rule });
    }
  }

  if (platform === "vue-element-plus") {
    const vueParts = new Set(["@washi/tokens/theme.css", "@washi/tokens/element-plus.css"]);
    for (const r of INTENT_RULES) {
      if (r.match.test(text) && r.vue) r.vue.forEach((v) => vueParts.add(v));
    }
    return {
      platform,
      recommendedApproach: "Route A (Vue 3 + Element Plus zero-JS CSS Bridge)",
      imports: [
        'import "element-plus/dist/index.css";',
        'import "@washi/tokens/theme.css";',
        'import "@washi/tokens/element-plus.css";',
      ],
      recommendedPatterns: Array.from(vueParts),
      specializedEngineBoundaries: engineNotes,
      nextStep: "Set data-palette='gov-blue' | 'washi' (or omit for Neutral-Modern default) and data-density='compact' on <html>.",
    };
  }

  for (const r of INTENT_RULES) {
    if (!r.match.test(text)) continue;
    if (platform === "app" && r.app) r.app.forEach((n) => recommendedNames.add(n));
    else if (platform === "mini-app" && r.mini) r.mini.forEach((n) => recommendedNames.add(n));
    else if (platform === "pc") {
      (r.pc ?? r.web ?? []).forEach((n) => recommendedNames.add(n));
    } else if (r.web) {
      r.web.forEach((n) => recommendedNames.add(n));
    }
  }

  if (recommendedNames.size === 0) {
    if (platform === "app") ["WashiAppProvider", "MobileShell", "MobileCard", "MobileButton"].forEach((n) => recommendedNames.add(n));
    else if (platform === "mini-app") ["WashiMiniProvider", "CapsuleNavbar", "MiniCellGroup", "MiniButton"].forEach((n) => recommendedNames.add(n));
    else if (platform === "pc") ["WindowTitlebar", "ActivityRail", "WorkbenchTabs", "SplitPane", "StatusBar"].forEach((n) => recommendedNames.add(n));
    else ["WashiProvider", "AppShell", "Card", "Button", "WashiErrorBoundary"].forEach((n) => recommendedNames.add(n));
  }

  const symbols = apiIndex?.symbols ?? [];
  const matchedSymbols = Array.from(recommendedNames)
    .map((name) =>
      symbols.find((s) => s.name === name && (s.platform === platform || s.platform === "all" || (platform === "pc" && s.platform === "web"))) ??
      symbols.find((s) => s.name === name)
    )
    .filter(Boolean);

  const importGroups = new Map();
  const peerDeps = new Set();
  for (const sym of matchedSymbols) {
    const targetPkg = platform === "pc" && sym.subpath === "@washi/web/core" ? "@washi/pc" : sym.subpath;
    if (!importGroups.has(targetPkg)) importGroups.set(targetPkg, []);
    importGroups.get(targetPkg).push(sym.name);
    for (const p of sym.peerDeps ?? []) peerDeps.add(p);
  }

  const importStatements = Array.from(importGroups.entries()).map(
    ([pkg, names]) => `import { ${names.join(", ")} } from "${pkg}";`
  );

  return {
    platform,
    components: matchedSymbols.map((s) => ({
      name: s.name,
      subpath: s.subpath,
      category: s.category,
      requiredProps: s.props.filter((p) => p.required).map((p) => `${p.name}: ${p.type}`),
    })),
    importStatements,
    optionalPeersNeeded: Array.from(peerDeps),
    specializedEngineBoundaries: engineNotes,
    ...(platform === "pc"
      ? {
          nativeDesktopLayoutGuidance: [
            "Use ONE unified 38px WindowTitlebar (leftSlot/centerSlot/rightSlot) instead of stacking multiple web headers.",
            "Use flush edge-to-edge 1px SplitPane panes (zero floating w-soft-panel / w-paper web cards inside IDE or DB workspaces).",
            "Pair 44px ActivityRail + 32px connected WorkbenchTabs + 22px StatusBar + right-click ContextMenu + Mod+B/Mod+J/Mod+I/Mod+Enter shortcuts.",
            "Keep only the single default Neutral-Modern Light/Dark theme — do not render palette switcher buttons.",
          ],
        }
      : {}),
    installCommand:
      platform === "web"
        ? "pnpm washi:add web --to src/washi"
        : `pnpm washi:add ${platform} --to src/washi`,
    nextStep: "Call washi_get_component_api({ name }) for exact props before writing JSX, then verify with washi_audit_code.",
  };
}

function inspectProjectDir(projectDir) {
  const target = projectDir ? path.resolve(projectDir) : rootDir;
  if (!fs.existsSync(target)) {
    return { error: `Directory does not exist: ${target}` };
  }
  const pkgPath = path.join(target, "package.json");
  const pkg = fs.existsSync(pkgPath) ? JSON.parse(fs.readFileSync(pkgPath, "utf8")) : null;
  const allDeps = {
    ...(pkg?.dependencies ?? {}),
    ...(pkg?.devDependencies ?? {}),
    ...(pkg?.peerDependencies ?? {}),
  };

  let packageManager = "pnpm";
  if (fs.existsSync(path.join(target, "bun.lock")) || fs.existsSync(path.join(target, "bun.lockb"))) packageManager = "bun";
  else if (fs.existsSync(path.join(target, "yarn.lock"))) packageManager = "yarn";
  else if (fs.existsSync(path.join(target, "package-lock.json"))) packageManager = "npm";

  const frameworks = [];
  if (allDeps.next) frameworks.push("next");
  if (allDeps.vite) frameworks.push("vite");
  if (allDeps.react) frameworks.push(`react@${allDeps.react}`);
  if (allDeps.vue) frameworks.push(`vue@${allDeps.vue}`);
  if (allDeps["element-plus"]) frameworks.push(`element-plus@${allDeps["element-plus"]}`);
  if (allDeps["react-native"] || allDeps.expo) frameworks.push("react-native");
  if (allDeps["@tarojs/taro"] || allDeps["@tarojs/components"]) frameworks.push("taro");
  if (allDeps["@tauri-apps/api"] || fs.existsSync(path.join(target, "src-tauri"))) frameworks.push("tauri");
  if (allDeps.electron) frameworks.push("electron");
  if (allDeps.tailwindcss) frameworks.push(`tailwindcss@${allDeps.tailwindcss}`);

  const installedWashi = Object.keys(allDeps).filter((k) => k.startsWith("@washi/"));
  const recommendedPlatform = allDeps["@tarojs/taro"]
    ? "mini-app"
    : allDeps["react-native"] || allDeps.expo
      ? "app"
      : allDeps["@tauri-apps/api"] || allDeps.electron
        ? "pc"
        : allDeps.vue && allDeps["element-plus"]
          ? "vue-element-plus"
          : "web";

  const setupByPlatform = {
    "vue-element-plus": [
      'import "element-plus/dist/index.css";',
      'import "@washi/tokens/theme.css";',
      'import "@washi/tokens/element-plus.css";',
    ],
    app: [
      "Copy via CLI: pnpm washi:add app --to src/washi",
      'Wrap root in <WashiAppProvider primitives={{ View, Text, Pressable, ScrollView, TextInput }} theme="light"> (Route B zero-DOM)',
    ],
    "mini-app": [
      "Copy via CLI: pnpm washi:add mini-app --to src/washi",
      'Import @washi/tokens/wxss & @washi/mini-app/wxss, and wrap root in <WashiMiniProvider primitives={{ View, Text, Button, ScrollView }}> (Route B zero-DOM)',
    ],
    pc: [
      "Copy via CLI: pnpm washi:add pc --to src/washi",
      'Wrap app root in <WashiProvider theme="system" density="compact" locale="zh-CN">...</WashiProvider>',
    ],
    web: [
      "Copy via CLI: pnpm washi:add web --to src/washi",
      'Wrap app root in <WashiProvider theme="system" locale="zh-CN">...</WashiProvider>',
    ],
  };

  return {
    directory: target,
    projectName: pkg?.name ?? path.basename(target),
    packageManager,
    frameworks,
    installedWashi,
    recommendedPlatform,
    recommendedSetup: setupByPlatform[recommendedPlatform] ?? setupByPlatform.web,
  };
}

/* ---------- Tool Call Router ---------- */
function handleToolCall(name, args = {}) {
  const registry = readJson("packages/registry/registry.json") ?? {
    modules: [],
    items: [],
    templateItems: [],
  };
  const apiIndex = readJson("packages/registry/api-index.json") ?? {
    totalSymbols: 0,
    countsByPackage: {},
    countsByCategory: {},
    symbols: [],
  };

  if (name === "washi_list_modules") {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              version: registry.version,
              serverVersion: "1.0.0",
              platforms: registry.platforms,
              totalPublicSymbols: apiIndex.totalSymbols,
              countsByPackage: apiIndex.countsByPackage,
              countsByCategory: apiIndex.countsByCategory,
              palettes: [
                {
                  id: "default",
                  attr: "(default — no data-palette needed)",
                  summary:
                    "Crisp Enterprise (Arco x Baidu Cloud): #F2F3F5 canvas / #FFFFFF surface / #1D2129 fg / #606875 muted / #E5E6EB border / #165DFF accent / #D92D3E danger (Dark: #0B0C0E / #131418 / #2667FF)",
                },
                {
                  id: "washi",
                  attr: 'data-palette="washi"',
                  summary: "Opt-in Warm Handmade Paper #F5F2EB + deep indigo #1F4E9E (Dark AA-verified #3564B8 / #C9362C)",
                },
                {
                  id: "gov-blue",
                  attr: 'data-palette="gov-blue"',
                  summary: "Opt-in Chinese Gov Bright Blue #1468E0 (Dark AA-verified #1A6CE8) for government / SOE portals",
                },
              ],
              modules: registry.modules.map((m) => ({
                id: m.id,
                package: m.package,
                platform: m.platform,
                description: m.description,
                fileCount: m.files.length,
                registryDependencies: m.registryDependencies,
              })),
              itemCount: (registry.items ?? []).length,
              templateCount: (registry.templateItems ?? []).length,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === "washi_search_components") {
    const q = String(args.query ?? "").trim().toLowerCase();
    const plat = args.platform && args.platform !== "all" ? args.platform : null;
    const cat = args.category && args.category !== "all" ? args.category : null;
    const grp = args.group && args.group !== "all" ? args.group : null;

    const matchedSymbols = (apiIndex.symbols ?? []).filter((sym) => {
      if (plat && sym.platform !== plat && !(plat === "core" && sym.package === "@washi/core")) {
        return false;
      }
      if (cat && sym.category !== cat) return false;
      if (!q) return true;
      return (
        sym.name.toLowerCase().includes(q) ||
        sym.category.toLowerCase().includes(q) ||
        (sym.description ?? "").toLowerCase().includes(q) ||
        (sym.props ?? []).some((p) => p.name.toLowerCase().includes(q))
      );
    });

    const matchedModules = (registry.modules ?? []).filter((m) => {
      if (plat && m.platform !== "all" && m.platform !== plat && m.id !== plat) return false;
      if (!q) return true;
      return m.id.toLowerCase().includes(q) || m.description.toLowerCase().includes(q);
    });

    const matchedItems = (registry.items ?? []).filter((it) => {
      if (plat && it.module !== plat) return false;
      if (!q) return true;
      return (
        it.id.toLowerCase().includes(q) ||
        it.exports.some((e) => e.toLowerCase().includes(q))
      );
    });

    const matchedTemplates = (registry.templateItems ?? []).filter((t) => {
      if (grp && t.group !== grp) return false;
      if (plat) {
        const mapped = plat === "mini-app" ? "mini" : plat;
        if (!t.platforms.includes(mapped)) return false;
      }
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
        t.templateId.toLowerCase().includes(q) ||
        t.group.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.productName.toLowerCase().includes(q)
      );
    });

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              symbols: matchedSymbols.slice(0, 35).map((s) => ({
                name: s.name,
                kind: s.kind,
                subpath: s.subpath,
                platform: s.platform,
                category: s.category,
                propCount: s.props.length,
                peerDeps: s.peerDeps,
                ...(s.description ? { description: s.description } : {}),
              })),
              modules: matchedModules.map((m) => ({
                id: m.id,
                package: m.package,
                description: m.description,
              })),
              items: matchedItems.slice(0, 20),
              templates: matchedTemplates.slice(0, 20),
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === "washi_get_component_api") {
    const queryName = String(args.name ?? "").trim();
    const qLower = queryName.toLowerCase();
    const plat = args.platform ?? null;

    let matches = (apiIndex.symbols ?? []).filter(
      (s) => s.name.toLowerCase() === qLower && (!plat || s.platform === plat || (plat === "core" && s.package === "@washi/core"))
    );
    if (matches.length === 0) {
      matches = (apiIndex.symbols ?? []).filter(
        (s) => s.name.toLowerCase().includes(qLower) && (!plat || s.platform === plat)
      );
    }

    if (matches.length === 0) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `No public Washi symbol matched "${queryName}". Call washi_search_components first to list exact symbol names.`,
          },
        ],
      };
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(matches.length === 1 ? matches[0] : matches.slice(0, 5), null, 2),
        },
      ],
    };
  }

  if (name === "washi_get_source") {
    const key = String(args.idOrPath ?? "").trim();
    const keyLower = key.toLowerCase();
    const plat = args.platform ?? null;

    const sym = (apiIndex.symbols ?? []).find(
      (s) => s.name.toLowerCase() === keyLower && (!plat || s.platform === plat)
    );
    const mod = (registry.modules ?? []).find((m) => m.id === key || m.package === key);
    const item = (registry.items ?? []).find(
      (it) => it.id === key || (it.exports ?? []).some((e) => e.toLowerCase() === keyLower)
    );
    const tpl = (registry.templateItems ?? []).find(
      (t) => t.id === key || t.templateId === key || t.templateId.toLowerCase() === keyLower
    );

    let files = sym
      ? [sym.file]
      : mod?.files ?? item?.files ?? (tpl ? [tpl.files[0]] : []);

    if (
      files.length === 0 &&
      (key.startsWith("packages/") || key.startsWith("apps/docs/src/views/templates/"))
    ) {
      const normalized = path.posix.normalize(key);
      if (!normalized.includes("..") && resolveDataFile(normalized)) {
        files = [normalized];
      }
    }

    const existingFiles = files.filter((rel) => Boolean(resolveDataFile(rel)));
    if (existingFiles.length === 0) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `No Washi symbol, module, item, template, or existing source file matched "${key}".`,
          },
        ],
      };
    }

    const chunks = existingFiles.slice(0, 8).map((rel) => {
      const text = readText(rel);
      return `// === ${rel} ===\n${text}`;
    });
    return {
      content: [{ type: "text", text: chunks.join("\n\n") }],
    };
  }

  if (name === "washi_get_tokens") {
    const fmt = args.format ?? "json";
    const fileMap = {
      json: "packages/tokens/dist/tokens.json",
      dtcg: "packages/tokens/dist/tokens.dtcg.json",
      css: "packages/tokens/dist/theme.css",
      "element-plus": "packages/tokens/dist/element-plus.css",
      wxss: "packages/tokens/dist/tokens.wxss",
      rn: "packages/tokens/dist/tokens.rn.ts",
      styles: "packages/web/src/styles/washi.css",
    };
    const rel = fileMap[fmt] ?? fileMap.json;
    const text = readText(rel);
    return {
      content: [{ type: "text", text: text || `Token artifact missing: ${rel}. Run pnpm tokens.` }],
    };
  }

  if (name === "washi_check_contrast") {
    const result = {};
    if (args.foreground && args.background) {
      if (!parseHex(args.foreground) || !parseHex(args.background)) {
        return {
          isError: true,
          content: [{ type: "text", text: "Invalid hex color. Expected #RGB or #RRGGBB." }],
        };
      }
      const ratio = contrastRatio(args.foreground, args.background);
      const aaNormal = ratio >= 4.5;
      const aaLarge = ratio >= 3.0;
      const aaaNormal = ratio >= 7.0;
      result.evaluation = {
        foreground: args.foreground.toUpperCase(),
        background: args.background.toUpperCase(),
        ratio,
        aaNormal,
        aaLarge,
        aaaNormal,
        grade: aaaNormal ? "AAA" : aaNormal ? "AA" : aaLarge ? "AA-Large" : "Fail",
        ...(aaNormal
          ? {}
          : { suggestedForeground: solveContrastHex(args.foreground, args.background, 4.55) }),
      };
    }
    if (args.brandHex) {
      const palette = buildBrandPalette(args.brandHex, args.paletteName ?? "brand");
      if (!palette) {
        return {
          isError: true,
          content: [{ type: "text", text: `Invalid brandHex "${args.brandHex}". Expected #RGB or #RRGGBB.` }],
        };
      }
      result.generatedPalette = palette;
    }
    if (!result.evaluation && !result.generatedPalette) {
      return {
        isError: true,
        content: [{ type: "text", text: "Provide either (foreground + background) or brandHex." }],
      };
    }
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
    };
  }

  if (name === "washi_plan_ui") {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(planUi(args.prompt, args.platform ?? "web", apiIndex), null, 2),
        },
      ],
    };
  }

  if (name === "washi_get_guidelines") {
    return {
      content: [
        {
          type: "text",
          text: `${readText("DESIGN.md")}\n\n---\n\n${readText("skills/washi-ui/SKILL.md")}`,
        },
      ],
    };
  }

  if (name === "washi_audit_code") {
    const report = auditSnippet(args.code, args.platform ?? "web", apiIndex);
    return {
      content: [{ type: "text", text: JSON.stringify(report, null, 2) }],
    };
  }

  if (name === "washi_inspect_project") {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(inspectProjectDir(args.projectDir), null, 2),
        },
      ],
    };
  }

  return {
    isError: true,
    content: [{ type: "text", text: `Unknown tool: ${name}` }],
  };
}

function handlePromptGet(name, args = {}) {
  if (name === "build-washi-screen") {
    const feature = args.feature ?? "workspace screen";
    const platform = args.platform ?? "web";
    return {
      description: `Build "${feature}" on ${platform} with Washi UI v3.0`,
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Build "${feature}" targeting platform "${platform}" using Washi UI v3.0.\nMandatory workflow:\n1. Call washi_plan_ui({ prompt: "${feature}", platform: "${platform}" }).\n2. For each selected component, call washi_get_component_api({ name }) to verify exact prop names & subpath imports.\n3. Implement with semantic tokens only (no raw Tailwind palette colors, no hardcoded hex, no AI slop).\n4. Before responding, call washi_audit_code({ code, platform: "${platform}" }) and resolve all errors/warnings.`,
          },
        },
      ],
    };
  }

  if (name === "audit-washi-ui") {
    const platform = args.platform ?? "web";
    return {
      description: `Audit ${platform} code against Washi v3.0 standards`,
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Audit the active ${platform} UI code by running washi_audit_code({ code, platform: "${platform}" }) and cross-checking all @washi/* imports with washi_get_component_api. Fix every token drift, WCAG a11y issue, Route B isolation breach, and unslop finding.`,
          },
        },
      ],
    };
  }

  if (name === "create-brand-palette") {
    const brandHex = args.brandHex ?? "#0066FF";
    const paletteName = args.paletteName ?? "brand";
    return {
      description: `Generate WCAG AA brand palette "${paletteName}" from ${brandHex}`,
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Call washi_check_contrast({ brandHex: "${brandHex}", paletteName: "${paletteName}" }) and integrate the returned Light & Dark [data-palette="${paletteName}"] CSS block cleanly into the app's stylesheet.`,
          },
        },
      ],
    };
  }

  if (name === "migrate-vue-element-plus") {
    const palette = args.palette ?? "gov-blue";
    return {
      description: `Migrate Vue 3 + Element Plus styling to Washi (${palette})`,
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Apply Washi to the existing Vue 3 + Element Plus app via Route A (do not rewrite business views to React). Call washi_get_tokens({ format: "element-plus" }), import theme.css + element-plus.css after element-plus/dist/index.css, and configure data-palette="${palette}" on <html>.`,
          },
        },
      ],
    };
  }

  return null;
}

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

export function handleJsonRpcMessage(req) {
  if (!req || typeof req !== "object") return null;
  const { id, method, params } = req;

  // JSON-RPC 2.0: Notifications (no `id` property) must NEVER receive a response or error
  if (id === undefined || method === "notifications/initialized") {
    return null;
  }

  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {}, resources: {}, prompts: {} },
        serverInfo: { name: "washi-mcp-server", version: "1.0.0" },
      },
    };
  }

  if (method === "ping") {
    return { jsonrpc: "2.0", id, result: {} };
  }

  if (method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
  }

  if (method === "tools/call") {
    const result = handleToolCall(params?.name, params?.arguments);
    return { jsonrpc: "2.0", id, result };
  }

  if (method === "resources/list") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        resources: RESOURCES.map(({ uri, name, description, mimeType }) => ({
          uri,
          name,
          description,
          mimeType,
        })),
      },
    };
  }

  if (method === "resources/read") {
    const uri = String(params?.uri ?? "");
    const res = RESOURCES.find((r) => r.uri === uri);
    if (!res) {
      return {
        jsonrpc: "2.0",
        id,
        error: { code: -32602, message: `Resource not found: ${uri}` },
      };
    }
    return {
      jsonrpc: "2.0",
      id,
      result: {
        contents: [
          {
            uri: res.uri,
            mimeType: res.mimeType,
            text: readText(res.file),
          },
        ],
      },
    };
  }

  if (method === "prompts/list") {
    return { jsonrpc: "2.0", id, result: { prompts: PROMPTS } };
  }

  if (method === "prompts/get") {
    const prompt = handlePromptGet(params?.name, params?.arguments);
    if (!prompt) {
      return {
        jsonrpc: "2.0",
        id,
        error: { code: -32602, message: `Prompt not found: ${params?.name}` },
      };
    }
    return { jsonrpc: "2.0", id, result: prompt };
  }

  return {
    jsonrpc: "2.0",
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  };
}

// Start stdio loop when executed directly (including symlinked npm/pnpm `washi-mcp` bin invocations)
function isDirectEntry() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
}

if (isDirectEntry()) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const req = JSON.parse(trimmed);
      const res = handleJsonRpcMessage(req);
      if (res) send(res);
    } catch (err) {
      send({
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: `Parse error: ${String(err)}` },
      });
    }
  });
}
