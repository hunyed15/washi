"use client";

import { useState, type ReactNode } from "react";
import { ArrowRight, Code, FileText, Layers } from "@gravity-ui/icons";
import { cn } from "../../utils";
import { Button } from "../Button";
import { Chip } from "../Chip";
import { CodeBlock } from "../CodeBlock";
import { Segment } from "../Segment";

export interface ArtifactCardProps {
  title: string;
  kind: "ui" | "code" | "document" | "table";
  version?: string;
  language?: string;
  summary?: string;
  preview?: ReactNode;
  code?: string;
  onOpenCanvas?: () => void;
  className?: string;
}

const kindLabel = {
  ui: "交互视图",
  code: "代码模块",
  document: "结构文档",
  table: "数据表",
};

export function ArtifactCard({
  title,
  kind,
  version = "v1",
  language = "tsx",
  summary,
  preview,
  code,
  onOpenCanvas,
  className,
}: ArtifactCardProps) {
  const [tab, setTab] = useState<"preview" | "code">(preview ? "preview" : "code");

  return (
    <div className={cn("w-paper overflow-hidden rounded-[var(--w-radius-lg)]", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-separator bg-surface-muted/45 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-[var(--w-radius-md)] bg-accent-soft text-accent">
            {kind === "code" ? (
              <Code className="size-4" />
            ) : kind === "document" ? (
              <FileText className="size-4" />
            ) : (
              <Layers className="size-4" />
            )}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-[13.5px] font-medium text-fg">{title}</span>
              <Chip tone="neutral" size="xs">{version}</Chip>
            </div>
            <div className="text-[11.5px] text-fg-muted">
              {kindLabel[kind]}
              {summary ? ` · ${summary}` : ""}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {preview && code && (
            <Segment
              size="xs"
              value={tab}
              onChange={setTab}
              options={[
                { value: "preview", label: "预览" },
                { value: "code", label: "源码" },
              ]}
            />
          )}
          {onOpenCanvas && (
            <Button variant="secondary" size="xs" onPress={onOpenCanvas}>
              <span>在画布打开</span>
              <ArrowRight className="size-3" />
            </Button>
          )}
        </div>
      </div>

      {tab === "preview" && preview ? (
        <div className="bg-canvas p-4">{preview}</div>
      ) : (
        code && (
          <div className="p-3">
            <CodeBlock code={code} language={language} maxHeightClass="max-h-56" />
          </div>
        )
      )}
    </div>
  );
}
