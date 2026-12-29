/**
 * Appends explicit `.js` extensions to extensionless relative ESM imports/exports
 * in TypeScript-emitted `dist/` trees so compiled packages run natively in Node ESM,
 * Next.js RSC, Astro, and `moduleResolution: "NodeNext"` without ERR_MODULE_NOT_FOUND.
 */
import fs from "node:fs";
import path from "node:path";

const targetDir = path.resolve(process.argv[2] ?? "dist");
if (!fs.existsSync(targetDir)) {
  console.error(`[fix-esm-extensions] directory not found: ${targetDir}`);
  process.exit(1);
}

function resolveSpecifier(fromFile, spec) {
  if (!spec.startsWith(".")) return spec;
  if (/\.(?:mjs|cjs|js|json|css|wxss)$/.test(spec)) return spec;
  const baseDir = path.dirname(fromFile);
  const directJs = path.resolve(baseDir, `${spec}.js`);
  if (fs.existsSync(directJs)) return `${spec}.js`;
  const indexJs = path.resolve(baseDir, spec, "index.js");
  if (fs.existsSync(indexJs)) return `${spec.replace(/\/$/, "")}/index.js`;
  return spec;
}

function walk(dir) {
  let updated = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      updated += walk(full);
    } else if (entry.name.endsWith(".js") || entry.name.endsWith(".d.ts")) {
      const original = fs.readFileSync(full, "utf8");
      const rewritten = original
        .replace(
          /((?:import|export)\s+(?:type\s+)?[\s\S]*?\s+from\s+)(["'])(\.[^"']+)\2/g,
          (_, prefix, quote, spec) => `${prefix}${quote}${resolveSpecifier(full, spec)}${quote}`
        )
        .replace(
          /(import\(\s*)(["'])(\.[^"']+)\2(\s*\))/g,
          (_, pre, quote, spec, post) => `${pre}${quote}${resolveSpecifier(full, spec)}${quote}${post}`
        );
      if (rewritten !== original) {
        fs.writeFileSync(full, rewritten, "utf8");
        updated++;
      }
    }
  }
  return updated;
}

const count = walk(targetDir);
console.log(`[fix-esm-extensions] normalized ${count} file(s) in ${targetDir}`);
