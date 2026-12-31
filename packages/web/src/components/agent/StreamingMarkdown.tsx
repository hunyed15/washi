"use client";

import { Fragment, useEffect, useId, useMemo, useState } from "react";
import { CodeFork, Globe, Xmark } from "@gravity-ui/icons";
import { parseMarkdownBlocks, sanitizeHref } from "@washi/core";
import { cn } from "../../utils";
import { CodeBlock } from "../CodeBlock";
import { useIsDarkMode, useWashi } from "../WashiProvider";
import type { SourceItem } from "./types";

type KatexApi = {
  renderToString: (
    tex: string,
    opts?: { displayMode?: boolean; throwOnError?: boolean; strict?: boolean; trust?: boolean }
  ) => string;
};

let katexCache: KatexApi | null = null;
let katexPromise: Promise<KatexApi | null> | null = null;

function loadKatex(): Promise<KatexApi | null> {
  if (katexCache) return Promise.resolve(katexCache);
  if (!katexPromise) {
    katexPromise = import("katex")
      .then((mod) => {
        const api = (mod.default ?? mod) as unknown as KatexApi;
        katexCache = api;
        return api;
      })
      .catch(() => {
        // Reset so transient chunk failures can retry on subsequent renders
        katexPromise = null;
        return null;
      });
  }
  return katexPromise;
}

let mermaidQueue: Promise<void> = Promise.resolve();

function useOptionalKatex(needed: boolean): KatexApi | null {
  const [api, setApi] = useState<KatexApi | null>(() => katexCache);
  useEffect(() => {
    if (!needed || api) return;
    let cancelled = false;
    loadKatex().then((loaded) => {
      if (!cancelled && loaded) setApi(loaded);
    });
    return () => {
      cancelled = true;
    };
  }, [needed, api]);
  return api;
}

export interface StreamingMarkdownProps {
  content: string;
  streaming?: boolean;
  sources?: SourceItem[];
  onCitationClick?: (source: SourceItem, index: number) => void;
  className?: string;
}

function MathBlock({ tex, katexApi }: { tex: string; katexApi: KatexApi | null }) {
  const html = useMemo(() => {
    if (!katexApi) return null;
    try {
      return katexApi.renderToString(tex, {
        displayMode: true,
        throwOnError: false,
        strict: false,
        trust: false,
      });
    } catch {
      return null;
    }
  }, [tex, katexApi]);

  return (
    <div
      role="math"
      aria-label={tex}
      className="overflow-x-auto rounded-[var(--w-radius-lg)] border border-separator bg-surface-muted/50 px-4 py-3 text-center text-fg"
    >
      {html ? (
        <div dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <span className="font-mono text-[13px]">{tex}</span>
      )}
    </div>
  );
}

function MermaidDiagramBlock({ code, streaming }: { code: string; streaming?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const isDark = useIsDarkMode();
  const [svg, setSvg] = useState<string | null>(null);

  useEffect(() => {
    // Wait until streaming settles & skip minimal jsdom environment
    if (streaming) return;
    if (typeof window === "undefined" || typeof document.createElementNS !== "function") return;
    if (navigator.userAgent?.includes("jsdom")) return;

    let cancelled = false;
    const renderJob = mermaidQueue.then(async () => {
      if (cancelled) return;
      try {
        const mod = await import("mermaid");
        const mermaid = mod.default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: isDark ? "dark" : "neutral",
          fontFamily: "Inter Variable, Noto Sans SC Variable, sans-serif",
        });
        const rendered = await mermaid.render(`washi-mmd-${uid}-${isDark ? "d" : "l"}`, code);
        if (!cancelled) setSvg(rendered.svg);
      } catch {
        if (!cancelled) setSvg(null);
      }
    });
    mermaidQueue = renderJob.catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [code, uid, isDark, streaming]);

  const parsedEdges = useMemo(
    () =>
      code
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l && !/^(graph|flowchart|sequenceDiagram|stateDiagram)\b/i.test(l))
        .map((l) => l.split(/-->|->/).map((s) => s.trim())),
    [code]
  );

  return (
    <div className="w-paper overflow-hidden rounded-[var(--w-radius-lg)]">
      <div className="flex items-center justify-between border-b border-separator bg-surface-muted/50 px-3 py-1.5 text-[11.5px]">
        <span className="inline-flex items-center gap-1.5 font-medium text-fg">
          <CodeFork className="size-3.5 text-accent" />
          Mermaid
        </span>
        <span className="rounded-[var(--w-radius-sm)] bg-fill px-1.5 py-0.5 font-mono text-[11px] text-fg-muted">
          {svg ? "svg" : "diagram"}
        </span>
      </div>

      {svg ? (
        <div
          className="flex justify-center overflow-x-auto bg-surface p-4 [&_svg]:max-w-full"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="flex flex-col gap-2 bg-surface p-3.5">
          {parsedEdges.map((nodes, ei) => (
            <div key={ei} className="flex flex-wrap items-center gap-1.5">
              {nodes.map((node, ni) => {
                const clean = node.replace(/^[^[]+\[([^\]]+)\]$/, "$1");
                return (
                  <Fragment key={ni}>
                    <span className="rounded-[var(--w-radius-md)] border border-border-strong bg-surface-muted/50 px-2.5 py-1 font-mono text-[12px] font-medium text-fg">
                      {clean}
                    </span>
                    {ni < nodes.length - 1 && (
                      <span aria-hidden="true" className="text-accent">
                        →
                      </span>
                    )}
                  </Fragment>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const INLINE_MATH_RE = /\$(?!\s)([^$\n]+?)(?<!\s)\$(?!\d)/g;

function isValidInlineMath(inner: string): boolean {
  const trimmed = inner.trim();
  if (!trimmed) return false;
  // Reject bare currency amounts or currency range fragments ($10-, $10, $1,200.50)
  if (/^\d[\d.,]*\s*[-–—~,/(\s]*$/.test(trimmed)) return false;
  // Reject prose between two prices unless explicit math symbols/operators are present
  if (
    /^\d[\d.,]*\s*(?:\)|[,;:]|\s+(?:to|and|or|per|vs|of|in|for|at|by|from|between|through|each|more|less)\b)/i.test(
      trimmed
    ) &&
    !/[=<>^_\\]/.test(trimmed)
  ) {
    return false;
  }
  return true;
}

function hasInlineMathToken(content: string): boolean {
  INLINE_MATH_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = INLINE_MATH_RE.exec(content)) !== null) {
    if (isValidInlineMath(m[1])) return true;
  }
  return false;
}

export function StreamingMarkdown({
  content,
  streaming = false,
  sources = [],
  onCitationClick,
  className,
}: StreamingMarkdownProps) {
  const { messages } = useWashi();
  const [activeCit, setActiveCit] = useState<{ idx: number; source: SourceItem } | null>(null);
  const blocks = parseMarkdownBlocks(content);
  const hasMath = useMemo(
    () => blocks.some((b) => b.type === "math") || hasInlineMathToken(content),
    [blocks, content]
  );
  const katexApi = useOptionalKatex(hasMath);

  const renderInline = (text: string) => {
    // Supports bold, italic, strikethrough, inline code, inline $math$ (safe against currency ranges like $10-$20 or ($10) and ($20)), safe [label](url), and [n] citations
    const parts = text.split(
      /(\*\*[^*]+\*\*|\*[^*]+\*|~~[^~]+~~|`[^`]+`|\$(?!\s)[^$\n]+?(?<!\s)\$(?!\d)|\[[^\]]+\]\([^)]+\)|\[\d+\])/g
    );
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={idx} className="font-medium text-fg">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
        return (
          <em key={idx} className="italic">
            {part.slice(1, -1)}
          </em>
        );
      }
      if (part.startsWith("~~") && part.endsWith("~~")) {
        return (
          <del key={idx} className="text-fg-muted line-through">
            {part.slice(2, -2)}
          </del>
        );
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code
            key={idx}
            className="rounded-[var(--w-radius-sm)] bg-fill px-1.5 py-0.5 font-mono text-[12px] text-fg"
          >
            {part.slice(1, -1)}
          </code>
        );
      }
      if (
        part.startsWith("$") &&
        part.endsWith("$") &&
        part.length > 2 &&
        isValidInlineMath(part.slice(1, -1))
      ) {
        const tex = part.slice(1, -1);
        if (katexApi) {
          try {
            const html = katexApi.renderToString(tex, {
              displayMode: false,
              throwOnError: false,
              strict: false,
              trust: false,
            });
            return <span key={idx} dangerouslySetInnerHTML={{ __html: html }} />;
          } catch {
            // Fall through to mono display
          }
        }
        return (
          <code key={idx} className="font-mono text-[12px]">
            {tex}
          </code>
        );
      }
      const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const safeUrl = sanitizeHref(linkMatch[2]);
        if (!safeUrl) return <Fragment key={idx}>{linkMatch[1]}</Fragment>;
        return (
          <a
            key={idx}
            href={safeUrl}
            target={safeUrl.startsWith("http") ? "_blank" : undefined}
            rel={safeUrl.startsWith("http") ? "noopener noreferrer" : undefined}
            className="font-medium text-accent-soft-fg underline underline-offset-2 hover:text-accent"
          >
            {linkMatch[1]}
          </a>
        );
      }
      const citMatch = part.match(/^\[(\d+)\]$/);
      if (citMatch) {
        const num = Number(citMatch[1]);
        const src = sources[num - 1];
        if (!src) {
          return (
            <span
              key={idx}
              className="w-num mx-0.5 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-[var(--w-radius-sm)] bg-fill px-1 align-baseline font-mono text-[11px] font-medium text-fg-muted"
            >
              {num}
            </span>
          );
        }
        return (
          <button
            key={idx}
            type="button"
            aria-label={`[${num}] ${src.title}`}
            onClick={() => {
              setActiveCit((cur) => (cur?.idx === num ? null : { idx: num, source: src }));
              onCitationClick?.(src, num);
            }}
            className="w-num w-focus-ring mx-0.5 inline-flex h-4.5 min-w-4.5 cursor-pointer items-center justify-center rounded-[var(--w-radius-sm)] bg-accent-soft px-1 align-baseline font-mono text-[11px] font-medium text-accent-soft-fg transition-colors hover:bg-accent hover:text-accent-fg"
          >
            {num}
          </button>
        );
      }
      return <Fragment key={idx}>{part}</Fragment>;
    });
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-3 text-[14px] leading-[22px] text-fg-secondary",
        className
      )}
    >
      {blocks.map((blk, idx) => {
        const isLast = idx === blocks.length - 1;
        if (blk.type === "hr") {
          return <hr key={idx} className="my-1 border-separator" />;
        }
        if (blk.type === "code") {
          return (
            <CodeBlock
              key={idx}
              code={blk.text}
              language={blk.language}
              showLineNumbers={false}
            />
          );
        }
        if (blk.type === "table" && blk.headers) {
          return (
            <div key={idx} className="w-paper overflow-x-auto rounded-[var(--w-radius-lg)]">
              <table className="w-full border-collapse text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-separator bg-surface-muted/50">
                    {blk.headers.map((h, hi) => (
                      <th key={hi} className="px-3 py-2 font-medium text-fg">
                        {renderInline(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {blk.rows?.map((row, ri) => (
                    <tr key={ri} className="border-t border-separator bg-surface">
                      {row.map((cell, ci) => (
                        <td key={ci} className="px-3 py-2 text-fg-secondary">
                          {renderInline(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (blk.type === "mermaid") {
          return <MermaidDiagramBlock key={idx} code={blk.text} streaming={streaming && isLast} />;
        }
        if (blk.type === "math") {
          return <MathBlock key={idx} tex={blk.text} katexApi={katexApi} />;
        }
        if (blk.type === "heading") {
          return (
            <div
              key={idx}
              role="heading"
              aria-level={Math.min(6, Math.max(1, blk.level ?? 3))}
              className={cn(
                "font-medium tracking-[-0.015em] text-fg",
                blk.level === 1
                  ? "text-[17px]"
                  : blk.level === 2
                    ? "text-[15.5px]"
                    : "text-[14px]"
              )}
            >
              {renderInline(blk.text)}
            </div>
          );
        }
        if (blk.type === "quote") {
          return (
            <blockquote
              key={idx}
              className="rounded-r-[8px] border-l-2 border-accent bg-surface-muted/50 py-2 pr-3 pl-3.5 text-[13px] text-fg-secondary"
            >
              {renderInline(blk.text)}
            </blockquote>
          );
        }
        if (blk.type === "list") {
          const ListTag = blk.ordered ? "ol" : "ul";
          return (
            <ListTag key={idx} className="flex flex-col gap-1.5 pl-4">
              {blk.items?.map((item, ii) => (
                <li
                  key={ii}
                  className={cn(
                    blk.ordered ? "list-decimal" : "list-disc",
                    "marker:text-fg-muted"
                  )}
                >
                  {renderInline(item)}
                </li>
              ))}
            </ListTag>
          );
        }
        return (
          <p key={idx}>
            {renderInline(blk.text)}
            {streaming && isLast && (
              <span
                aria-hidden="true"
                className="ml-1 inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse rounded-[2px] bg-accent"
              />
            )}
          </p>
        );
      })}

      {activeCit && (
        <div className="w-paper flex items-start justify-between gap-3 rounded-[var(--w-radius-lg)] p-3 text-[12.5px]">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-[var(--w-radius-md)] bg-accent-soft text-accent">
              <Globe className="size-3.5" />
            </span>
            <div>
              <div className="font-medium text-fg">
                [{activeCit.idx}] {activeCit.source.title}
              </div>
              <div className="font-mono text-[11px] text-fg-muted">{activeCit.source.domain}</div>
              {activeCit.source.snippet && (
                <p className="mt-1 text-[12px] text-fg-secondary">{activeCit.source.snippet}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            aria-label={messages.close}
            onClick={() => setActiveCit(null)}
            className="w-focus-ring cursor-pointer rounded-[var(--w-radius-sm)] p-1 text-fg-muted hover:bg-fill hover:text-fg"
          >
            <Xmark className="size-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
