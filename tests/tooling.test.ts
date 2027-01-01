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

  it("washi:add installs self-contained flagship templates with shell & rewritten relative imports", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "washi-tpl-test-"));
    try {
      execFileSync(
        process.execPath,
        [path.join(rootDir, "scripts/washi-add.mjs"), "template-crm-revenue-pipeline", "--to", tmp],
        { cwd: rootDir, encoding: "utf8" }
      );
      const tplFile = path.join(tmp, "templates/CrmTemplates.tsx");
      const shellFile = path.join(tmp, "templates/TemplateShell.tsx");
      expect(fs.existsSync(tplFile)).toBe(true);
      expect(fs.existsSync(shellFile)).toBe(true);
      const code = fs.readFileSync(tplFile, "utf8");
      expect(code).not.toContain('"@washi/web/core"');
      expect(code).toContain("../web/entries/core");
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
    expect(responses[0].result.serverInfo.version).toBe("1.0.0");
    const toolNames = responses[1].result.tools.map((t: { name: string }) => t.name);
    expect(toolNames).toContain("washi_get_tokens");
    expect(toolNames).toContain("washi_get_component_api");
    expect(toolNames).toContain("washi_check_contrast");
    expect(toolNames).toContain("washi_plan_ui");
    expect(toolNames).toContain("washi_inspect_project");
    expect(toolNames).toHaveLength(10);

    const searchPayload = JSON.parse(responses[2].result.content[0].text);
    expect(searchPayload.modules.some((m: { id: string }) => m.id === "mini-app")).toBe(true);
    expect(searchPayload.symbols.length).toBeGreaterThanOrEqual(5);
    expect(responses[3].result.content[0].text).toContain("page {");

    // Verify in-process handler parity + live AST component API introspection
    const ping = handleJsonRpcMessage({ jsonrpc: "2.0", id: 9, method: "ping" });
    expect(ping?.result).toEqual({});

    const apiRes = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 91,
      method: "tools/call",
      params: { name: "washi_get_component_api", arguments: { name: "DataTable" } },
    });
    const apiData = JSON.parse(apiRes?.result?.content?.[0]?.text ?? "{}");
    expect(apiData.name).toBe("DataTable");
    expect(apiData.subpath).toBe("@washi/web/core");
    expect(apiData.props.some((p: { name: string }) => p.name === "manualPagination")).toBe(true);
    expect(apiData.snippet).toContain('from "@washi/web/core"');

    // Search previously unindexed core components like Button & SplitButton
    const btnSearch = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 92,
      method: "tools/call",
      params: { name: "washi_search_components", arguments: { query: "SplitButton" } },
    });
    const btnParsed = JSON.parse(btnSearch?.result?.content?.[0]?.text ?? "{}");
    expect(btnParsed.symbols.some((s: { name: string }) => s.name === "SplitButton")).toBe(true);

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
    expect(guideText).toContain("zh-CN");
    expect(guideText).toContain('data-palette="washi"');
    expect(guideText).toContain("#165DFF");

    // Verify template source lookup by templateId
    const tplSrc = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 12,
      method: "tools/call",
      params: { name: "washi_get_source", arguments: { idOrPath: "dataops-studio" } },
    });
    expect(tplSrc?.result?.content?.[0]?.text).toContain("DataOpsStudioView");

    // Verify group-filtered search across the 8 flagship domains
    const midSearch = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 13,
      method: "tools/call",
      params: { name: "washi_search_components", arguments: { group: "middle" } },
    });
    const midParsed = JSON.parse(midSearch?.result?.content?.[0]?.text ?? "{}");
    expect(midParsed.templates.length).toBe(2);

    // Verify live WCAG contrast & accessible brand palette generator tool
    const contrastRes = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 131,
      method: "tools/call",
      params: {
        name: "washi_check_contrast",
        arguments: { foreground: "#888888", background: "#FFFFFF", brandHex: "#0EA5E9", paletteName: "acme" },
      },
    });
    const contrastParsed = JSON.parse(contrastRes?.result?.content?.[0]?.text ?? "{}");
    expect(contrastParsed.evaluation.aaNormal).toBe(false);
    expect(contrastParsed.evaluation.suggestedForeground).toMatch(/^#[0-9A-F]{6}$/);
    expect(contrastParsed.generatedPalette.light.buttonContrast).toBeGreaterThanOrEqual(4.5);
    expect(contrastParsed.generatedPalette.dark.buttonContrast).toBeGreaterThanOrEqual(4.5);
    expect(contrastParsed.generatedPalette.css).toContain('[data-palette="acme"]');

    // Verify multi-platform UI planner + specialized engine boundaries
    const planRes = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 132,
      method: "tools/call",
      params: {
        name: "washi_plan_ui",
        arguments: { prompt: "Data table with SQL IDE and DAG lineage canvas", platform: "web" },
      },
    });
    const planParsed = JSON.parse(planRes?.result?.content?.[0]?.text ?? "{}");
    expect(planParsed.components.some((c: { name: string }) => c.name === "DataTable")).toBe(true);
    expect(planParsed.specializedEngineBoundaries.length).toBeGreaterThanOrEqual(2);

    // Verify project inspector tool
    const inspectRes = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 133,
      method: "tools/call",
      params: { name: "washi_inspect_project", arguments: {} },
    });
    const inspectParsed = JSON.parse(inspectRes?.result?.content?.[0]?.text ?? "{}");
    expect(inspectParsed.packageManager).toBe("pnpm");
    expect(inspectParsed.projectName).toBe("washi");

    // Verify live static code audit tool catches token drift, unslop, WCAG, RN/Mini-App, Route B, AND hallucinated imports!
    const auditRes = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 14,
      method: "tools/call",
      params: {
        name: "washi_audit_code",
        arguments: {
          platform: "mini-app",
          code: `import { Button, HallucinatedWidget } from "@washi/web";\nexport const X = () => <div onClick={() => {}} className="bg-blue-500 transition-all" style={{ color: "#123456", flexDirection: "row" }}><img src="a.png" />下午好，管理员！</div>;`,
        },
      },
    });
    const auditParsed = JSON.parse(auditRes?.result?.content?.[0]?.text ?? "{}");
    expect(auditParsed.passed).toBe(false);
    const rules = auditParsed.findings.map((f: { rule: string }) => f.rule);
    expect(rules).toContain("route-b-native-isolation");
    expect(rules).toContain("unslop-no-transition-all");
    expect(rules).toContain("washi-invalid-import");
    expect(rules).toContain("a11y-img-missing-alt");
    expect(rules).toContain("mini-app-explicit-flex");

    // Verify Element Plus & W3C DTCG token formats & resources
    const elPlusTokens = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 17,
      method: "tools/call",
      params: { name: "washi_get_tokens", arguments: { format: "element-plus" } },
    });
    expect(elPlusTokens?.result?.content?.[0]?.text).toContain("--el-color-primary: var(--w-accent)");
    expect(elPlusTokens?.result?.content?.[0]?.text).toContain(".el-table.w-gov-table");

    const dtcgTokens = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 171,
      method: "tools/call",
      params: { name: "washi_get_tokens", arguments: { format: "dtcg" } },
    });
    const dtcgParsed = JSON.parse(dtcgTokens?.result?.content?.[0]?.text ?? "{}");
    expect(dtcgParsed.color.light.accent.$value).toBe("#165DFF");
    expect(dtcgParsed.color.light.accent.$type).toBe("color");

    const resList = handleJsonRpcMessage({ jsonrpc: "2.0", id: 15, method: "resources/list" });
    const uris = resList?.result?.resources?.map((r: { uri: string }) => r.uri) ?? [];
    expect(uris).toContain("washi://skill");
    expect(uris).toContain("washi://api-index");
    expect(uris).toContain("washi://tokens/dtcg");
    expect(uris).toContain("washi://tokens/element-plus");

    const resRead = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 16,
      method: "resources/read",
      params: { uri: "washi://skill" },
    });
    expect(resRead?.result?.contents?.[0]?.text).toContain("Washi UI Skill (v3.1)");

    const elResRead = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 18,
      method: "resources/read",
      params: { uri: "washi://tokens/element-plus" },
    });
    expect(elResRead?.result?.contents?.[0]?.text).toContain("--el-bg-color-page: var(--w-canvas)");

    // Verify MCP prompts/list & prompts/get
    const promptsList = handleJsonRpcMessage({ jsonrpc: "2.0", id: 19, method: "prompts/list" });
    expect(promptsList?.result?.prompts?.length).toBe(4);
    const promptGet = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 20,
      method: "prompts/get",
      params: { name: "build-washi-screen", arguments: { feature: "Billing Portal", platform: "web" } },
    });
    expect(promptGet?.result?.messages?.[0]?.content?.text).toContain("washi_get_component_api");

    // Round 6 convergence regressions:
    // 1. JSON-RPC 2.0 notifications (no id) must return null
    expect(handleJsonRpcMessage({ jsonrpc: "2.0", method: "notifications/cancelled" })).toBeNull();

    // 2. Non-existent source lookup must return isError: true
    const missingSrc = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 21,
      method: "tools/call",
      params: { name: "washi_get_source", arguments: { idOrPath: "packages/does-not-exist.ts" } },
    });
    expect(missingSrc?.result?.isError).toBe(true);

    // 3. Inherited interface, type-alias & Omit<> props extracted on chart cards
    const lineApi = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 22,
      method: "tools/call",
      params: { name: "washi_get_component_api", arguments: { name: "LineChartCard" } },
    });
    const lineParsed = JSON.parse(lineApi?.result?.content?.[0]?.text ?? "{}");
    expect(lineParsed.props.some((p: { name: string }) => p.name === "data")).toBe(true);
    expect(lineParsed.props.some((p: { name: string }) => p.name === "series")).toBe(true);

    const comboApi = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 221,
      method: "tools/call",
      params: { name: "washi_get_component_api", arguments: { name: "ComboChartCard" } },
    });
    const comboParsed = JSON.parse(comboApi?.result?.content?.[0]?.text ?? "{}");
    expect(comboParsed.props.some((p: { name: string }) => p.name === "data")).toBe(true);
    expect(comboParsed.props.some((p: { name: string }) => p.name === "barSeries")).toBe(true);
    expect(comboParsed.props.some((p: { name: string }) => p.name === "series")).toBe(false);

    // 4. Multi-line Prettier hallucinated import & unknown subpath detection
    const multiAudit = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 23,
      method: "tools/call",
      params: {
        name: "washi_audit_code",
        arguments: {
          code: `import {\n  Button,\n  GhostComponent,\n} from "@washi/web";\nimport { X } from "@washi/web/nonexistent";\nexport const App = () => <Button>Ok</Button>;`,
        },
      },
    });
    const multiParsed = JSON.parse(multiAudit?.result?.content?.[0]?.text ?? "{}");
    expect(
      multiParsed.findings.some(
        (f: { rule: string; match: string }) =>
          f.rule === "washi-invalid-import" && f.match.includes("GhostComponent")
      )
    ).toBe(true);
    expect(
      multiParsed.findings.some(
        (f: { rule: string; match: string }) =>
          f.rule === "washi-invalid-import" && f.match === "@washi/web/nonexistent"
      )
    ).toBe(true);

    // 5. Relocatable MCP standalone assets bundle exists
    expect(fs.existsSync(path.join(rootDir, "packages/mcp-server/assets/api-index.json"))).toBe(true);
    expect(fs.existsSync(path.join(rootDir, "packages/mcp-server/assets/tokens/theme.css"))).toBe(true);
    expect(fs.existsSync(path.join(rootDir, "packages/mcp-server/assets/SKILL.md"))).toBe(true);

    // Round 7 regressions:
    // 6. Preceding non-Washi named import must NOT bleed into @washi/* audit regex
    const cleanAudit = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 24,
      method: "tools/call",
      params: {
        name: "washi_audit_code",
        arguments: {
          code: `import { useState } from "react";\nimport { Button } from "@washi/web/core";\nexport function Demo() {\n  const [n] = useState(0);\n  return <Button>{n}</Button>;\n}`,
        },
      },
    });
    const cleanParsed = JSON.parse(cleanAudit?.result?.content?.[0]?.text ?? "{}");
    expect(cleanParsed.passed).toBe(true);
    expect(cleanParsed.errorCount).toBe(0);

    // 7. Inline TypeLiteral props extracted (AvatarGroup) & DTCG color palettes exclude shadow strings
    const avatarApi = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 25,
      method: "tools/call",
      params: { name: "washi_get_component_api", arguments: { name: "AvatarGroup" } },
    });
    const avatarParsed = JSON.parse(avatarApi?.result?.content?.[0]?.text ?? "{}");
    expect(avatarParsed.props.some((p: { name: string }) => p.name === "maxLabel")).toBe(true);
    expect(dtcgParsed.color.palettes.washi.light.shadowPaper).toBeUndefined();

    // 8. washi light theme.css emits WCAG AA --success-foreground: #FFFFFF
    const themeCss = fs.readFileSync(path.join(rootDir, "packages/tokens/dist/theme.css"), "utf8");
    expect(themeCss).toMatch(/\[data-palette="washi"\]\s*\{[\s\S]*--success-foreground:\s*#FFFFFF;/);

    // 9. @washi/pc MCP planner & auditor strictly respect @washi/pc -> @washi/web/core isolation
    const pcPlan = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 26,
      method: "tools/call",
      params: {
        name: "washi_plan_ui",
        arguments: { prompt: "desktop dashboard with KPI chart and AI chat", platform: "pc" },
      },
    });
    const pcPlanParsed = JSON.parse(pcPlan?.result?.content?.[0]?.text ?? "{}");
    const importsJoined = (pcPlanParsed.importStatements ?? []).join("\n");
    const pcImportLine =
      (pcPlanParsed.importStatements ?? []).find((l: string) => l.includes('from "@washi/pc"')) ?? "";
    expect(importsJoined).toContain('from "@washi/web/charts"');
    expect(importsJoined).toContain('from "@washi/web/ai"');
    expect(pcImportLine).not.toContain("AreaChartCard");
    expect(pcImportLine).not.toContain("useWashiChat");

    const pcBadAudit = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 27,
      method: "tools/call",
      params: {
        name: "washi_audit_code",
        arguments: {
          platform: "pc",
          code: `import { AreaChartCard, useWashiChat } from "@washi/pc";\nexport const X = () => null;`,
        },
      },
    });
    const pcBadParsed = JSON.parse(pcBadAudit?.result?.content?.[0]?.text ?? "{}");
    expect(pcBadParsed.passed).toBe(false);
    expect(pcBadParsed.findings.some((f: { rule: string }) => f.rule === "washi-invalid-import")).toBe(true);

    // 10. Big-Tech Subtraction + JSX Prop Hallucination Audit (MCP v1.1)
    const bigTechAudit = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 28,
      method: "tools/call",
      params: {
        name: "washi_audit_code",
        arguments: {
          platform: "web",
          code: `import { Button, Chip, CodeBlock } from "@washi/web/core";
export function SloppyPage() {
  return (
    <div className="w-soft-panel">
      <div className="w-inner-tile">一站式智能赋能平台</div>
      <Button variant="primary" disabled>保存</Button>
      <Button variant="primary">提交</Button>
      <Button variant="primary">发布</Button>
      <Chip tone="success">A</Chip><Chip tone="warning">B</Chip><Chip tone="danger">C</Chip><Chip tone="accent">D</Chip><Chip tone="success">E</Chip><Chip tone="warning">F</Chip>
      <CodeBlock title="hallucinated" code="x" />
    </div>
  );
}`,
        },
      },
    });
    const bigTechParsed = JSON.parse(bigTechAudit?.result?.content?.[0]?.text ?? "{}");
    const bigTechRules = bigTechParsed.findings.map((f: { rule: string }) => f.rule);
    expect(bigTechRules).toContain("washi-unknown-prop");
    expect(bigTechRules).toContain("bigtech-too-many-primary-ctas");
    expect(bigTechRules).toContain("bigtech-color-chip-spam");
    expect(bigTechRules).toContain("bigtech-box-in-box");
    expect(bigTechRules).toContain("bigtech-banned-microcopy");

    // 11. All 26 commercial templates registered across 11 domains (incl. auth/portal/commerce)
    const regJson = JSON.parse(fs.readFileSync(path.join(rootDir, "packages/registry/registry.json"), "utf8"));
    expect(regJson.templates.length).toBe(26);
    const commerceSearch = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 29,
      method: "tools/call",
      params: { name: "washi_search_components", arguments: { group: "commerce" } },
    });
    const commerceParsed = JSON.parse(commerceSearch?.result?.content?.[0]?.text ?? "{}");
    expect(commerceParsed.templates.length).toBe(2);

    // 12. Native PC anti-wrapper & single default palette discipline audits
    const pcWrapperAudit = handleJsonRpcMessage({
      jsonrpc: "2.0",
      id: 30,
      method: "tools/call",
      params: {
        name: "washi_audit_code",
        arguments: {
          platform: "pc",
          code: `import { WindowTitlebar } from "@washi/pc";
export function BadDesktop() {
  const setPalette = () => {};
  return <div className="w-soft-panel"><WindowTitlebar title="App" /><button onClick={() => setPalette()}>政务亮蓝 / 和纸暖白</button></div>;
}`,
        },
      },
    });
    const pcWrapperParsed = JSON.parse(pcWrapperAudit?.result?.content?.[0]?.text ?? "{}");
    const pcWrapperRules = pcWrapperParsed.findings.map((f: { rule: string }) => f.rule);
    expect(pcWrapperRules).toContain("pc-no-web-card-wrapper");
    expect(pcWrapperRules).toContain("no-unrequested-palette-switcher");
    expect(pcPlanParsed.nativeDesktopLayoutGuidance?.length).toBeGreaterThanOrEqual(3);
  });

  it("washi:add --alias keeps filesystem-relative CSS @import/@source paths", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "washi-css-alias-"));
    try {
      execFileSync(
        process.execPath,
        [path.join(rootDir, "scripts/washi-add.mjs"), "web", "--to", tmp, "--alias", "@/washi"],
        { cwd: rootDir, encoding: "utf8" }
      );
      const css = fs.readFileSync(path.join(tmp, "web/styles/washi.css"), "utf8");
      expect(css).not.toContain("@/washi/");
      expect(css).toContain('@import "../../tokens/theme.css";');
      expect(css).toContain('@source "../../pc";');
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it("washi:add supports granular single-component installs with accurate transitive files & inferred npm deps", () => {
    const out = execFileSync(
      process.execPath,
      [path.join(rootDir, "scripts/washi-add.mjs"), "split-button", "--dry-run"],
      { cwd: rootDir, encoding: "utf8" }
    );
    expect(out).toContain("SplitButton.tsx");
    expect(out).toContain("FloatingPortal.tsx");
    expect(out).toContain("overlayStack.ts");
    expect(out).toContain("clsx");
    expect(out).toContain("tailwind-merge");
  });

  it("compiled dist ESM packages load cleanly under native Node ESM", () => {
    const out = execFileSync(
      process.execPath,
      [
        "-e",
        `Promise.all([
          import("./packages/tokens/dist/tokens.js"),
          import("./packages/tokens/dist/tokens.rn.js"),
          import("./packages/core/dist/index.js"),
          import("./packages/app/dist/index.js"),
          import("./packages/mini-app/dist/index.js"),
          import("./packages/web/dist/entries/core.js"),
          import("./packages/web/dist/entries/ai.js"),
          import("./packages/web/dist/entries/charts.js"),
          import("./packages/web/dist/index.js"),
        ]).then((mods) => console.log(JSON.stringify(mods.map((m) => Object.keys(m).length))));`,
      ],
      { cwd: rootDir, encoding: "utf8" }
    );
    const counts = JSON.parse(out.trim()) as number[];
    expect(counts).toHaveLength(9);
    expect(counts.every((n) => n > 0)).toBe(true);
  }, 30000);
});
