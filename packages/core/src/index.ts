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
  mainNav: string;
  inspector: string;
  closeDrawer: string;
  actionMenu: string;
  helpful: string;
  needsWork: string;
  inputLabel: string;
  outputLabel: string;
  running: string;
  edit: string;
  save: string;
  saving: string;
  prevStep: string;
  nextStep: string;
  submitAll: string;
  errorBoundaryTitle: string;
  errorBoundaryDesc: string;
  errorDetails: string;
  clearFilters: string;
  startVoice: string;
  stopVoice: string;
  openMenu: string;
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
    mainNav: "主导航",
    inspector: "检查器",
    closeDrawer: "关闭面板",
    actionMenu: "操作菜单",
    helpful: "有帮助",
    needsWork: "需改进",
    inputLabel: "输入",
    outputLabel: "结果",
    running: "运行中",
    edit: "编辑",
    save: "保存",
    saving: "保存中…",
    prevStep: "上一题",
    nextStep: "下一题",
    submitAll: "提交全部",
    errorBoundaryTitle: "该区域渲染遇到异常",
    errorBoundaryDesc: "组件发生意外错误，其余页面不受影响，可尝试重新渲染。",
    errorDetails: "查看错误详情",
    clearFilters: "清空筛选",
    startVoice: "开始语音输入",
    stopVoice: "停止录音",
    openMenu: "展开更多操作",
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
    mainNav: "主導覽",
    inspector: "檢查器",
    closeDrawer: "關閉面板",
    actionMenu: "操作選單",
    helpful: "有幫助",
    needsWork: "需改進",
    inputLabel: "輸入",
    outputLabel: "結果",
    running: "執行中",
    edit: "編輯",
    save: "儲存",
    saving: "儲存中…",
    prevStep: "上一題",
    nextStep: "下一題",
    submitAll: "送出全部",
    errorBoundaryTitle: "此區域渲染發生異常",
    errorBoundaryDesc: "元件發生非預期錯誤，其餘頁面不受影響，可嘗試重新渲染。",
    errorDetails: "檢視錯誤詳情",
    clearFilters: "清除篩選",
    startVoice: "開始語音輸入",
    stopVoice: "停止錄音",
    openMenu: "展開更多操作",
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
    mainNav: "Primary navigation",
    inspector: "Inspector",
    closeDrawer: "Close panel",
    actionMenu: "Actions",
    helpful: "Helpful",
    needsWork: "Needs improvement",
    inputLabel: "Input",
    outputLabel: "Output",
    running: "Running",
    edit: "Edit",
    save: "Save",
    saving: "Saving…",
    prevStep: "Previous",
    nextStep: "Next",
    submitAll: "Submit all",
    errorBoundaryTitle: "Something went wrong in this section",
    errorBoundaryDesc: "An unexpected rendering error occurred. The rest of the app remains unaffected.",
    errorDetails: "View error details",
    clearFilters: "Clear filters",
    startVoice: "Start voice input",
    stopVoice: "Stop recording",
    openMenu: "More actions",
  },
};

export function getWashiMessages(locale: WashiLocale = "zh-CN"): WashiLocaleMessages {
  return WASHI_MESSAGES[locale] ?? WASHI_MESSAGES["zh-CN"];
}

/* ---------- Safe URL Sanitizer (XSS & Protocol-Relative Guard for Markdown links) ---------- */
export function sanitizeHref(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  // Reject ASCII control characters (NUL, CR, LF, tabs, etc.)
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) {
    return null;
  }
  // Reject protocol-relative URLs (//evil.com), backslash variants (\\evil.com), and WHATWG /\evil.com bypass
  if (trimmed.startsWith("//") || trimmed.startsWith("\\") || trimmed.startsWith("/\\")) {
    return null;
  }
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
      if (trimmed === "$$$$") {
        blocks.push({ type: "math", text: "" });
        i++;
        continue;
      }
      const sameLine = trimmed.slice(2);
      if (sameLine.endsWith("$$") && sameLine.length >= 2) {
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

    // Fenced code or mermaid block (preserves fence length for nested 3-backtick blocks inside 4-backticks)
    const fenceMatch = trimmed.match(/^(`{3,})(.*)$/);
    if (fenceMatch) {
      const fence = fenceMatch[1];
      const lang = fenceMatch[2].trim() || "text";
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !new RegExp(`^\\s*${fence}\\s*$`).test(lines[i])) {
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

    // GFM Table (supports single or multi-column tables and GFM 1+ hyphen delimiter cells)
    const isTableSep = (s: string) =>
      /^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$/.test(s) && s.includes("|");
    if (trimmed.includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1])) {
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

    // Blockquote (keeps empty `>` continuation lines inside the same quote)
    if (/^\s*>/.test(line)) {
      const quoteLines: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^\s*>\s?/, ""));
        i++;
      }
      blocks.push({ type: "quote", text: quoteLines.join("\n").trim() });
      continue;
    }

    // Paragraph (terminates before tables, fences, math, headings, lists, quotes, hrs)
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
      !/^\s*>/.test(lines[i]) &&
      !(lines[i].includes("|") && i + 1 < lines.length && isTableSep(lines[i + 1]))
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
  const rawPassed = Object.values(checks).filter(Boolean).length;
  // Passwords shorter than 8 characters can never score higher than Weak (1)
  const score = (
    pwd.length === 0 ? 0 : !checks.length ? 1 : rawPassed
  ) as 0 | 1 | 2 | 3 | 4;
  const labels = getWashiMessages(locale).strengthLabels;
  const tone: WashiTone = score <= 1 ? "danger" : score === 2 ? "warning" : "success";
  return { score, label: labels[score], tone, checks };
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
  /** Vercel AI SDK v4 nested toolInvocation shape */
  toolInvocation?: {
    toolName?: string;
    toolCallId?: string;
    state?: string;
    args?: unknown;
    result?: unknown;
  };
  url?: string;
  title?: string;
}

function safeJson(val: unknown): string | undefined {
  if (val === undefined) return undefined;
  try {
    return JSON.stringify(val, (_k, v) => (typeof v === "bigint" ? v.toString() : v), 2);
  } catch {
    return String(val);
  }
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
        const inv = part.toolInvocation;
        const name = inv?.toolName ?? part.toolName ?? part.type.replace(/^tool-/, "");
        const state = inv?.state ?? part.state;
        const status: "running" | "success" | "error" =
          state === "output-available" || state === "result"
            ? "success"
            : state === "output-error"
              ? "error"
              : "running";
        tools.push({
          id: inv?.toolCallId ?? part.toolCallId ?? `${msg.id}-tool-${idx}`,
          name,
          status,
          input: safeJson(inv ? inv.args : part.input),
          output: safeJson(inv ? inv.result : part.output),
        });
      } else if (part.type === "source-url" && part.url) {
        const safeUrl = sanitizeHref(part.url);
        if (!safeUrl) return;
        let domain = safeUrl;
        try {
          domain = new URL(safeUrl).hostname;
        } catch {}
        sources.push({
          id: `${msg.id}-src-${idx}`,
          title: part.title ?? domain,
          domain,
          url: safeUrl,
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

/* ---------- WCAG 2.1 Color Contrast & Accessible Brand Palette Engine ---------- */
export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export function parseHexColor(hex: string): RgbColor | null {
  const clean = hex.trim().replace(/^#/, "");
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

function rgbToHex({ r, g, b }: RgbColor): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function rgbToHsl({ r, g, b }: RgbColor): { h: number; s: number; l: number } {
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

function hslToRgb(h: number, s: number, l: number): RgbColor {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const hp = ((h % 360) + 360) % 360 / 60;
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

export function getRelativeLuminance(hex: string): number {
  const rgb = parseHexColor(hex);
  if (!rgb) return 0;
  const toLin = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLin(rgb.r) + 0.7152 * toLin(rgb.g) + 0.0722 * toLin(rgb.b);
}

export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = getRelativeLuminance(fgHex);
  const l2 = getRelativeLuminance(bgHex);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return Math.round(ratio * 100) / 100;
}

export interface ContrastEvaluation {
  foreground: string;
  background: string;
  ratio: number;
  aaNormal: boolean;
  aaLarge: boolean;
  aaaNormal: boolean;
  aaaLarge: boolean;
  grade: "AAA" | "AA" | "AA-Large" | "Fail";
}

export function evaluateContrast(fgHex: string, bgHex: string): ContrastEvaluation {
  const ratio = getContrastRatio(fgHex, bgHex);
  const aaNormal = ratio >= 4.5;
  const aaLarge = ratio >= 3.0;
  const aaaNormal = ratio >= 7.0;
  const aaaLarge = ratio >= 4.5;
  const grade = aaaNormal ? "AAA" : aaNormal ? "AA" : aaLarge ? "AA-Large" : "Fail";
  return {
    foreground: fgHex.toUpperCase(),
    background: bgHex.toUpperCase(),
    ratio,
    aaNormal,
    aaLarge,
    aaaNormal,
    aaaLarge,
    grade,
  };
}

const WHITE_HEX = rgbToHex({ r: 255, g: 255, b: 255 });
const DARK_INK_HEX = rgbToHex({ r: 17, g: 18, b: 20 });
const LIGHT_INK_HEX = rgbToHex({ r: 244, g: 245, b: 247 });
const DARK_SURFACE_HEX = rgbToHex({ r: 19, g: 20, b: 24 });

export function adjustHexLightnessForContrast(
  hex: string,
  againstBgHex: string,
  minRatio = 4.5,
  preferDirection?: "darker" | "lighter"
): string {
  const rgb = parseHexColor(hex);
  if (!rgb) return hex;
  if (getContrastRatio(hex, againstBgHex) >= minRatio) return rgbToHex(rgb);

  const { h, s, l } = rgbToHsl(rgb);
  const bgLum = getRelativeLuminance(againstBgHex);
  const dir = preferDirection ?? (bgLum > 0.5 ? "darker" : "lighter");
  const step = dir === "darker" ? -0.01 : 0.01;

  let curL = l;
  for (let i = 0; i < 100; i++) {
    curL = Math.max(0.03, Math.min(0.97, curL + step));
    const candidate = rgbToHex(hslToRgb(h, s, curL));
    if (getContrastRatio(candidate, againstBgHex) >= minRatio) {
      return candidate;
    }
  }
  return dir === "darker" ? DARK_INK_HEX : LIGHT_INK_HEX;
}

export interface AccessibleBrandPalette {
  name: string;
  inputHex: string;
  light: {
    accent: string;
    accentHover: string;
    accentFg: string;
    accentSoft: string;
    accentSoftFg: string;
    focus: string;
    buttonContrast: number;
    linkContrast: number;
  };
  dark: {
    accent: string;
    accentHover: string;
    accentFg: string;
    accentSoft: string;
    accentSoftFg: string;
    focus: string;
    buttonContrast: number;
    linkContrast: number;
  };
  css: string;
}

export function generateAccessibleBrandPalette(
  brandHex: string,
  paletteName = "brand"
): AccessibleBrandPalette {
  const safeName = paletteName.replace(/[^a-zA-Z0-9_-]/g, "") || "brand";
  const parsed = parseHexColor(brandHex) ?? { r: 0, g: 102, b: 255 };
  const baseHex = rgbToHex(parsed);
  const { h, s, l } = rgbToHsl(parsed);

  const lightAccent = adjustHexLightnessForContrast(baseHex, WHITE_HEX, 4.6, "darker");
  const lightRgb = parseHexColor(lightAccent)!;
  const lightHsl = rgbToHsl(lightRgb);
  const lightHover = rgbToHex(hslToRgb(lightHsl.h, lightHsl.s, Math.max(0.12, lightHsl.l - 0.06)));
  const lightSoftFg = adjustHexLightnessForContrast(lightHover, WHITE_HEX, 5.2, "darker");

  const darkAccent = adjustHexLightnessForContrast(
    rgbToHex(hslToRgb(h, Math.min(0.95, s + 0.04), Math.min(0.56, Math.max(0.42, l)))),
    WHITE_HEX,
    4.6,
    "darker"
  );
  const darkRgb = parseHexColor(darkAccent)!;
  const darkHsl = rgbToHsl(darkRgb);
  const darkHover = adjustHexLightnessForContrast(
    rgbToHex(hslToRgb(darkHsl.h, darkHsl.s, Math.max(0.14, darkHsl.l - 0.05))),
    WHITE_HEX,
    4.6,
    "darker"
  );
  const darkSoftFg = adjustHexLightnessForContrast(
    rgbToHex(hslToRgb(h, Math.min(0.95, s), 0.74)),
    DARK_SURFACE_HEX,
    7.0,
    "lighter"
  );

  const lightSoft = `rgba(${lightRgb.r}, ${lightRgb.g}, ${lightRgb.b}, 0.085)`;
  const darkSoft = `rgba(${darkRgb.r}, ${darkRgb.g}, ${darkRgb.b}, 0.16)`;

  const css = `[data-palette="${safeName}"] {
  --w-accent: ${lightAccent};
  --w-accent-hover: ${lightHover};
  --w-accent-fg: ${WHITE_HEX};
  --w-accent-soft: ${lightSoft};
  --w-accent-soft-fg: ${lightSoftFg};
  --w-focus: ${lightAccent};
}

[data-theme="dark"][data-palette="${safeName}"],
.dark[data-palette="${safeName}"],
[data-theme="dark"] [data-palette="${safeName}"],
.dark [data-palette="${safeName}"] {
  --w-accent: ${darkAccent};
  --w-accent-hover: ${darkHover};
  --w-accent-fg: ${WHITE_HEX};
  --w-accent-soft: ${darkSoft};
  --w-accent-soft-fg: ${darkSoftFg};
  --w-focus: ${darkAccent};
}`;

  return {
    name: safeName,
    inputHex: baseHex,
    light: {
      accent: lightAccent,
      accentHover: lightHover,
      accentFg: WHITE_HEX,
      accentSoft: lightSoft,
      accentSoftFg: lightSoftFg,
      focus: lightAccent,
      buttonContrast: getContrastRatio(WHITE_HEX, lightAccent),
      linkContrast: getContrastRatio(lightSoftFg, WHITE_HEX),
    },
    dark: {
      accent: darkAccent,
      accentHover: darkHover,
      accentFg: WHITE_HEX,
      accentSoft: darkSoft,
      accentSoftFg: darkSoftFg,
      focus: darkAccent,
      buttonContrast: getContrastRatio(WHITE_HEX, darkAccent),
      linkContrast: getContrastRatio(darkSoftFg, DARK_SURFACE_HEX),
    },
    css,
  };
}
