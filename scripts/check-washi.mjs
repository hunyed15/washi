// Washi guardrail checker: catches hardcoded hex colors, raw Tailwind palette classes,
// arbitrary spacing/radius drift, and enforces Route B native package isolation.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

const ROOTS = [
  "apps/docs/src",
  "packages/core/src",
  "packages/web/src",
  "packages/pc/src",
  "packages/app/src",
  "packages/mini-app/src",
];
const EXTS = new Set([".tsx", ".ts", ".jsx", ".js"]);

const RULES = [
  {
    id: "no-raw-tailwind-palette",
    message: "禁止直接使用 Tailwind 默认色板类（请改用语义类如 bg-canvas / bg-surface / bg-accent / text-fg）",
    regex: /\b(?:bg|text|border|ring|fill|stroke)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/g,
  },
  {
    id: "no-hex-in-tsx",
    message: "禁止在组件 TSX 中写死十六进制颜色（请读取 --w-* 或 tokens.ts）",
    regex: /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g,
    skipFiles: [/demo\.ts$/],
  },
  {
    id: "no-arbitrary-padding-margin",
    message: "禁止使用任意值内边距/外边距如 p-[7px]（请使用 4px 间距阶梯）",
    regex: /\b[pm][xytrbl]?-\[\d+px\]/g,
  },
  {
    id: "route-b-native-isolation",
    message: "路线 B 铁律：@washi/core、@washi/app、@washi/mini-app 禁止依赖 @washi/web、@heroui/react 或 react-dom",
    regex: /from\s+["'](?:@washi\/web|@heroui\/react|react-dom|@gravity-ui\/icons)["']/g,
    onlyFiles: [/^packages\/(?:core|app|mini-app)\/src\//],
  },
  {
    id: "optional-peer-lazy-only",
    message: "可选 peer 铁律：禁止在组件顶层静态导入 katex 或 mermaid（请使用动态 import() 按需加载）",
    regex: /^\s*import\s+(?!type\b)[^;]*\bfrom\s+["'](?:katex|mermaid)["']/g,
    onlyFiles: [/^packages\/web\/src\//],
  },
  {
    id: "no-recharts-in-non-chart-module",
    message: "包体隔离铁律：非图表模块禁止静态导入 recharts（图表组件请放入 Charts.tsx / KpiCard.tsx / DonutChartCard.tsx）",
    regex: /^\s*import\s+(?!type\b)[^;]*\bfrom\s+["']recharts["']/g,
    onlyFiles: [/^packages\/web\/src\/components\//],
    skipFiles: [/Charts\.tsx$/, /KpiCard\.tsx$/, /DonutChartCard\.tsx$/],
  },
];

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, acc);
    else if (EXTS.has(extname(full))) acc.push(full);
  }
  return acc;
}

const findings = [];
for (const root of ROOTS) {
  for (const file of walk(root)) {
    const rel = relative(process.cwd(), file).replace(/\\/g, "/");
    const content = readFileSync(file, "utf8");
    const lines = content.split(/\r?\n/);
    for (const rule of RULES) {
      if (rule.skipFiles?.some((r) => r.test(rel))) continue;
      if (rule.onlyFiles && !rule.onlyFiles.some((r) => r.test(rel))) continue;
      lines.forEach((line, idx) => {
        if (line.includes("washi-ignore")) return;
        const matches = line.match(rule.regex);
        if (matches) {
          findings.push({
            file: rel,
            line: idx + 1,
            rule: rule.id,
            match: matches[0],
            message: rule.message,
          });
        }
      });
    }
  }
}

if (findings.length > 0) {
  console.error(`Washi check failed with ${findings.length} issue(s):`);
  for (const f of findings) {
    console.error(`  ${f.file}:${f.line} [${f.rule}] "${f.match}" — ${f.message}`);
  }
  process.exit(1);
}

console.log(`Washi check passed across ${ROOTS.join(", ")} (0 drift issues, Route B isolation verified).`);
