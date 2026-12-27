#!/usr/bin/env node
/**
 * @washi/mcp-server — Zero-dependency MCP (Model Context Protocol) stdio server
 * exposing live Washi design tokens, multi-platform modules, component sources,
 * templates, and DESIGN.md / SKILL.md guardrails to AI coding agents.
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

const TOOLS = [
  {
    name: "washi_list_modules",
    description:
      "List all Washi multi-platform modules (tokens, core, web, pc, app, mini-app), registry items, and template count.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "washi_search_components",
    description:
      "Search Washi components, modules, or 49 templates by keyword and optional platform filter (web, pc, app, mini-app).",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Keyword to search in component/template names and exports" },
        platform: {
          type: "string",
          enum: ["all", "web", "pc", "app", "mini-app"],
          description: "Optional platform filter",
        },
      },
    },
  },
  {
    name: "washi_get_source",
    description:
      "Read live source code of a Washi registry module/item or a specific file under packages/.",
    inputSchema: {
      type: "object",
      properties: {
        idOrPath: {
          type: "string",
          description: "Registry id (e.g. 'mini-app', 'pc-workbench', 'multi-select') or relative path under packages/",
        },
      },
      required: ["idOrPath"],
    },
  },
  {
    name: "washi_get_tokens",
    description:
      "Fetch Washi design tokens in json, css, wxss (Mini App), or rn (React Native) format.",
    inputSchema: {
      type: "object",
      properties: {
        format: {
          type: "string",
          enum: ["json", "css", "wxss", "rn"],
          description: "Target token output format",
        },
      },
    },
  },
  {
    name: "washi_get_guidelines",
    description:
      "Return the authoritative Washi DESIGN.md and SKILL.md rules for AI coding agents.",
    inputSchema: { type: "object", properties: {} },
  },
];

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
      if (plat) {
        const mapped = plat === "mini-app" ? "mini" : plat;
        if (!t.platforms.includes(mapped)) return false;
      }
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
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
              templates: matchedTemplates.slice(0, 20),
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
    const mod = (registry.modules ?? []).find((m) => m.id === key || m.package === key);
    const item = (registry.items ?? []).find(
      (it) => it.id === key || (it.exports ?? []).some((e) => e.toLowerCase() === key.toLowerCase())
    );
    let files = mod?.files ?? item?.files ?? [];

    if (files.length === 0 && key.startsWith("packages/")) {
      const normalized = path.posix.normalize(key);
      if (!normalized.includes("..")) files = [normalized];
    }

    if (files.length === 0) {
      return {
        isError: true,
        content: [{ type: "text", text: `No Washi module, item, or file matched "${key}".` }],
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
      wxss: "packages/tokens/dist/tokens.wxss",
      rn: "packages/tokens/dist/tokens.rn.ts",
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
        capabilities: { tools: {} },
        serverInfo: { name: "washi-mcp-server", version: "0.2.0" },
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
