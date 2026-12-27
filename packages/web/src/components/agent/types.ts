export type AgentRunStatus = "idle" | "thinking" | "running" | "awaiting_approval" | "done" | "error";

export type StepStatus = "done" | "active" | "waiting" | "pending" | "error";

export interface AgentStep {
  id: string;
  label: string;
  detail?: string;
  status: StepStatus;
}

export interface ToolCallItem {
  id: string;
  name: string;
  summary: string;
  status: "running" | "success" | "error" | "awaiting";
  durationMs?: number;
  input?: string;
  output?: string;
}

export interface ApprovalOption {
  id: string;
  label: string;
  description?: string;
  recommended?: boolean;
}

export interface ApprovalRequest {
  id: string;
  title: string;
  description: string;
  scope?: string;
  options: ApprovalOption[];
  resolved?: {
    optionId: string;
    optionLabel: string;
    note?: string;
    skipped?: boolean;
    decidedAt: string;
  };
}

export interface SourceItem {
  id: string;
  title: string;
  domain: string;
  snippet?: string;
  badge: string;
  tone?: "accent" | "success" | "warning" | "neutral";
}

export interface AttachmentItem {
  id: string;
  name: string;
  kind: "file" | "image" | "diff";
  meta?: string;
}

export type PermissionMode = "auto" | "ask" | "plan";
export type EffortLevel = "fast" | "balanced" | "deep";

export interface ModelOption {
  id: string;
  name: string;
  provider: string;
  badge?: string;
}

export interface QueuedPrompt {
  id: string;
  text: string;
}
