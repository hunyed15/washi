"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { parseSseChunk, type NormalizedWashiMessage } from "@washi/core";
import type { QueuedPrompt } from "./types";

export type WashiChatStatus = "ready" | "streaming" | "error";

export interface WashiChatTransportContext {
  prompt: string;
  messages: NormalizedWashiMessage[];
  signal: AbortSignal;
  appendText: (delta: string) => void;
  appendReasoning: (line: string) => void;
  upsertTool: (tool: NormalizedWashiMessage["tools"][number]) => void;
  addSource: (src: NormalizedWashiMessage["sources"][number]) => void;
}

export type WashiChatTransport = (ctx: WashiChatTransportContext) => Promise<void>;

export interface UseWashiChatOptions {
  initialMessages?: NormalizedWashiMessage[];
  /** Standard SSE POST endpoint returning `data: {"delta":"..."}` or plain text `data:` frames */
  endpoint?: string;
  headers?: Record<string, string>;
  /** Custom streaming transport (for Vercel AI SDK, LangGraph, Tauri IPC, or local mock) */
  transport?: WashiChatTransport;
  onError?: (err: Error) => void;
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function dispatchSseEvents(
  events: Array<{ event: string; data: string }>,
  ctx: WashiChatTransportContext
): boolean {
  for (const ev of events) {
    if (ev.data === "[DONE]") return true;
    try {
      const json = JSON.parse(ev.data) as {
        delta?: string;
        text?: string;
        reasoning?: string;
        tool?: NormalizedWashiMessage["tools"][number];
        source?: NormalizedWashiMessage["sources"][number];
      };
      if (json.delta) ctx.appendText(json.delta);
      else if (json.text) ctx.appendText(json.text);
      if (json.reasoning) ctx.appendReasoning(json.reasoning);
      if (json.tool) ctx.upsertTool(json.tool);
      if (json.source) ctx.addSource(json.source);
    } catch {
      ctx.appendText(ev.data);
    }
  }
  return false;
}

async function defaultSseTransport(
  endpoint: string,
  headers: Record<string, string> | undefined,
  ctx: WashiChatTransportContext
) {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify({
      prompt: ctx.prompt,
      messages: ctx.messages.map((m) => ({ role: m.role, content: m.text })),
    }),
    signal: ctx.signal,
  });

  if (!res.ok) {
    throw new Error(`Chat request failed (${res.status})`);
  }

  const reader = res.body?.getReader();
  if (!reader) {
    const full = await res.text();
    if (full) ctx.appendText(full);
    return;
  }

  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parsed = parseSseChunk(buffer);
    buffer = parsed.rest;
    if (dispatchSseEvents(parsed.events, ctx)) return;
  }

  // Flush final UTF-8 bytes & trailing SSE frame without terminating \n\n
  buffer += decoder.decode();
  if (buffer.trim()) {
    const finalParsed = parseSseChunk(buffer + "\n\n");
    dispatchSseEvents(finalParsed.events, ctx);
  }
}

export function useWashiChat({
  initialMessages = [],
  endpoint,
  headers,
  transport,
  onError,
}: UseWashiChatOptions = {}) {
  const [messages, setMessages] = useState<NormalizedWashiMessage[]>(initialMessages);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<WashiChatStatus>("ready");
  const [error, setError] = useState<Error | null>(null);
  const [queue, setQueue] = useState<QueuedPrompt[]>([]);
  /** Stores alternative assistant branches keyed by user message ID */
  const [branches, setBranches] = useState<Record<string, NormalizedWashiMessage[]>>({});

  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<NormalizedWashiMessage[]>(messages);
  messagesRef.current = messages;
  const statusRef = useRef<WashiChatStatus>(status);
  statusRef.current = status;
  const stoppedManuallyRef = useRef(false);
  const lastFailedPromptRef = useRef<{
    prompt: string;
    base: NormalizedWashiMessage[];
    reuseUserMsg?: NormalizedWashiMessage;
  } | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const runPrompt = useCallback(
    async (
      text: string,
      baseMessages: NormalizedWashiMessage[],
      reuseUserMsg?: NormalizedWashiMessage
    ) => {
      // Abort any overlapping active request defensively and mark streaming synchronously
      abortRef.current?.abort();
      stoppedManuallyRef.current = false;
      statusRef.current = "streaming";

      const userMsg: NormalizedWashiMessage = reuseUserMsg ?? {
        id: makeId("usr"),
        role: "user",
        text,
        reasoning: [],
        tools: [],
        sources: [],
      };
      const assistantId = makeId("ast");
      let latestAssistant: NormalizedWashiMessage = {
        id: assistantId,
        role: "assistant",
        text: "",
        reasoning: [],
        tools: [],
        sources: [],
      };

      const nextHistory = [...baseMessages, userMsg, latestAssistant];
      messagesRef.current = nextHistory;
      setMessages(nextHistory);
      setStatus("streaming");
      setError(null);
      lastFailedPromptRef.current = { prompt: text, base: baseMessages, reuseUserMsg };

      const ac = new AbortController();
      abortRef.current = ac;

      // Update latestAssistant synchronously BEFORE setMessages so React 19 batching never leaves stale branches
      const patchAssistant = (
        updater: (cur: NormalizedWashiMessage) => NormalizedWashiMessage
      ) => {
        latestAssistant = updater(latestAssistant);
        const snapshot = latestAssistant;
        setMessages((prev) => prev.map((m) => (m.id === assistantId ? snapshot : m)));
      };

      const ctx: WashiChatTransportContext = {
        prompt: text,
        messages: [...baseMessages, userMsg],
        signal: ac.signal,
        appendText: (delta) =>
          patchAssistant((cur) => ({ ...cur, text: cur.text + delta })),
        appendReasoning: (line) =>
          patchAssistant((cur) => ({ ...cur, reasoning: [...cur.reasoning, line] })),
        upsertTool: (tool) =>
          patchAssistant((cur) => {
            const exists = cur.tools.some((t) => t.id === tool.id);
            return {
              ...cur,
              tools: exists
                ? cur.tools.map((t) => (t.id === tool.id ? tool : t))
                : [...cur.tools, tool],
            };
          }),
        addSource: (src) =>
          patchAssistant((cur) => ({ ...cur, sources: [...cur.sources, src] })),
      };

      try {
        if (transport) {
          await transport(ctx);
        } else if (endpoint) {
          await defaultSseTransport(endpoint, headers, ctx);
        } else {
          ctx.appendText(`已收到指令：${text}`);
        }
        if (ac.signal.aborted) {
          statusRef.current = "ready";
          setStatus("ready");
          return;
        }
        lastFailedPromptRef.current = null;
        const finalSnapshot = latestAssistant;
        setBranches((prev) => {
          const existing = prev[userMsg.id] ?? [];
          const merged = existing.some((b) => b.id === finalSnapshot.id)
            ? existing.map((b) => (b.id === finalSnapshot.id ? finalSnapshot : b))
            : [...existing, finalSnapshot];
          return { ...prev, [userMsg.id]: merged };
        });
        statusRef.current = "ready";
        setStatus("ready");
      } catch (err) {
        if (ac.signal.aborted) {
          statusRef.current = "ready";
          setStatus("ready");
        } else {
          const e = err instanceof Error ? err : new Error(String(err));
          setError(e);
          statusRef.current = "error";
          setStatus("error");
          onError?.(e);
        }
      } finally {
        if (abortRef.current === ac) {
          abortRef.current = null;
        }
      }
    },
    [endpoint, headers, transport, onError]
  );

  // Automatically flush queued prompts after a stream finishes normally (never after manual Stop)
  useEffect(() => {
    if (status === "ready" && !stoppedManuallyRef.current && queue.length > 0) {
      const [next, ...rest] = queue;
      setQueue(rest);
      void runPrompt(next.text, messagesRef.current);
    }
  }, [status, queue, runPrompt]);

  const send = useCallback(
    async (explicitText?: string) => {
      const trimmed = (explicitText ?? input).trim();
      if (!trimmed) return;
      if (explicitText === undefined) setInput("");

      if (statusRef.current === "streaming") {
        setQueue((prev) => [...prev, { id: makeId("q"), text: trimmed }]);
        return;
      }
      await runPrompt(trimmed, messagesRef.current);
    },
    [input, runPrompt]
  );

  const stop = useCallback(() => {
    stoppedManuallyRef.current = true;
    abortRef.current?.abort();
    statusRef.current = "ready";
    setStatus("ready");
  }, []);

  const regenerate = useCallback(async () => {
    if (statusRef.current === "streaming") return;
    const list = messagesRef.current;
    const lastUserIdx = [...list].map((m) => m.role).lastIndexOf("user");
    if (lastUserIdx === -1) return;
    const userMsg = list[lastUserIdx];
    const existingAssistant = list[lastUserIdx + 1];
    if (existingAssistant && existingAssistant.role === "assistant") {
      setBranches((prev) => {
        const cur = prev[userMsg.id] ?? [];
        if (cur.some((b) => b.id === existingAssistant.id)) return prev;
        return { ...prev, [userMsg.id]: [...cur, existingAssistant] };
      });
    }
    const beforeUser = list.slice(0, lastUserIdx);
    await runPrompt(userMsg.text, beforeUser, userMsg);
  }, [runPrompt]);

  const editAndResend = useCallback(
    async (userMessageId: string, nextText: string) => {
      if (statusRef.current === "streaming") return;
      const trimmed = nextText.trim();
      if (!trimmed) return;
      const list = messagesRef.current;
      const idx = list.findIndex((m) => m.id === userMessageId && m.role === "user");
      if (idx === -1) return;
      const beforeUser = list.slice(0, idx);
      await runPrompt(trimmed, beforeUser);
    },
    [runPrompt]
  );

  const retryLastError = useCallback(async () => {
    if (statusRef.current === "streaming") return;
    const pending = lastFailedPromptRef.current;
    if (!pending) return;
    await runPrompt(pending.prompt, pending.base, pending.reuseUserMsg);
  }, [runPrompt]);

  const switchBranch = useCallback(
    (userMessageId: string, oneBasedIndex: number) => {
      const list = branches[userMessageId];
      if (!list || oneBasedIndex < 1 || oneBasedIndex > list.length) return;
      const chosen = list[oneBasedIndex - 1];
      setMessages((prev) => {
        const userIdx = prev.findIndex((m) => m.id === userMessageId);
        if (userIdx === -1) return prev;
        const next = [...prev];
        if (next[userIdx + 1]?.role === "assistant") {
          next[userIdx + 1] = chosen;
        } else {
          next.splice(userIdx + 1, 0, chosen);
        }
        return next;
      });
    },
    [branches]
  );

  const clear = useCallback(() => {
    stoppedManuallyRef.current = true;
    abortRef.current?.abort();
    setMessages([]);
    setQueue([]);
    setBranches({});
    setError(null);
    lastFailedPromptRef.current = null;
    statusRef.current = "ready";
    setStatus("ready");
  }, []);

  const removeQueued = useCallback((id: string) => {
    setQueue((prev) => prev.filter((q) => q.id !== id));
  }, []);

  return {
    messages,
    setMessages,
    input,
    setInput,
    status,
    error,
    queue,
    branches,
    send,
    stop,
    regenerate,
    editAndResend,
    retryLastError,
    switchBranch,
    clear,
    removeQueued,
  };
}
