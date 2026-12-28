import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { handleJsonRpcMessage } from "../packages/mcp-server/src/index.mjs";

const rootDir = path.resolve(__dirname, "..");

describe("Washi Registry CLI (washi:add) & MCP Server", () => {
  it("washi:add copies mini-app with transitive deps and rewrites @washi/* imports", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "washi-add-test-"));
    try {
      execFileSync(
        process.execPath,
        [path.join(rootDir, "scripts/washi-add.mjs"), "mini-app", "--to", tmp, "--alias", "@/washi"],
        { cwd: rootDir, encoding: "utf8" }
      );
      const copiedComp = path.join(tmp, "mini-app/components.tsx");
      const copiedWxss = path.join(tmp, "tokens/tokens.wxss");
      const copiedCore = path.join(tmp, "core/index.ts");
      expect(fs.existsSync(copiedComp)).toBe(true);
      expect(fs.existsSync(copiedWxss)).toBe(true);
      expect(fs.existsSync(copiedCore)).toBe(true);
      const code = fs.readFileSync(copiedComp, "utf8");
      expect(code).not.toContain('"@washi/core"');
      expect(code).toContain('"@/washi/core/index"');
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("washi:add installs self-contained templates with demo data & rewritten relative imports", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "washi-tpl-test-"));
    try {
      execFileSync(
        process.execPath,
        [path.join(rootDir, "scripts/washi-add.mjs"), "template-crm-pipeline", "--to", tmp],
        { cwd: rootDir, encoding: "utf8" }
      );
      const tplFile = path.join(tmp, "templates/BusinessTemplatesP0.tsx");
      const chromeFile = path.join(tmp, "templates/TemplateChrome.tsx");
      const demoFile = path.join(tmp, "data/demo.ts");
      expect(fs.existsSync(tplFile)).toBe(true);
      expect(fs.existsSync(chromeFile)).toBe(true);
      expect(fs.existsSync(demoFile)).toBe(true);
      const code = fs.readFileSync(tplFile, "utf8");
      expect(code).not.toContain('"@washi/web"');
      expect(code).not.toContain("../../data/demo");
      expect(code).toContain("../web/index");
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("@washi/mcp-server responds cleanly over real child-process stdio JSON-RPC", () => {
    const reqs = [
      JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }),
      JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list" }),
      JSON.stringify({
        jsonrpc: "2.0",
        id: 3,
        method: "tools/call",
        params: { name: "washi_search_components", arguments: { query: "mini", platform: "mini-app" } },
      }),
      JSON.stringify({
        jsonrpc: "2.0",
        id: 4,
        method: "tools/call",
        params: { name: "washi_get_tokens", arguments: { format: "wxss" } },
      }),
    ].join("\n") + "\n";

    const proc = spawnSync(
      process.execPath,
      [path.join(rootDir, "packages/mcp-server/src/index.mjs")],
      { input: reqs, encoding: "utf8", cwd: rootDir }
    );
    expect(proc.status).toBe(0);
    const responses = proc.stdout
      .trim()
      .split(/\r?\n/)
      .map((line) => JSON.parse(line));
    expect(responses).toHaveLength(4);
    expect(responses[0].result.serverInfo.name).toBe("washi-mcp-server");
    expect(responses[1].result.tools.map((t: { name: string }) => t.name)).toContain("washi_get_tokens");
    const searchPayload = JSON.parse(responses[2].result.content[0].text);
    expect(searchPayload.modules.some((m: { id: string }) => m.id === "mini-app")).toBe(true);
    expect(responses[3].result.content[0].text).toContain("page {");

    // Verify in-process handler parity + live source lookup by export name & guidelines
    const ping = handleJsonRpcMessage({ jsonrpc: "2.0", id: 9, method: "ping" });
    expect(ping?.result).toEqual({});

    const ctxSrc = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 10,
      method: "tools/call",
      params: { name: "washi_get_source", arguments: { idOrPath: "ContextMenu" } },
    });
    expect(ctxSrc?.result?.content?.[0]?.text).toContain("export function ContextMenu");

    const guides = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 11,
      method: "tools/call",
      params: { name: "washi_get_guidelines", arguments: {} },
    });
    const guideText = guides?.result?.content?.[0]?.text ?? "";
    expect(guideText).toContain("useWashiChat");
    expect(guideText).toContain("zh-TW");
    expect(guideText).toContain('data-palette="washi"');

    // Verify template source lookup by templateId
    const tplSrc = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 12,
      method: "tools/call",
      params: { name: "washi_get_source", arguments: { idOrPath: "gov-data-hub" } },
    });
    expect(tplSrc?.result?.content?.[0]?.text).toContain("GovDataHubView");

    // Verify group-filtered search
    const govSearch = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 13,
      method: "tools/call",
      params: { name: "washi_search_components", arguments: { group: "gov" } },
    });
    const govParsed = JSON.parse(govSearch?.result?.content?.[0]?.text ?? "{}");
    expect(govParsed.templates.length).toBeGreaterThanOrEqual(5);

    // Verify live static code audit tool catches token drift, unslop, and Route B violations
    const auditRes = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 14,
      method: "tools/call",
      params: {
        name: "washi_audit_code",
        arguments: {
          platform: "mini-app",
          code: `import { Button } from "@washi/web";\nexport const X = () => <div className="bg-blue-500 transition-all" style={{ color: "#123456" }}>下午好，管理员！</div>;`,
        },
      },
    });
    const auditParsed = JSON.parse(auditRes?.result?.content?.[0]?.text ?? "{}");
    expect(auditParsed.passed).toBe(false);
    expect(auditParsed.errorCount).toBeGreaterThanOrEqual(3);
    expect(auditParsed.warningCount).toBeGreaterThanOrEqual(2);
    expect(auditParsed.findings.map((f: { rule: string }) => f.rule)).toContain("route-b-native-isolation");
    expect(auditParsed.findings.map((f: { rule: string }) => f.rule)).toContain("unslop-no-transition-all");

    // Verify Element Plus Vue 3 bridge token format & resource
    const elPlusTokens = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 17,
      method: "tools/call",
      params: { name: "washi_get_tokens", arguments: { format: "element-plus" } },
    });
    expect(elPlusTokens?.result?.content?.[0]?.text).toContain("--el-color-primary: var(--w-accent)");
    expect(elPlusTokens?.result?.content?.[0]?.text).toContain(".el-table.w-gov-table");

    const resList = handleJsonRpcMessage({ jsonrpc: "2.0", id: 15, method: "resources/list" });
    const uris = resList?.result?.resources?.map((r: { uri: string }) => r.uri) ?? [];
    expect(uris).toContain("washi://skill");
    expect(uris).toContain("washi://tokens/element-plus");

    const resRead = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 16,
      method: "resources/read",
      params: { uri: "washi://skill" },
    });
    expect(resRead?.result?.contents?.[0]?.text).toContain("Washi UI Skill (v2.3)");

    const elResRead = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 18,
      method: "resources/read",
      params: { uri: "washi://tokens/element-plus" },
    });
    expect(elResRead?.result?.contents?.[0]?.text).toContain("--el-bg-color-page: var(--w-canvas)");
  });
});
