"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { Check, Code, Copy } from "@gravity-ui/icons";
import type { HighlighterCore, LanguageRegistration, ThemedToken } from "shiki/core";
import { cn } from "../utils";
import { useIsDarkMode, useWashi } from "./WashiProvider";

export interface CodeBlockProps {
  code: string;
  language?: string;
  filename?: string;
  showLineNumbers?: boolean;
  maxHeightClass?: string;
  /** Override syntax highlight theme; defaults to "auto" (respects nearest [data-theme] ancestor or global theme) */
  theme?: "auto" | "light" | "dark";
  className?: string;
}

const TOKEN_RE =
  /(\/\/.*$|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:import|export|from|const|let|var|function|return|type|interface|extends|async|await|if|else|for|while|switch|case|default|true|false|null|undefined|as|new)\b|\b\d+(?:\.\d+)?\b|<\/?[A-Z][A-Za-z0-9.]*)/;

function highlightFallbackLine(line: string) {
  if (!line) return " ";
  const parts = line.split(new RegExp(TOKEN_RE.source, "g"));
  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith("//") || part.startsWith("/*")) {
      return (
        <span key={idx} className="text-fg-muted italic">
          {part}
        </span>
      );
    }
    if (
      (part.startsWith('"') && part.endsWith('"')) ||
      (part.startsWith("'") && part.endsWith("'")) ||
      (part.startsWith("`") && part.endsWith("`"))
    ) {
      return (
        <span key={idx} className="text-success-fg">
          {part}
        </span>
      );
    }
    if (part.startsWith("<")) {
      return (
        <span key={idx} className="text-accent">
          {part}
        </span>
      );
    }
    if (/^\d+(?:\.\d+)?$/.test(part)) {
      return (
        <span key={idx} className="text-warning-fg">
          {part}
        </span>
      );
    }
    if (
      /^(?:import|export|from|const|let|var|function|return|type|interface|extends|async|await|if|else|for|while|switch|case|default|true|false|null|undefined|as|new)$/.test(
        part
      )
    ) {
      return (
        <span key={idx} className="font-medium text-accent-soft-fg">
          {part}
        </span>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

type FineLangKey =
  | "typescript"
  | "tsx"
  | "javascript"
  | "jsx"
  | "json"
  | "css"
  | "html"
  | "bash"
  | "python"
  | "sql"
  | "yaml"
  | "markdown";

const LANG_LOADERS: Record<FineLangKey, () => Promise<{ default: LanguageRegistration[] }>> = {
  typescript: () => import("shiki/langs/typescript.mjs"),
  tsx: () => import("shiki/langs/tsx.mjs"),
  javascript: () => import("shiki/langs/javascript.mjs"),
  jsx: () => import("shiki/langs/jsx.mjs"),
  json: () => import("shiki/langs/json.mjs"),
  css: () => import("shiki/langs/css.mjs"),
  html: () => import("shiki/langs/html.mjs"),
  bash: () => import("shiki/langs/bash.mjs"),
  python: () => import("shiki/langs/python.mjs"),
  sql: () => import("shiki/langs/sql.mjs"),
  yaml: () => import("shiki/langs/yaml.mjs"),
  markdown: () => import("shiki/langs/markdown.mjs"),
};

function normalizeLang(lang: string): FineLangKey | null {
  const lower = lang.trim().toLowerCase();
  if (lower === "ts" || lower === "typescript") return "typescript";
  if (lower === "tsx") return "tsx";
  if (lower === "js" || lower === "javascript") return "javascript";
  if (lower === "jsx") return "jsx";
  if (lower === "json") return "json";
  if (lower === "css" || lower === "wxss") return "css";
  if (lower === "html" || lower === "wxml") return "html";
  if (lower === "bash" || lower === "sh" || lower === "shell" || lower === "zsh") return "bash";
  if (lower === "py" || lower === "python") return "python";
  if (lower === "sql") return "sql";
  if (lower === "yaml" || lower === "yml") return "yaml";
  if (lower === "md" || lower === "markdown") return "markdown";
  return null;
}

let highlighterPromise: Promise<HighlighterCore> | null = null;
const loadedLangs = new Set<FineLangKey>();
const loadingLangPromises = new Map<FineLangKey, Promise<void>>();

async function getFineHighlighter(lang: FineLangKey): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = Promise.all([
      import("shiki/core"),
      import("shiki/engine/javascript"),
      import("shiki/themes/github-light-default.mjs"),
      import("shiki/themes/github-dark-default.mjs"),
    ])
      .then(([{ createHighlighterCore }, { createJavaScriptRegexEngine }, light, dark]) =>
        createHighlighterCore({
          themes: [light.default, dark.default],
          langs: [],
          engine: createJavaScriptRegexEngine(),
        })
      )
      .catch((err) => {
        highlighterPromise = null;
        throw err;
      });
  }
  const hl = await highlighterPromise;
  if (!loadedLangs.has(lang)) {
    let pending = loadingLangPromises.get(lang);
    if (!pending) {
      pending = LANG_LOADERS[lang]()
        .then((mod) => hl.loadLanguage(mod.default))
        .then(() => {
          loadedLangs.add(lang);
        })
        .finally(() => {
          loadingLangPromises.delete(lang);
        });
      loadingLangPromises.set(lang, pending);
    }
    await pending;
  }
  return hl;
}

export function CodeBlock({
  code,
  language = "tsx",
  filename,
  showLineNumbers = true,
  maxHeightClass,
  theme = "auto",
  className,
}: CodeBlockProps) {
  const { messages } = useWashi();
  const globalDark = useIsDarkMode();
  const rootRef = useRef<HTMLDivElement>(null);
  const [scopedDark, setScopedDark] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const [shikiLines, setShikiLines] = useState<ThemedToken[][] | null>(null);
  const cleanCode = code.replace(/\n$/, "");
  const lines = cleanCode.split("\n");

  useEffect(() => {
    const el = rootRef.current;
    if (!el || theme !== "auto") {
      setScopedDark(null);
      return;
    }
    const themedAncestor = el.closest<HTMLElement>("[data-theme], .dark, .light");
    if (!themedAncestor) {
      setScopedDark(null);
      return;
    }
    const attr = themedAncestor.getAttribute("data-theme");
    if (attr === "dark" || themedAncestor.classList.contains("dark")) {
      setScopedDark(true);
    } else if (attr === "light" || themedAncestor.classList.contains("light")) {
      setScopedDark(false);
    } else {
      setScopedDark(null);
    }
  }, [theme, globalDark]);

  const isDark = theme === "dark" ? true : theme === "light" ? false : (scopedDark ?? globalDark);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const lang = normalizeLang(language);
    if (!lang || typeof window === "undefined") {
      setShikiLines(null);
      return;
    }

    let cancelled = false;

    getFineHighlighter(lang)
      .then((hl) => {
        if (cancelled) return;
        const res = hl.codeToTokens(cleanCode, {
          lang,
          theme: isDark ? "github-dark-default" : "github-light-default",
        });
        setShikiLines(res.tokens);
      })
      .catch(() => {
        if (!cancelled) setShikiLines(null);
      });

    return () => {
      cancelled = true;
    };
  }, [cleanCode, language, isDark]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(code);
      setCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div ref={rootRef} className={cn("w-paper overflow-hidden rounded-[var(--w-radius-lg)]", className)}>
      <div className="flex items-center justify-between border-b border-separator bg-surface-muted/50 px-3.5 py-2">
        <div className="flex items-center gap-2 text-[12px]">
          <Code className="size-3.5 text-fg-muted" />
          {filename && <span className="font-mono font-medium text-fg">{filename}</span>}
          <span className="rounded-[var(--w-radius-sm)] bg-fill px-1.5 py-0.5 font-mono text-[11px] text-fg-muted">
            {language}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={messages.copy}
          className="inline-flex cursor-pointer items-center gap-1 rounded-[var(--w-radius-md)] px-2 py-1 text-[11.5px] font-medium text-fg-secondary transition-colors hover:bg-fill hover:text-fg"
        >
          {copied ? <Check className="size-3.5 text-success-fg" /> : <Copy className="size-3.5" />}
          <span>{copied ? messages.copied : messages.copy}</span>
        </button>
      </div>

      <div
        className={cn(
          "overflow-x-auto bg-surface p-3.5 font-mono text-[12.5px] leading-[20px]",
          maxHeightClass
        )}
      >
        {shikiLines
          ? shikiLines.map((toks, i) => (
              <div key={i} className="flex gap-4 whitespace-pre">
                {showLineNumbers && (
                  <span className="w-num w-5 shrink-0 text-right text-fg-muted select-none">
                    {i + 1}
                  </span>
                )}
                <span>
                  {toks.length === 0
                    ? " "
                    : toks.map((t, ti) => (
                        <span
                          key={ti}
                          style={{
                            color: t.color,
                            fontStyle: t.fontStyle && t.fontStyle & 1 ? "italic" : undefined,
                            fontWeight: t.fontStyle && t.fontStyle & 2 ? 600 : undefined,
                          }}
                        >
                          {t.content}
                        </span>
                      ))}
                </span>
              </div>
            ))
          : lines.map((line, i) => (
              <div key={i} className="flex gap-4 whitespace-pre">
                {showLineNumbers && (
                  <span className="w-num w-5 shrink-0 text-right text-fg-muted select-none">
                    {i + 1}
                  </span>
                )}
                <span className="text-fg">{highlightFallbackLine(line)}</span>
              </div>
            ))}
      </div>
    </div>
  );
}

export interface DiffLine {
  type: "context" | "added" | "removed";
  content: string;
  oldLine?: number;
  newLine?: number;
}

export interface DiffViewerProps {
  filename: string;
  lines: DiffLine[];
  additions?: number;
  deletions?: number;
  className?: string;
}

export function DiffViewer({
  filename,
  lines,
  additions,
  deletions,
  className,
}: DiffViewerProps) {
  const addCount = additions ?? lines.filter((l) => l.type === "added").length;
  const delCount = deletions ?? lines.filter((l) => l.type === "removed").length;

  return (
    <div className={cn("w-paper overflow-hidden rounded-[var(--w-radius-lg)]", className)}>
      <div className="flex items-center justify-between border-b border-separator bg-surface-muted/50 px-3.5 py-2">
        <span className="font-mono text-[12.5px] font-medium text-fg">{filename}</span>
        <div className="w-num flex items-center gap-2 font-mono text-[11.5px] font-medium">
          <span className="text-success-fg">+{addCount}</span>
          <span className="text-danger-fg">-{delCount}</span>
        </div>
      </div>

      <div className="overflow-x-auto bg-surface py-1.5 font-mono text-[12px] leading-[20px]">
        {lines.map((line, idx) => (
          <div
            key={idx}
            className={cn(
              "flex items-baseline gap-3 px-3.5 whitespace-pre",
              line.type === "added" && "bg-success-soft/75 text-fg",
              line.type === "removed" && "bg-danger-soft/75 text-fg",
              line.type === "context" && "text-fg-secondary"
            )}
          >
            <span className="w-num w-5 shrink-0 text-right text-[11px] text-fg-muted/65 select-none">
              {line.oldLine ?? ""}
            </span>
            <span className="w-num w-5 shrink-0 text-right text-[11px] text-fg-muted/65 select-none">
              {line.newLine ?? ""}
            </span>
            <span
              className={cn(
                "w-3 shrink-0 font-semibold select-none",
                line.type === "added" && "text-success-fg",
                line.type === "removed" && "text-danger-fg"
              )}
            >
              {line.type === "added" ? "+" : line.type === "removed" ? "-" : " "}
            </span>
            <span className="flex-1">{line.content}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
