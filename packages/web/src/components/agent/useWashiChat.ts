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
    for (const ev of parsed.events) {
      if (ev.data === "[DONE]") return;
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

  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<NormalizedWashiMessage[]>(messages);
  messagesRef.current = messages;
  const statusRef = useRef<WashiChatStatus>(status);
  statusRef.current = status;

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const runPrompt = useCallback(
    async (text: string, baseMessages: NormalizedWashiMessage[]) => {
      const userMsg: NormalizedWashiMessage = {
        id: makeId("usr"),
        role: "user",
        text,
        reasoning: [],
        tools: [],
        sources: [],
      };
      const assistantId = makeId("ast");
      const assistantMsg: NormalizedWashiMessage = {
        id: assistantId,
        role: "assistant",
        text: "",
        reasoning: [],
        tools: [],
        sources: [],
      };

      const nextHistory = [...baseMessages, userMsg, assistantMsg];
      setMessages(nextHistory);
      setStatus("streaming");
      setError(null);

      const ac = new AbortController();
      abortRef.current = ac;

      const patchAssistant = (updater: (cur: NormalizedWashiMessage) => NormalizedWashiMessage) => {
        setMessages((prev) => prev.map((m) => (m.id === assistantId ? updater(m) : m)));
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
        setStatus("ready");
      } catch (err) {
        if (ac.signal.aborted) {
          setStatus("ready");
        } else {
          const e = err instanceof Error ? err : new Error(String(err));
          setError(e);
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

  // Automatically flush queued prompts after a stream finishes
  useEffect(() => {
    if (status === "ready" && queue.length > 0) {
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
    abortRef.current?.abort();
    setStatus("ready");
  }, []);

  const regenerate = useCallback(async () => {
    if (statusRef.current === "streaming") return;
    const list = messagesRef.current;
    const lastUserIdx = [...list].map((m) => m.role).lastIndexOf("user");
    if (lastUserIdx === -1) return;
    const prompt = list[lastUserIdx].text;
    const beforeUser = list.slice(0, lastUserIdx);
    await runPrompt(prompt, beforeUser);
  }, [runPrompt]);

  const clear = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
    setQueue([]);
    setError(null);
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
    send,
    stop,
    regenerate,
    clear,
    removeQueued,
  };
}
