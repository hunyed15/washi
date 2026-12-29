/**
 * @washi/core — Zero-DOM pure TypeScript logic, contracts, i18n, QR encoder,
 * markdown parser, and AI SDK protocol adapters shared across
 * @washi/web, @washi/pc, @washi/app, and @washi/mini-app.
 */
import { encode } from "uqr";

export type WashiPlatform = "web" | "pc" | "app" | "mini-app";
export type WashiTone = "neutral" | "accent" | "success" | "warning" | "danger";
export type WashiSize = "xs" | "sm" | "md" | "lg";
export type WashiLocale = "zh-CN" | "zh-TW" | "en-US";

/* ---------- Cross-Platform i18n Dictionary ---------- */
export interface WashiLocaleMessages {
  copy: string;
  copied: string;
  cancel: string;
  confirm: string;
  skip: string;
  recommended: string;
  send: string;
  columns: string;
  searchPlaceholder: string;
  emptyData: string;
  noMatches: string;
  regenerate: string;
  scrollToBottom: string;
  clearSelection: string;
  done: string;
  contextDetail: string;
  compactHistory: string;
  today: string;
  last7Days: string;
  thisMonth: string;
  thisQuarter: string;
  strengthLabels: [string, string, string, string, string];
  // Enterprise B-end & accessibility messages
  query: string;
  reset: string;
  loading: string;
  retry: string;
  loadFailed: string;
  clearSearch: string;
  noMatchPrefix: string;
  advancedFilters: string;
  collapseFilters: string;
  prevPage: string;
  nextPage: string;
  perPageSuffix: string;
  jumpToPrefix: string;
  pageUnit: string;
  pageSizeAria: string;
  jumpPageAria: string;
  selectedCountPrefix: string;
  selectedCountSuffix: string;
  selectPlaceholder: string;
  passwordPlaceholder: string;
  showPassword: string;
  hidePassword: string;
  commandPlaceholder: string;
  commandListLabel: string;
  commandHint: string;
  close: string;
}

export const WASHI_MESSAGES: Record<WashiLocale, WashiLocaleMessages> = {
  "zh-CN": {
    copy: "复制",
    copied: "已复制",
    cancel: "取消",
    confirm: "确认执行",
    skip: "暂不写入",
    recommended: "推荐",
    send: "发送",
    columns: "列显示",
    searchPlaceholder: "搜索记录…",
    emptyData: "暂无匹配数据",
    noMatches: "没有匹配的结果",
    regenerate: "重新生成",
    scrollToBottom: "回到底部",
    clearSelection: "清空选择",
    done: "完成",
    contextDetail: "上下文窗口明细",
    compactHistory: "压缩早期历史记录",
    today: "今天",
    last7Days: "近 7 天",
    thisMonth: "本月",
    thisQuarter: "本季度",
    strengthLabels: ["未输入", "较弱", "中等", "较强", "高强度"],
    query: "查询",
    reset: "重置",
    loading: "加载中…",
    retry: "重新加载",
    loadFailed: "数据加载失败",
    clearSearch: "清空搜索条件",
    noMatchPrefix: "未找到匹配",
    advancedFilters: "高级筛选",
    collapseFilters: "收起筛选",
    prevPage: "上一页",
    nextPage: "下一页",
    perPageSuffix: "条/页",
    jumpToPrefix: "跳至",
    pageUnit: "页",
    pageSizeAria: "每页显示条数",
    jumpPageAria: "跳转页码",
    selectedCountPrefix: "已选中",
    selectedCountSuffix: "项",
    selectPlaceholder: "选择或搜索标签…",
    passwordPlaceholder: "输入安全密码…",
    showPassword: "显示密码",
    hidePassword: "隐藏密码",
    commandPlaceholder: "输入命令或搜索…",
    commandListLabel: "命令列表",
    commandHint: "↑↓ 选择 · Enter 执行",
    close: "关闭",
  },
  "zh-TW": {
    copy: "複製",
    copied: "已複製",
    cancel: "取消",
    confirm: "確認執行",
    skip: "暫不寫入",
    recommended: "推薦",
    send: "傳送",
    columns: "欄位顯示",
    searchPlaceholder: "搜尋記錄…",
    emptyData: "暫無符合資料",
    noMatches: "沒有符合的結果",
    regenerate: "重新產生",
    scrollToBottom: "回到底部",
    clearSelection: "清除選取",
    done: "完成",
    contextDetail: "上下文視窗明細",
    compactHistory: "壓縮早期歷史記錄",
    today: "今天",
    last7Days: "近 7 天",
    thisMonth: "本月",
    thisQuarter: "本季度",
    strengthLabels: ["未輸入", "較弱", "中等", "較強", "高強度"],
    query: "查詢",
    reset: "重設",
    loading: "載入中…",
    retry: "重新載入",
    loadFailed: "資料載入失敗",
    clearSearch: "清除搜尋條件",
    noMatchPrefix: "找不到符合項目",
    advancedFilters: "進階篩選",
    collapseFilters: "收合篩選",
    prevPage: "上一頁",
    nextPage: "下一頁",
    perPageSuffix: "筆/頁",
    jumpToPrefix: "跳至",
    pageUnit: "頁",
    pageSizeAria: "每頁顯示筆數",
    jumpPageAria: "跳轉頁碼",
    selectedCountPrefix: "已選取",
    selectedCountSuffix: "項",
    selectPlaceholder: "選擇或搜尋標籤…",
    passwordPlaceholder: "輸入安全密碼…",
    showPassword: "顯示密碼",
    hidePassword: "隱藏密碼",
    commandPlaceholder: "輸入指令或搜尋…",
    commandListLabel: "指令清單",
    commandHint: "↑↓ 選擇 · Enter 執行",
    close: "關閉",
  },
  "en-US": {
    copy: "Copy",
    copied: "Copied",
    cancel: "Cancel",
    confirm: "Confirm",
    skip: "Skip",
    recommended: "Recommended",
    send: "Send",
    columns: "Columns",
    searchPlaceholder: "Search records…",
    emptyData: "No matching records",
    noMatches: "No matching results",
    regenerate: "Regenerate",
    scrollToBottom: "Back to bottom",
    clearSelection: "Clear selection",
    done: "Done",
    contextDetail: "Context window breakdown",
    compactHistory: "Compact earlier history",
    today: "Today",
    last7Days: "Last 7 days",
    thisMonth: "This month",
    thisQuarter: "This quarter",
    strengthLabels: ["Empty", "Weak", "Fair", "Strong", "Very strong"],
    query: "Search",
    reset: "Reset",
    loading: "Loading…",
    retry: "Retry",
    loadFailed: "Failed to load data",
    clearSearch: "Clear search",
    noMatchPrefix: "No results for",
    advancedFilters: "More filters",
    collapseFilters: "Less filters",
    prevPage: "Previous",
    nextPage: "Next",
    perPageSuffix: "/ page",
    jumpToPrefix: "Go to",
    pageUnit: "",
    pageSizeAria: "Rows per page",
    jumpPageAria: "Jump to page",
    selectedCountPrefix: "Selected",
    selectedCountSuffix: "items",
    selectPlaceholder: "Select or search…",
    passwordPlaceholder: "Enter password…",
    showPassword: "Show password",
    hidePassword: "Hide password",
    commandPlaceholder: "Type a command or search…",
    commandListLabel: "Commands",
    commandHint: "↑↓ Navigate · Enter Select",
    close: "Close",
  },
};

export function getWashiMessages(locale: WashiLocale = "zh-CN"): WashiLocaleMessages {
  return WASHI_MESSAGES[locale] ?? WASHI_MESSAGES["zh-CN"];
}

/* ---------- Safe URL Sanitizer (XSS guard for Markdown links) ---------- */
export function sanitizeHref(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/") || trimmed.startsWith("#") || trimmed.startsWith("./")) {
    return trimmed;
  }
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("https://") ||
    lower.startsWith("http://") ||
    lower.startsWith("mailto:")
  ) {
    return trimmed;
  }
  return null;
}

/* ---------- Streaming Markdown & Table/Math/Mermaid Block Parser ---------- */
export interface ParsedMarkdownBlock {
  type: "paragraph" | "heading" | "list" | "quote" | "code" | "mermaid" | "math" | "table" | "hr";
  level?: number;
  language?: string;
  ordered?: boolean;
  text: string;
  items?: string[];
  headers?: string[];
  rows?: string[][];
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

export function parseMarkdownBlocks(markdown: string): ParsedMarkdownBlock[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: ParsedMarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: "hr", text: "" });
      i++;
      continue;
    }

    // Display math block $$ ... $$
    if (trimmed.startsWith("$$")) {
      const sameLine = trimmed.slice(2);
      if (sameLine.endsWith("$$") && sameLine.length > 2) {
        blocks.push({ type: "math", text: sameLine.slice(0, -2).trim() });
        i++;
        continue;
      }
      const mathLines: string[] = [];
      if (sameLine.trim()) mathLines.push(sameLine.trim());
      i++;
      while (i < lines.length && !lines[i].trimEnd().endsWith("$$")) {
        mathLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) {
        const closing = lines[i].trimEnd().slice(0, -2).trim();
        if (closing) mathLines.push(closing);
        i++;
      }
      blocks.push({ type: "math", text: mathLines.join("\n").trim() });
      continue;
    }

    // Fenced code or mermaid block (tolerant of unclosed streaming fence)
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim() || "text";
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trimStart().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push({
        type: lang.toLowerCase() === "mermaid" ? "mermaid" : "code",
        language: lang,
        text: codeLines.join("\n"),
      });
      continue;
    }

    // GFM Table
    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(lines[i + 1])
    ) {
      const headers = splitTableRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      blocks.push({ type: "table", text: "", headers, rows });
      continue;
    }

    // Headings h1-h6
    const hMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (hMatch) {
      blocks.push({ type: "heading", level: hMatch[1].length, text: hMatch[2] });
      i++;
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
        i++;
      }
      blocks.push({ type: "list", ordered: true, text: "", items });
      continue;
    }

    // Unordered list
    if (/^\s*[-*+]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*+]\s+/, ""));
        i++;
      }
      blocks.push({ type: "list", ordered: false, text: "", items });
      continue;
    }

    // Blockquote
    if (line.trimStart().startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trimStart().startsWith("> ")) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ""));
        i++;
      }
      blocks.push({ type: "quote", text: quoteLines.join(" ") });
      continue;
    }

    // Paragraph
    const paraLines: string[] = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trimStart().startsWith("```") &&
      !lines[i].trimStart().startsWith("$$") &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim()) &&
      !/^(#{1,6})\s+/.test(lines[i]) &&
      !/^\s*([-*+]|\d+\.)\s+/.test(lines[i]) &&
      !lines[i].trimStart().startsWith("> ")
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    blocks.push({ type: "paragraph", text: paraLines.join(" ") });
  }

  return blocks;
}

/* ---------- Password Strength Evaluator ---------- */
export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  tone: WashiTone;
  checks: {
    length: boolean;
    upper: boolean;
    number: boolean;
    symbol: boolean;
  };
}

export function evaluatePasswordStrength(
  pwd: string,
  locale: WashiLocale = "zh-CN"
): PasswordStrength {
  const checks = {
    length: pwd.length >= 8,
    upper: /[A-Z]/.test(pwd),
    number: /\d/.test(pwd),
    symbol: /[^A-Za-z0-9]/.test(pwd),
  };
  const passed = Object.values(checks).filter(Boolean).length as 0 | 1 | 2 | 3 | 4;
  const labels = getWashiMessages(locale).strengthLabels;
  const tone: WashiTone = passed <= 1 ? "danger" : passed === 2 ? "warning" : "success";
  return { score: passed, label: labels[passed], tone, checks };
}

/* ---------- Date Preset Helper (Real System Clock by Default) ---------- */
export type DatePresetKey = "today" | "7d" | "month" | "quarter";

function toIso(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getDatePresetRange(
  preset: DatePresetKey,
  anchor: Date = new Date()
): { start: string; end: string } {
  const end = new Date(anchor.getTime());
  const start = new Date(anchor.getTime());
  if (preset === "7d") {
    start.setDate(start.getDate() - 6);
  } else if (preset === "month") {
    start.setDate(1);
  } else if (preset === "quarter") {
    const qStartMonth = Math.floor(start.getMonth() / 3) * 3;
    start.setMonth(qStartMonth, 1);
  }
  return { start: toIso(start), end: toIso(end) };
}

/* ---------- Table, Timer & Quota Engines ---------- */
export function sortAndFilterRows<T>(
  rows: T[],
  query: string,
  sortKey: string | null,
  sortDir: "asc" | "desc",
  searchFilter?: (row: T, q: string) => boolean,
  getSortValue?: (row: T, key: string) => string | number
): T[] {
  let list = rows;
  if (query.trim() && searchFilter) {
    const q = query.trim().toLowerCase();
    list = list.filter((r) => searchFilter(r, q));
  }
  if (sortKey && getSortValue) {
    list = [...list].sort((a, b) => {
      const av = getSortValue(a, sortKey);
      const bv = getSortValue(b, sortKey);
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return sortDir === "asc" ? cmp : -cmp;
    });
  }
  return list;
}

export function formatDurationTimer(sec: number): string {
  const safe = Math.floor(Math.max(0, sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function computeQuotaPercent(used: number, limit: number): number {
  return Math.min(100, Math.round((Math.max(0, used) / Math.max(1, limit)) * 100));
}

/* ---------- Real ISO-18004 Scannable QR Matrix Encoder (via uqr) ---------- */
export function generateQrMatrix(
  value: string,
  ecc: "L" | "M" | "Q" | "H" = "M"
): boolean[][] {
  const safeValue = value.trim() || "https://washi.ui";
  const result = encode(safeValue, { ecc });
  return result.data;
}

/* ---------- Vercel AI SDK UIMessage Protocol Adapter ---------- */
export interface AiSdkLikePart {
  type: string;
  text?: string;
  reasoning?: string;
  toolName?: string;
  toolCallId?: string;
  state?: string;
  input?: unknown;
  output?: unknown;
  url?: string;
  title?: string;
}

export interface AiSdkLikeMessage {
  id: string;
  role: "user" | "assistant" | "system";
  parts?: AiSdkLikePart[];
  content?: string;
}

export interface NormalizedWashiMessage {
  id: string;
  role: "user" | "assistant" | "system";
  text: string;
  reasoning: string[];
  tools: Array<{
    id: string;
    name: string;
    status: "running" | "success" | "error";
    input?: string;
    output?: string;
  }>;
  sources: Array<{ id: string; title: string; domain: string; url: string }>;
}

export function fromAiSdkMessage(msg: AiSdkLikeMessage): NormalizedWashiMessage {
  const textParts: string[] = [];
  const reasoning: string[] = [];
  const tools: NormalizedWashiMessage["tools"] = [];
  const sources: NormalizedWashiMessage["sources"] = [];

  if (Array.isArray(msg.parts) && msg.parts.length > 0) {
    msg.parts.forEach((part, idx) => {
      if (part.type === "text" && part.text) {
        textParts.push(part.text);
      } else if (part.type === "reasoning" && (part.text || part.reasoning)) {
        reasoning.push(part.text ?? part.reasoning ?? "");
      } else if (part.type === "tool-invocation" || part.type.startsWith("tool-")) {
        const name = part.toolName ?? part.type.replace(/^tool-/, "");
        const status: "running" | "success" | "error" =
          part.state === "output-available" || part.state === "result"
            ? "success"
            : part.state === "output-error"
              ? "error"
              : "running";
        tools.push({
          id: part.toolCallId ?? `${msg.id}-tool-${idx}`,
          name,
          status,
          input: part.input !== undefined ? JSON.stringify(part.input, null, 2) : undefined,
          output: part.output !== undefined ? JSON.stringify(part.output, null, 2) : undefined,
        });
      } else if (part.type === "source-url" && part.url) {
        let domain = part.url;
        try {
          domain = new URL(part.url).hostname;
        } catch {}
        sources.push({
          id: `${msg.id}-src-${idx}`,
          title: part.title ?? domain,
          domain,
          url: part.url,
        });
      }
    });
  } else if (msg.content) {
    textParts.push(msg.content);
  }

  return {
    id: msg.id,
    role: msg.role,
    text: textParts.join("\n\n"),
    reasoning,
    tools,
    sources,
  };
}

/* ---------- Lightweight SSE Line Parser (Zero-DOM, cross-platform) ---------- */
export interface SseEvent {
  event: string;
  data: string;
}

export function parseSseChunk(
  buffer: string
): { events: SseEvent[]; rest: string } {
  const normalized = buffer.replace(/\r\n/g, "\n");
  const frames = normalized.split("\n\n");
  const rest = frames.pop() ?? "";
  const events: SseEvent[] = [];

  for (const frame of frames) {
    if (!frame.trim()) continue;
    let event = "message";
    const dataLines: string[] = [];
    for (const line of frame.split("\n")) {
      if (line.startsWith("event:")) {
        event = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trimStart());
      }
    }
    if (dataLines.length > 0) {
      events.push({ event, data: dataLines.join("\n") });
    }
  }

  return { events, rest };
}
