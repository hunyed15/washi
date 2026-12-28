#!/usr/bin/env node
/**
 * @washi/mcp-server — Zero-dependency MCP (Model Context Protocol) stdio server
 * exposing live Washi v2.2 design tokens, dual palettes (optical / washi),
 * 6 multi-platform modules, component & 54 template sources, DESIGN.md / SKILL.md
 * guardrails, MCP resources, and an interactive unslop/token code auditor.
 */
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "../../..");

function readJson(rel) {
  const full = path.join(rootDir, rel);
  return fs.existsSync(full) ? JSON.parse(fs.readFileSync(full, "utf8")) : null;
}

function readText(rel) {
  const full = path.join(rootDir, rel);
  return fs.existsSync(full) ? fs.readFileSync(full, "utf8") : "";
}

const RESOURCES = [
  {
    uri: "washi://design-spec",
    name: "Washi DESIGN.md",
    description: "Authoritative Washi v2.2 design specification, dual palettes (optical / washi), and CJK typography rules.",
    mimeType: "text/markdown",
    file: "DESIGN.md",
  },
  {
    uri: "washi://skill",
    name: "Washi Agent SKILL.md",
    description: "Executable AI Agent guardrails combining Washi tokens, Route B isolation, and unslop rules.",
    mimeType: "text/markdown",
    file: "skills/washi-ui/SKILL.md",
  },
  {
    uri: "washi://llms",
    name: "Washi llms.txt",
    description: "Compact LLM index of all Washi modules, subpaths, exports, and tooling commands.",
    mimeType: "text/plain",
    file: "llms.txt",
  },
  {
    uri: "washi://tokens/css",
    name: "Washi CSS Tokens (theme.css)",
    description: "Compiled CSS custom properties for light, dark, optical, washi, and gov-blue palettes.",
    mimeType: "text/css",
    file: "packages/tokens/dist/theme.css",
  },
  {
    uri: "washi://tokens/element-plus",
    name: "Washi Element Plus CSS Bridge (Vue 3)",
    description: "Zero-JS, zero-Tailwind Washi design bridge for Vue 3 + Element Plus applications.",
    mimeType: "text/css",
    file: "packages/tokens/dist/element-plus.css",
  },
];

const TOOLS = [
  {
    name: "washi_list_modules",
    description:
      "List all 6 Washi multi-platform modules (tokens, core, web, pc, app, mini-app), registry items, palettes (optical / washi), and 54 template summaries.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "washi_search_components",
    description:
      "Search Washi components, modules, or 54 templates by keyword, optional platform filter (web, pc, app, mini-app), and optional template group (gov, admin, saas, marketing, desktop, mobile, style).",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Keyword to search in component/template names, groups, and exports" },
        platform: {
          type: "string",
          enum: ["all", "web", "pc", "app", "mini-app"],
          description: "Optional platform filter",
        },
        group: {
          type: "string",
          enum: ["all", "gov", "admin", "saas", "marketing", "desktop", "mobile", "style"],
          description: "Optional template domain group filter",
        },
      },
    },
  },
  {
    name: "washi_get_source",
    description:
      "Read live source code of any Washi module, registry item, template id (e.g. 'gov-data-hub', 'qdata-studio', 'template-crm-pipeline'), or relative file under packages/ or apps/docs/src/views/templates/.",
    inputSchema: {
      type: "object",
      properties: {
        idOrPath: {
          type: "string",
          description:
            "Module/item/template id (e.g. 'mini-app', 'ContextMenu', 'gov-data-hub', 'qdata-studio') or safe relative source path",
        },
      },
      required: ["idOrPath"],
    },
  },
  {
    name: "washi_get_tokens",
    description:
      "Fetch live Washi design tokens in json, css, element-plus (Vue 3 / Element Plus CSS bridge), wxss (Mini App), rn (React Native), or styles (full washi.css including optical/washi palettes and gov surface utilities).",
    inputSchema: {
      type: "object",
      properties: {
        format: {
          type: "string",
          enum: ["json", "css", "element-plus", "wxss", "rn", "styles"],
          description: "Target token or stylesheet output format",
        },
      },
    },
  },
  {
    name: "washi_get_guidelines",
    description:
      "Return the authoritative Washi v2.2 DESIGN.md and skills/washi-ui/SKILL.md rules (including unslop + CJK guardrails) for AI coding agents.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "washi_audit_code",
    description:
      "Run Washi static guardrail + unslop + Route B isolation audit on a TypeScript/TSX code snippet before committing.",
    inputSchema: {
      type: "object",
      properties: {
        code: { type: "string", description: "TS/TSX source code snippet to audit" },
        platform: {
          type: "string",
          enum: ["web", "pc", "app", "mini-app", "core"],
          description: "Target Washi platform (default: web)",
        },
      },
      required: ["code"],
    },
  },
];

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
    message: "禁止在 TSX/TS 中硬编码十六进制色值（请使用 --w-* 语义令牌或 tokens.ts）",
    regex: /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g,
  },
  {
    id: "no-arbitrary-spacing",
    severity: "error",
    message: "禁止任意像素内外边距（如 p-[7px]），请使用 4px 间距阶梯",
    regex: /\b[pm][xytrbl]?-\[\d+px\]/g,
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

function auditSnippet(code, platform = "web") {
  const findings = [];
  const lines = String(code ?? "").split(/\r?\n/);
  const isNative = platform === "core" || platform === "app" || platform === "mini-app";

  lines.forEach((line, idx) => {
    if (line.includes("washi-ignore")) return;
    for (const rule of AUDIT_RULES) {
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
    if (isNative) {
      const domImport = line.match(/from\s+["'](?:@washi\/web|@heroui\/react|react-dom|@gravity-ui\/icons)["']/);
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
  });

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

function handleToolCall(name, args = {}) {
  const registry = readJson("packages/registry/registry.json") ?? {
    modules: [],
    items: [],
    templateItems: [],
  };

  if (name === "washi_list_modules") {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              version: registry.version,
              platforms: registry.platforms,
              palettes: [
                { id: "optical", attr: 'data-palette="optical"', summary: "Cool-porcelain #F2F5FA + cobalt #2450FF (default)" },
                { id: "washi", attr: 'data-palette="washi"', summary: "Warm handmade paper #F5F2EB + deep indigo #1F4E9E" },
                { id: "gov-blue", attr: 'data-palette="gov-blue"', summary: "Cool-porcelain #F2F5FA + Chinese Gov bright blue #1677FF" },
              ],
              modules: registry.modules.map((m) => ({
                id: m.id,
                package: m.package,
                platform: m.platform,
                description: m.description,
                fileCount: m.files.length,
                registryDependencies: m.registryDependencies,
              })),
              items: registry.items.map((it) => ({
                id: it.id,
                module: it.module,
                exports: it.exports,
              })),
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
    const grp = args.group && args.group !== "all" ? args.group : null;

    const matchedItems = (registry.items ?? []).filter((it) => {
      if (plat && it.module !== plat) return false;
      if (!q) return true;
      return (
        it.id.toLowerCase().includes(q) ||
        it.exports.some((e) => e.toLowerCase().includes(q))
      );
    });

    const matchedModules = (registry.modules ?? []).filter((m) => {
      if (plat && m.platform !== "all" && m.platform !== plat) return false;
      if (!q) return true;
      return (
        m.id.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q)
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
              modules: matchedModules.map((m) => ({ id: m.id, package: m.package, description: m.description })),
              items: matchedItems,
              templates: matchedTemplates.slice(0, 25),
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === "washi_get_source") {
    const key = String(args.idOrPath ?? "").trim();
    const keyLower = key.toLowerCase();
    const mod = (registry.modules ?? []).find((m) => m.id === key || m.package === key);
    const item = (registry.items ?? []).find(
      (it) => it.id === key || (it.exports ?? []).some((e) => e.toLowerCase() === keyLower)
    );
    const tpl = (registry.templateItems ?? []).find(
      (t) =>
        t.id === key ||
        t.templateId === key ||
        t.templateId.toLowerCase() === keyLower
    );

    let files = mod?.files ?? item?.files ?? (tpl ? [tpl.files[0]] : []);

    if (
      files.length === 0 &&
      (key.startsWith("packages/") || key.startsWith("apps/docs/src/views/templates/"))
    ) {
      const normalized = path.posix.normalize(key);
      if (!normalized.includes("..")) files = [normalized];
    }

    if (files.length === 0) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `No Washi module, item, template, or source file matched "${key}".`,
          },
        ],
      };
    }

    const chunks = files.slice(0, 8).map((rel) => {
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
    const report = auditSnippet(args.code, args.platform ?? "web");
    return {
      content: [{ type: "text", text: JSON.stringify(report, null, 2) }],
    };
  }

  return {
    isError: true,
    content: [{ type: "text", text: `Unknown tool: ${name}` }],
  };
}

function send(msg) {
  process.stdout.write(JSON.stringify(msg) + "\n");
}

export function handleJsonRpcMessage(req) {
  if (!req || typeof req !== "object") return null;
  const { id, method, params } = req;

  if (method === "notifications/initialized") {
    return null;
  }

  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {}, resources: {} },
        serverInfo: { name: "washi-mcp-server", version: "0.4.0" },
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

  return {
    jsonrpc: "2.0",
    id,
    error: { code: -32601, message: `Method not found: ${method}` },
  };
}

// Start stdio loop when executed directly
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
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
