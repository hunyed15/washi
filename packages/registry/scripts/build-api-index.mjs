/**
 * Washi TypeScript AST API Index Generator
 * Parses every exported component, hook, and utility across @washi/tokens, @washi/core,
 * @washi/web, @washi/pc, @washi/app, and @washi/mini-app using the real TypeScript Compiler API
 * (including inherited interface `extends` chains), emitting packages/registry/api-index.json
 * and skills/washi-ui/references/api-catalog.md.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "../../..");

const require = createRequire(import.meta.url);
function loadTypeScript() {
  const candidates = [
    "typescript",
    path.join(rootDir, "packages/web/node_modules/typescript"),
    path.join(rootDir, "packages/tokens/node_modules/typescript"),
    path.join(rootDir, "node_modules/typescript"),
  ];
  for (const c of candidates) {
    try {
      return require(c);
    } catch {
      // try next candidate
    }
  }
  throw new Error("Could not resolve TypeScript compiler package.");
}
const ts = loadTypeScript();

const sourceCache = new Map();

function readSource(relPath) {
  const full = path.join(rootDir, relPath);
  return fs.existsSync(full) ? fs.readFileSync(full, "utf8") : "";
}

function parseFile(relPath) {
  if (sourceCache.has(relPath)) return sourceCache.get(relPath);
  const text = readSource(relPath);
  const sf = ts.createSourceFile(
    relPath,
    text,
    ts.ScriptTarget.Latest,
    true,
    relPath.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  );
  sourceCache.set(relPath, sf);
  return sf;
}

function hasExportModifier(node) {
  return Boolean(
    node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
  );
}

function getJsDocSummary(node) {
  const docs = node.jsDoc;
  if (!docs || docs.length === 0) return "";
  const doc = docs[docs.length - 1];
  if (typeof doc.comment === "string") return doc.comment.replace(/\s+/g, " ").trim();
  if (Array.isArray(doc.comment)) {
    return doc.comment
      .map((c) => c.text ?? "")
      .join("")
      .replace(/\s+/g, " ")
      .trim();
  }
  return "";
}

function extractDefaultsFromParam(param, sf) {
  const defaults = new Map();
  if (!param || !ts.isObjectBindingPattern(param.name)) return defaults;
  for (const elem of param.name.elements) {
    if (ts.isIdentifier(elem.name) && elem.initializer) {
      const propName = elem.propertyName
        ? elem.propertyName.getText(sf)
        : elem.name.text;
      const val = elem.initializer.getText(sf).replace(/\s+/g, " ").trim();
      if (val.length <= 60) defaults.set(propName, val);
    }
  }
  return defaults;
}

function resolveRelativeFile(fromRel, spec) {
  if (!spec.startsWith(".")) return null;
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(fromRel), spec));
  const candidates = [base, `${base}.tsx`, `${base}.ts`, `${base}/index.tsx`, `${base}/index.ts`];
  for (const cand of candidates) {
    if (fs.existsSync(path.join(rootDir, cand))) return cand;
  }
  return null;
}

function collectInterfacesAndImports(relFile) {
  const sf = parseFile(relFile);
  const interfaces = new Map();
  const typeAliases = new Map();
  const importedTypes = new Map();
  for (const stmt of sf.statements) {
    if (ts.isInterfaceDeclaration(stmt)) {
      interfaces.set(stmt.name.text, { node: stmt, sf, relFile });
    } else if (ts.isTypeAliasDeclaration(stmt)) {
      typeAliases.set(stmt.name.text, { node: stmt, sf, relFile });
    } else if (ts.isImportDeclaration(stmt) && stmt.moduleSpecifier && stmt.importClause?.namedBindings) {
      const spec = stmt.moduleSpecifier.text;
      const resolved = resolveRelativeFile(relFile, spec);
      if (resolved && ts.isNamedImports(stmt.importClause.namedBindings)) {
        for (const el of stmt.importClause.namedBindings.elements) {
          const localName = el.name.text;
          const origName = el.propertyName ? el.propertyName.text : localName;
          importedTypes.set(localName, { file: resolved, origName });
        }
      }
    }
  }
  return { interfaces, typeAliases, importedTypes, sf };
}

function extractStringUnionLiterals(typeNode, sf) {
  const keys = new Set();
  if (!typeNode) return keys;
  if (ts.isLiteralTypeNode(typeNode) && ts.isStringLiteral(typeNode.literal)) {
    keys.add(typeNode.literal.text);
  } else if (ts.isUnionTypeNode(typeNode)) {
    for (const t of typeNode.types) {
      for (const k of extractStringUnionLiterals(t, sf)) keys.add(k);
    }
  }
  return keys;
}

function resolveNamedTypeEntry(typeName, relFile) {
  const { interfaces, typeAliases, importedTypes } = collectInterfacesAndImports(relFile);
  if (interfaces.has(typeName)) return { kind: "interface", entry: interfaces.get(typeName) };
  if (typeAliases.has(typeName)) return { kind: "alias", entry: typeAliases.get(typeName) };
  if (importedTypes.has(typeName)) {
    const imp = importedTypes.get(typeName);
    const foreign = collectInterfacesAndImports(imp.file);
    if (foreign.interfaces.has(imp.origName)) {
      return { kind: "interface", entry: foreign.interfaces.get(imp.origName) };
    }
    if (foreign.typeAliases.has(imp.origName)) {
      return { kind: "alias", entry: foreign.typeAliases.get(imp.origName) };
    }
  }
  return null;
}

function extractPropsFromTypeNode(typeNode, sf, relFile, defaultsMap, visited) {
  if (!typeNode) return [];
  if (ts.isTypeLiteralNode(typeNode)) {
    return extractMembers(typeNode.members, sf, defaultsMap);
  }
  if (ts.isIntersectionTypeNode(typeNode)) {
    const propMap = new Map();
    for (const part of typeNode.types) {
      for (const p of extractPropsFromTypeNode(part, sf, relFile, defaultsMap, visited)) {
        propMap.set(p.name, p);
      }
    }
    return Array.from(propMap.values());
  }
  if (ts.isTypeReferenceNode(typeNode)) {
    const refName = typeNode.typeName.getText(sf);
    if ((refName === "Omit" || refName === "Pick") && typeNode.typeArguments?.length >= 2) {
      const baseProps = extractPropsFromTypeNode(typeNode.typeArguments[0], sf, relFile, defaultsMap, visited);
      const keys = extractStringUnionLiterals(typeNode.typeArguments[1], sf);
      return refName === "Omit"
        ? baseProps.filter((p) => !keys.has(p.name))
        : baseProps.filter((p) => keys.has(p.name));
    }
    const target = resolveNamedTypeEntry(refName, relFile);
    if (!target) return [];
    if (target.kind === "interface") {
      return extractPropsRecursive(target.entry, defaultsMap, visited);
    }
    const aliasKey = `alias:${target.entry.relFile}:${target.entry.node.name.text}`;
    if (visited.has(aliasKey)) return [];
    visited.add(aliasKey);
    return extractPropsFromTypeNode(target.entry.node.type, target.entry.sf, target.entry.relFile, defaultsMap, visited);
  }
  return [];
}

function extractMembers(members, sf, defaultsMap) {
  const out = [];
  for (const member of members ?? []) {
    if (!ts.isPropertySignature(member) || !member.name) continue;
    const name = member.name.getText(sf).replace(/^["']|["']$/g, "");
    const type = member.type
      ? member.type.getText(sf).replace(/\s+/g, " ").trim()
      : "unknown";
    const required = !member.questionToken;
    const description = getJsDocSummary(member) || undefined;
    const defaultValue = defaultsMap.get(name);
    out.push({
      name,
      type: type.length > 140 ? type.slice(0, 137) + "..." : type,
      required,
      ...(defaultValue !== undefined ? { defaultValue } : {}),
      ...(description ? { description } : {}),
    });
  }
  return out;
}

function extractPropsRecursive(ifaceEntry, defaultsMap, visited = new Set()) {
  if (!ifaceEntry) return [];
  const key = `${ifaceEntry.relFile}:${ifaceEntry.node.name.text}`;
  if (visited.has(key)) return [];
  visited.add(key);

  const { node: iface, sf, relFile } = ifaceEntry;
  const propMap = new Map();

  // Traverse `extends` heritage clauses first (including Omit<Base, ...> / Pick<Base, ...>)
  if (iface.heritageClauses) {
    for (const clause of iface.heritageClauses) {
      if (clause.token !== ts.SyntaxKind.ExtendsKeyword) continue;
      for (const expr of clause.types) {
        const baseName = expr.expression.getText(sf);
        if ((baseName === "Omit" || baseName === "Pick") && expr.typeArguments?.length >= 2) {
          const baseProps = extractPropsFromTypeNode(expr.typeArguments[0], sf, relFile, defaultsMap, visited);
          const keys = extractStringUnionLiterals(expr.typeArguments[1], sf);
          const filtered =
            baseName === "Omit"
              ? baseProps.filter((p) => !keys.has(p.name))
              : baseProps.filter((p) => keys.has(p.name));
          for (const p of filtered) propMap.set(p.name, p);
          continue;
        }
        const target = resolveNamedTypeEntry(baseName, relFile);
        if (target?.kind === "interface") {
          for (const p of extractPropsRecursive(target.entry, defaultsMap, visited)) {
            propMap.set(p.name, p);
          }
        } else if (target?.kind === "alias") {
          for (const p of extractPropsFromTypeNode(
            target.entry.node.type,
            target.entry.sf,
            target.entry.relFile,
            defaultsMap,
            visited
          )) {
            propMap.set(p.name, p);
          }
        }
      }
    }
  }

  for (const p of extractMembers(iface.members, sf, defaultsMap)) {
    propMap.set(p.name, p);
  }

  return Array.from(propMap.values());
}

function extractPropsByTypeName(typeName, relFile, defaultsMap) {
  if (!typeName) return [];
  const target = resolveNamedTypeEntry(typeName, relFile);
  if (!target) return [];
  if (target.kind === "interface") return extractPropsRecursive(target.entry, defaultsMap, new Set());
  return extractPropsFromTypeNode(
    target.entry.node.type,
    target.entry.sf,
    target.entry.relFile,
    defaultsMap,
    new Set()
  );
}

function inferPeerDeps(relFile, symbolName, fileText, nodeText) {
  const peers = [];
  if (symbolName === "DiffViewer" || symbolName === "BarList") return peers;
  if (/from\s+["']recharts["']/.test(fileText)) peers.push("recharts");
  if (/["']katex["']/.test(fileText) && (symbolName === "StreamingMarkdown" || /katex/i.test(nodeText))) {
    peers.push("katex");
  }
  if (/["']mermaid["']/.test(fileText) && (symbolName === "StreamingMarkdown" || /mermaid/i.test(nodeText))) {
    peers.push("mermaid");
  }
  if (/["']shiki\//.test(fileText) && (symbolName === "CodeBlock" || /shiki|getFineHighlighter/i.test(nodeText))) {
    peers.push("shiki");
  }
  return peers;
}

function inferCategory(pkgId, relFile, name) {
  if (pkgId === "tokens") return "tokens";
  if (pkgId === "core") return "core-logic";
  if (pkgId === "pc") return "desktop";
  if (pkgId === "app") return "mobile";
  if (pkgId === "mini-app") return "mini-app";
  if (relFile.includes("/agent/")) return "ai";
  if (
    relFile.includes("Charts.tsx") ||
    relFile.includes("DonutChartCard.tsx") ||
    relFile.includes("KpiCard.tsx") ||
    relFile.includes("ActivityRings.tsx") ||
    name === "ChartCard" ||
    name === "Tracker" ||
    name === "CategoryBar"
  ) {
    return "charts";
  }
  if (
    relFile.includes("Overlays.tsx") ||
    relFile.includes("ContextMenu.tsx") ||
    relFile.includes("FloatingPortal.tsx") ||
    relFile.includes("CommandDialog.tsx") ||
    relFile.includes("ActionMenu.tsx")
  ) {
    return "overlay";
  }
  if (
    relFile.includes("Input") ||
    relFile.includes("Textarea") ||
    relFile.includes("SearchField") ||
    relFile.includes("NumberField") ||
    relFile.includes("Select") ||
    relFile.includes("RadioGroup") ||
    relFile.includes("SelectionControls") ||
    relFile.includes("Form") ||
    relFile.includes("FacetedFilter")
  ) {
    return "forms";
  }
  if (
    relFile.includes("DataTable") ||
    relFile.includes("ListFilterBar") ||
    relFile.includes("CodeBlock") ||
    relFile.includes("EnterpriseWidgets") ||
    relFile.includes("KanbanBoard") ||
    relFile.includes("ScheduleCard")
  ) {
    return "data";
  }
  if (
    relFile.includes("Navigation") ||
    relFile.includes("AppShell") ||
    relFile.includes("Segment") ||
    relFile.includes("CommandMenu")
  ) {
    return "navigation";
  }
  if (
    relFile.includes("Alert") ||
    relFile.includes("Feedback") ||
    relFile.includes("Resilience")
  ) {
    return "feedback";
  }
  return "primitives";
}

function buildSnippet(name, kind, subpath, props) {
  if (kind === "hook") {
    return `import { ${name} } from "${subpath}";\nconst state = ${name}();`;
  }
  if (kind === "utility" || kind === "token") {
    return `import { ${name} } from "${subpath}";`;
  }
  const reqProps = props.filter((p) => p.required && p.name !== "children").slice(0, 4);
  const propPairs = reqProps.map((p) => {
    if (p.type === "string") return `${p.name}="..."`;
    if (p.type === "boolean") return `${p.name}`;
    if (p.type === "number") return `${p.name}={0}`;
    if (p.type.startsWith("(") || p.type.includes("=>")) return `${p.name}={() => {}}`;
    if (p.type.endsWith("[]") || p.type.startsWith("Array<")) return `${p.name}={[]}`;
    return `${p.name}={...}`;
  });
  const hasChildren = props.some((p) => p.name === "children");
  const attrStr = propPairs.length > 0 ? " " + propPairs.join(" ") : "";
  const jsx = hasChildren ? `<${name}${attrStr}>...</${name}>` : `<${name}${attrStr} />`;
  return `import { ${name} } from "${subpath}";\n\n${jsx}`;
}

function parseReExports(entryRelPath) {
  const sf = parseFile(entryRelPath);
  const map = new Map();
  const baseDir = path.posix.dirname(entryRelPath);
  for (const stmt of sf.statements) {
    if (!ts.isExportDeclaration(stmt) || !stmt.moduleSpecifier) continue;
    const modSpec = stmt.moduleSpecifier.text;
    if (stmt.exportClause && ts.isNamedExports(stmt.exportClause)) {
      for (const elem of stmt.exportClause.elements) {
        if (elem.isTypeOnly) continue;
        const exportedName = elem.name.text;
        const target = modSpec.startsWith(".")
          ? path.posix.normalize(path.posix.join(baseDir, modSpec))
          : modSpec;
        map.set(exportedName, target);
      }
    }
  }
  return map;
}

function collectSourceExports(relFile, pkgId) {
  const text = readSource(relFile);
  const { interfaces, sf } = collectInterfacesAndImports(relFile);
  const symbols = [];

  for (const stmt of sf.statements) {
    if (!hasExportModifier(stmt)) continue;

    if (ts.isFunctionDeclaration(stmt) && stmt.name) {
      const name = stmt.name.text;
      const firstParam = stmt.parameters[0];
      let propsTypeName = null;
      if (firstParam?.type && ts.isTypeReferenceNode(firstParam.type)) {
        propsTypeName = firstParam.type.typeName.getText(sf);
      }
      const defaults = extractDefaultsFromParam(firstParam, sf);
      let props =
        extractPropsByTypeName(propsTypeName, relFile, defaults).length > 0
          ? extractPropsByTypeName(propsTypeName, relFile, defaults)
          : extractPropsByTypeName(`${name}Props`, relFile, defaults);
      if (props.length === 0 && firstParam?.type && ts.isTypeLiteralNode(firstParam.type)) {
        props = extractMembers(firstParam.type.members, sf, defaults);
      }
      const isHook = /^use[A-Z]/.test(name);
      const isComponent = /^[A-Z]/.test(name);
      const line = sf.getLineAndCharacterOfPosition(stmt.getStart(sf)).line + 1;

      symbols.push({
        name,
        kind: isHook ? "hook" : isComponent ? "component" : "utility",
        file: relFile,
        line,
        description: getJsDocSummary(stmt) || undefined,
        props,
        peerDeps: inferPeerDeps(relFile, name, text, stmt.getText(sf)),
      });
    } else if (ts.isClassDeclaration(stmt) && stmt.name) {
      const name = stmt.name.text;
      const props = extractPropsByTypeName(`${name}Props`, relFile, new Map());
      const line = sf.getLineAndCharacterOfPosition(stmt.getStart(sf)).line + 1;
      symbols.push({
        name,
        kind: /^[A-Z]/.test(name) ? "component" : "utility",
        file: relFile,
        line,
        description: getJsDocSummary(stmt) || undefined,
        props,
        peerDeps: inferPeerDeps(relFile, name, text, stmt.getText(sf)),
      });
    } else if (ts.isVariableStatement(stmt)) {
      for (const decl of stmt.declarationList.declarations) {
        if (!ts.isIdentifier(decl.name)) continue;
        const name = decl.name.text;
        const init = decl.initializer;
        if (/^[A-Z0-9_]+$/.test(name)) continue;
        const isComponent =
          /^[A-Z]/.test(name) &&
          init &&
          (ts.isArrowFunction(init) ||
            ts.isFunctionExpression(init) ||
            ts.isCallExpression(init));
        const isHook = /^use[A-Z]/.test(name);
        const isTokenConst = pkgId === "tokens";
        if (!isComponent && !isHook && !isTokenConst && !/^[a-z]/.test(name)) continue;
        const props = extractPropsByTypeName(`${name}Props`, relFile, new Map());
        const line = sf.getLineAndCharacterOfPosition(stmt.getStart(sf)).line + 1;
        symbols.push({
          name,
          kind: isTokenConst ? "token" : isHook ? "hook" : isComponent ? "component" : "utility",
          file: relFile,
          line,
          description: getJsDocSummary(stmt) || undefined,
          props,
          peerDeps: inferPeerDeps(relFile, name, text, stmt.getText(sf)),
        });
      }
    }
  }

  return symbols;
}

function walkTsFiles(relDir) {
  const abs = path.join(rootDir, relDir);
  if (!fs.existsSync(abs)) return [];
  const files = [];
  const walk = (cur) => {
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(ts|tsx)$/.test(entry.name)) {
        files.push(path.relative(rootDir, full).replace(/\\/g, "/"));
      }
    }
  };
  walk(abs);
  return files.sort();
}

export function buildApiIndex() {
  sourceCache.clear();
  const webCoreExports = parseReExports("packages/web/src/entries/core.ts");
  const webChartsExports = parseReExports("packages/web/src/entries/charts.ts");
  const webAiExports = parseReExports("packages/web/src/entries/ai.ts");
  const webIndexExports = parseReExports("packages/web/src/index.ts");

  const entries = [];
  const seen = new Set();

  const packageSpecs = [
    { id: "tokens", pkg: "@washi/tokens", platform: "all", dir: "packages/tokens/src" },
    { id: "core", pkg: "@washi/core", platform: "all", dir: "packages/core/src" },
    { id: "web", pkg: "@washi/web", platform: "web", dir: "packages/web/src" },
    { id: "pc", pkg: "@washi/pc", platform: "pc", dir: "packages/pc/src" },
    { id: "app", pkg: "@washi/app", platform: "app", dir: "packages/app/src" },
    { id: "mini-app", pkg: "@washi/mini-app", platform: "mini-app", dir: "packages/mini-app/src" },
  ];

  for (const spec of packageSpecs) {
    const files = walkTsFiles(spec.dir).filter(
      (f) => !f.endsWith("/index.ts") && !f.includes("/entries/") && !f.endsWith("types.ts")
    );
    if (spec.id === "core") files.push("packages/core/src/index.ts");

    for (const relFile of files) {
      const syms = collectSourceExports(relFile, spec.id);
      for (const sym of syms) {
        if (spec.id === "web" && !webIndexExports.has(sym.name)) continue;

        let subpath = spec.pkg;
        if (spec.id === "web") {
          if (webAiExports.has(sym.name)) subpath = "@washi/web/ai";
          else if (webChartsExports.has(sym.name)) subpath = "@washi/web/charts";
          else if (webCoreExports.has(sym.name)) subpath = "@washi/web/core";
        }

        const uniqKey = `${spec.pkg}:${sym.name}`;
        if (seen.has(uniqKey)) continue;
        seen.add(uniqKey);

        const category = inferCategory(spec.id, relFile, sym.name);
        entries.push({
          name: sym.name,
          kind: sym.kind,
          package: spec.pkg,
          subpath,
          platform: spec.platform,
          category,
          file: sym.file,
          line: sym.line,
          ...(sym.description ? { description: sym.description } : {}),
          props: sym.props,
          peerDeps: sym.peerDeps,
          snippet: buildSnippet(sym.name, sym.kind, subpath, sym.props),
        });
      }
    }
  }

  // Also index official HeroUI v3 bridged primitives re-exported from @washi/web
  for (const [name, source] of webIndexExports.entries()) {
    if (source !== "@heroui/react") continue;
    const uniqKey = `@washi/web:${name}`;
    if (seen.has(uniqKey)) continue;
    seen.add(uniqKey);
    const kind = /^[A-Z]/.test(name) ? "component" : "utility";
    entries.push({
      name,
      kind,
      package: "@washi/web",
      subpath: "@washi/web",
      platform: "web",
      category: "heroui-bridge",
      file: "packages/web/src/index.ts",
      line: 1,
      description: `Official HeroUI v3 ${name} primitive automatically bridged to @washi/tokens`,
      props: [],
      peerDeps: [],
      snippet:
        kind === "component"
          ? `import { ${name} } from "@washi/web";\n\n<${name} />`
          : `import { ${name} } from "@washi/web";`,
    });
  }

  entries.sort((a, b) => a.package.localeCompare(b.package) || a.name.localeCompare(b.name));

  const byPackage = {};
  const byCategory = {};
  for (const e of entries) {
    byPackage[e.package] = (byPackage[e.package] ?? 0) + 1;
    byCategory[e.category] = (byCategory[e.category] ?? 0) + 1;
  }

  const indexData = {
    $schema: "https://washi.ui/schema/api-index.v1.json",
    version: "3.0.0",
    totalSymbols: entries.length,
    countsByPackage: byPackage,
    countsByCategory: byCategory,
    symbols: entries,
  };

  const outJson = path.join(rootDir, "packages/registry/api-index.json");
  fs.mkdirSync(path.dirname(outJson), { recursive: true });
  fs.writeFileSync(outJson, JSON.stringify(indexData, null, 2) + "\n", "utf8");

  // Also emit synchronized Skill API catalog reference so skills/washi-ui NEVER drifts
  const refDir = path.join(rootDir, "skills/washi-ui/references");
  fs.mkdirSync(refDir, { recursive: true });
  const mdLines = [
    "# Washi UI Complete Public API Catalog (Auto-Generated)",
    "",
    `> Generated directly from TypeScript AST (\`packages/registry/api-index.json\`). Total public symbols: **${entries.length}**.`,
    "> Never guess prop names—call MCP `washi_get_component_api({ name })` for exact prop types & defaults.",
    "",
  ];
  const groups = new Map();
  for (const e of entries) {
    const k = e.subpath;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(e);
  }
  for (const [subpath, list] of groups.entries()) {
    mdLines.push(`## \`${subpath}\` (${list.length})`);
    mdLines.push("");
    mdLines.push("| Symbol | Kind | Category | Key Props | Optional Peers |");
    mdLines.push("| --- | --- | --- | --- | --- |");
    for (const sym of list) {
      const topProps =
        sym.props
          .slice(0, 5)
          .map((p) => `\`${p.name}${p.required ? "" : "?"}\``)
          .join(", ") || "—";
      const peers = sym.peerDeps.length > 0 ? sym.peerDeps.map((p) => `\`${p}\``).join(", ") : "—";
      mdLines.push(`| \`${sym.name}\` | ${sym.kind} | ${sym.category} | ${topProps} | ${peers} |`);
    }
    mdLines.push("");
  }
  fs.writeFileSync(path.join(refDir, "api-catalog.md"), mdLines.join("\n"), "utf8");

  console.log(
    `[washi-api-index] extracted ${entries.length} public symbols across ${Object.keys(byPackage).length} packages -> ${outJson}`
  );
  return indexData;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildApiIndex();
}
