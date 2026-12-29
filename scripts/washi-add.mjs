import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const registryPath = path.join(rootDir, "packages/registry/registry.json");

if (!fs.existsSync(registryPath)) {
  console.error("Registry not found. Run `pnpm registry` first.");
  process.exit(1);
}

const registry = JSON.parse(fs.readFileSync(registryPath, "utf8"));
const args = process.argv.slice(2);

function printList() {
  console.log("Washi Registry Modules:");
  for (const mod of registry.modules) {
    console.log(
      `  - ${mod.id} (${mod.package}) [${mod.platform}]: ${mod.files.length} files, deps=[${(mod.registryDependencies ?? []).join(", ")}]`
    );
  }
  console.log("\nWashi Registry Items:");
  for (const item of registry.items) {
    console.log(`  - ${item.id} [${item.module}]: ${item.exports.join(", ")}`);
  }
  console.log(`\nInstallable Templates (${(registry.templateItems ?? []).length}):`);
  console.log(
    "  " +
      (registry.templateItems ?? [])
        .slice(0, 12)
        .map((t) => t.id)
        .join(", ") +
      ((registry.templateItems ?? []).length > 12 ? ", ..." : "")
  );
  console.log(
    "\nUsage: pnpm washi:add <module|item|template-id> [--to <target-dir>] [--alias <import-alias>] [--install] [--no-deps] [--dry-run]"
  );
}

if (args.length === 0 || args[0] === "--list" || args[0] === "list") {
  printList();
  process.exit(0);
}

function getFlag(name, fallback) {
  const idx = args.indexOf(name);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
}

const targetId = args[0];
const outDir = path.resolve(getFlag("--to", path.join(process.cwd(), "src/washi")));
const aliasPrefix = getFlag("--alias", "").replace(/\/+$/, "");
const dryRun = args.includes("--dry-run");
const noDeps = args.includes("--no-deps");
const autoInstall = args.includes("--install");

function findEntry(id) {
  const mod = registry.modules.find((m) => m.id === id || m.package === id);
  if (mod) return { kind: "module", entry: mod };
  const item = registry.items.find((it) => it.id === id);
  if (item) return { kind: "item", entry: item };
  const tpl = (registry.templateItems ?? []).find(
    (t) => t.id === id || t.templateId === id
  );
  if (tpl) return { kind: "template", entry: tpl };
  return null;
}

const rootMatch = findEntry(targetId);
if (!rootMatch) {
  console.error(
    `Unknown Washi entry "${targetId}". Run "pnpm washi:add list" to inspect available entries.`
  );
  process.exit(1);
}

// Resolve transitive registry dependencies cleanly
const visited = new Set();
const filesToCopy = new Set();
const npmDeps = new Set();

function collect(id) {
  if (visited.has(id)) return;
  visited.add(id);
  const found = findEntry(id);
  if (!found) return;
  const { entry } = found;
  for (const f of entry.files ?? []) filesToCopy.add(f);
  for (const dep of entry.dependencies ?? []) npmDeps.add(dep);
  if (!noDeps) {
    for (const rdep of entry.registryDependencies ?? []) collect(rdep);
  }
}

collect(targetId);

/**
 * Compute destination path inside outDir preserving module namespace:
 * - packages/<mod>/src/<rest> -> <outDir>/<mod>/<rest>
 * - packages/<mod>/dist/<rest> -> <outDir>/<mod>/<rest>
 * - apps/docs/src/views/templates/<file> -> <outDir>/templates/<file>
 */
function resolveDestRel(relPath) {
  const pkgSrc = relPath.match(/^packages\/([^/]+)\/(?:src|dist)\/(.+)$/);
  if (pkgSrc) return path.posix.join(pkgSrc[1], pkgSrc[2]);
  const tplMatch = relPath.match(/^apps\/docs\/src\/views\/templates\/(.+)$/);
  if (tplMatch) return path.posix.join("templates", tplMatch[1]);
  const dataMatch = relPath.match(/^apps\/docs\/src\/data\/(.+)$/);
  if (dataMatch) return path.posix.join("data", dataMatch[1]);
  return path.basename(relPath);
}

/**
 * Rewrite @washi/* workspace imports into portable relative imports (or user --alias)
 * so copied files compile cleanly in any external project without workspace:* deps.
 */
function rewriteImports(code, destRelPath, isCss) {
  const fromDir = path.posix.dirname(destRelPath);

  const resolveRelativePath = (targetSubpath) => {
    let rel = path.posix.relative(fromDir, targetSubpath);
    if (!rel.startsWith(".")) rel = "./" + rel;
    return rel;
  };

  const resolveImportPath = (targetSubpath) => {
    if (aliasPrefix) return `${aliasPrefix}/${targetSubpath}`;
    return resolveRelativePath(targetSubpath);
  };

  if (isCss) {
    // Tailwind v4 @import and @source require filesystem-relative paths, never TS path aliases
    return code
      .replace(
        /@import\s+["']@washi\/tokens\/theme\.css["'];/g,
        `@import "${resolveRelativePath("tokens/theme.css")}";`
      )
      .replace(
        /@source\s+["']\.\.\/\.\.\/\.\.\/pc\/src["'];/g,
        `@source "${resolveRelativePath("pc")}";`
      );
  }

  const mapSpec = (spec) => {
    if (spec === "@washi/core") return resolveImportPath("core/index");
    if (spec === "@washi/tokens") return resolveImportPath("tokens/tokens");
    if (spec === "@washi/tokens/theme.css") return resolveImportPath("tokens/theme.css");
    if (spec === "@washi/tokens/dtcg") return resolveImportPath("tokens/tokens.dtcg.json");
    if (spec === "@washi/tokens/wxss") return resolveImportPath("tokens/tokens.wxss");
    if (spec === "@washi/tokens/rn") return resolveImportPath("tokens/tokens.rn");
    if (spec === "@washi/web") return resolveImportPath("web/index");
    if (spec === "@washi/web/core") return resolveImportPath("web/entries/core");
    if (spec === "@washi/web/charts") return resolveImportPath("web/entries/charts");
    if (spec === "@washi/web/ai") return resolveImportPath("web/entries/ai");
    if (spec === "@washi/pc") return resolveImportPath("pc/index");
    if (spec === "@washi/app") return resolveImportPath("app/index");
    if (spec === "@washi/mini-app") return resolveImportPath("mini-app/index");
    return spec;
  };

  return code
    .replace(
      /((?:import|export)\s+[^'"]*?\s+from\s+|import\s+)(["'])(@washi\/[^"']+)\2/g,
      (_, prefix, quote, spec) => `${prefix}${quote}${mapSpec(spec)}${quote}`
    )
    .replace(
      /((?:import|export)\s+[^'"]*?\s+from\s+)(["'])\.\.\/\.\.\/data\/demo\2/g,
      (_, prefix, quote) => `${prefix}${quote}${resolveImportPath("data/demo")}${quote}`
    );
}

console.log(
  `[washi:add] entry="${targetId}" (${rootMatch.kind}) -> ${outDir}${dryRun ? " (dry-run)" : ""}`
);
console.log(`  resolved modules/items: ${Array.from(visited).join(", ")}`);

for (const rel of Array.from(filesToCopy).sort()) {
  const srcFile = path.join(rootDir, rel);
  if (!fs.existsSync(srcFile)) continue;
  const destRel = resolveDestRel(rel);
  const destFile = path.join(outDir, destRel);
  const isCss = rel.endsWith(".css") || rel.endsWith(".wxss");

  if (dryRun) {
    console.log(`  would write: ${rel} -> ${destRel}`);
  } else {
    const raw = fs.readFileSync(srcFile, "utf8");
    const transformed = rewriteImports(raw, destRel, isCss);
    fs.mkdirSync(path.dirname(destFile), { recursive: true });
    fs.writeFileSync(destFile, transformed, "utf8");
    console.log(`  wrote: ${destRel}`);
  }
}

function detectPackageManager(startDir) {
  let cur = startDir;
  for (let i = 0; i < 6; i++) {
    if (fs.existsSync(path.join(cur, "pnpm-lock.yaml"))) return { pm: "pnpm", cmd: "add", cwd: cur };
    if (fs.existsSync(path.join(cur, "bun.lock")) || fs.existsSync(path.join(cur, "bun.lockb")))
      return { pm: "bun", cmd: "add", cwd: cur };
    if (fs.existsSync(path.join(cur, "yarn.lock"))) return { pm: "yarn", cmd: "add", cwd: cur };
    if (fs.existsSync(path.join(cur, "package-lock.json"))) return { pm: "npm", cmd: "install", cwd: cur };
    const parent = path.dirname(cur);
    if (parent === cur) break;
    cur = parent;
  }
  return { pm: "pnpm", cmd: "add", cwd: process.cwd() };
}

if (npmDeps.size > 0) {
  const depsList = Array.from(npmDeps).sort();
  const detected = detectPackageManager(outDir);
  if (autoInstall && !dryRun) {
    console.log(`\n[washi:add] Installing dependencies via ${detected.pm}: ${depsList.join(" ")}`);
    execFileSync(detected.pm, [detected.cmd, ...depsList], {
      cwd: detected.cwd,
      stdio: "inherit",
      shell: process.platform === "win32",
    });
  } else {
    console.log(`\nPeer/NPM dependencies needed in target project:`);
    console.log(`  ${detected.pm} ${detected.cmd} ${depsList.join(" ")}`);
  }
}
