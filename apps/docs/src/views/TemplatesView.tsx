import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Display,
  Smartphone,
} from "@gravity-ui/icons";
import {
  Button,
  Chip,
  CopyButton,
  SearchField,
  Segment,
  Skeleton,
  cn,
} from "@washi/web/core";
import { FLAGSHIP_TEMPLATES, renderTemplateScene } from "./templates/registry";
import {
  PLATFORM_LABELS,
  TEMPLATE_GROUP_LABELS,
  TEMPLATE_GROUP_ORDER,
  type TemplateGroup,
  type TemplatePalette,
  type TemplatePlatform,
} from "./templates/types";

export type TemplateId = string;
export const TEMPLATES = FLAGSHIP_TEMPLATES;

/** Intersection-gated live 1200×750 preview card for silky gallery scrolling. */
function LiveTemplateThumb({
  id,
  palette = "default",
}: {
  id: string;
  palette?: TemplatePalette;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.32);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "320px 0px" }
    );
    io.observe(el);

    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / 1200);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);

    return () => {
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return (
    <div className="w-bezel border border-border-strong transition-shadow duration-[var(--w-dur-fast)] group-hover:shadow-raised">
      <div
        ref={hostRef}
        aria-hidden="true"
        data-palette={palette !== "default" ? palette : undefined}
        className="w-bezel-stage w-thumb-stage relative aspect-[16/10] w-full overflow-hidden bg-canvas"
      >
        {visible ? (
          <div
            className="pointer-events-none absolute top-0 left-0 flex h-[750px] w-[1200px] origin-top-left select-none overflow-hidden bg-canvas"
            style={{ transform: `scale(${scale})` }}
          >
            {renderTemplateScene(id, { isThumb: true })}
          </div>
        ) : (
          <div className="flex h-full w-full flex-col gap-3 p-4">
            <Skeleton className="h-5 w-1/3 rounded-[6px]" />
            <Skeleton className="h-full w-full rounded-[8px]" />
          </div>
        )}
      </div>
    </div>
  );
}

export function TemplatesView({
  initialTemplate = null,
}: {
  initialTemplate?: TemplateId | null;
}) {
  const [active, setActive] = useState<TemplateId | null>(initialTemplate);
  const [groupFilter, setGroupFilter] = useState<"all" | TemplateGroup>("all");
  const [platformFilter, setPlatformFilter] = useState<"all" | TemplatePlatform>("all");
  const [query, setQuery] = useState("");
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [previewPalette, setPreviewPalette] = useState<TemplatePalette>("default");

  useEffect(() => {
    if (!active) return;
    const found = FLAGSHIP_TEMPLATES.find((t) => t.id === active);
    setPreviewPalette(found?.defaultPalette ?? "default");
    setViewport("desktop");
  }, [active]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FLAGSHIP_TEMPLATES.filter((t) => {
      if (groupFilter !== "all" && t.group !== groupFilter) return false;
      if (platformFilter !== "all" && !t.platforms.includes(platformFilter)) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.productName.toLowerCase().includes(q) ||
        t.scenario.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.components.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [groupFilter, platformFilter, query]);

  if (active) {
    const currentIndex = FLAGSHIP_TEMPLATES.findIndex((t) => t.id === active);
    const meta = FLAGSHIP_TEMPLATES[currentIndex] ?? FLAGSHIP_TEMPLATES[0];
    const prevTpl =
      FLAGSHIP_TEMPLATES[(currentIndex - 1 + FLAGSHIP_TEMPLATES.length) % FLAGSHIP_TEMPLATES.length];
    const nextTpl = FLAGSHIP_TEMPLATES[(currentIndex + 1) % FLAGSHIP_TEMPLATES.length];
    const frameWidth =
      viewport === "mobile"
        ? "max-w-[400px]"
        : viewport === "tablet"
          ? "max-w-[840px]"
          : "w-full";
    const installCmd = `pnpm washi:add template-${meta.id}`;

    return (
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto overflow-x-hidden bg-canvas px-4 pt-3 pb-8 md:px-6">
        <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="secondary" size="sm" onPress={() => setActive(null)}>
              <ArrowLeft className="size-3.5" />
              <span>返回 ({FLAGSHIP_TEMPLATES.length})</span>
            </Button>
            <h1 className="text-[15px] font-semibold tracking-[-0.01em] text-fg">
              {meta.productName} · {meta.title}
            </h1>
            <Chip tone="accent" size="xs">
              {TEMPLATE_GROUP_LABELS[meta.group]}
            </Chip>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Segment
              size="sm"
              value={previewPalette}
              onChange={(v) => setPreviewPalette(v as TemplatePalette)}
              options={[
                { value: "default", label: "中性默认" },
                { value: "gov-blue", label: "政务亮蓝" },
                { value: "washi", label: "和纸暖白" },
              ]}
            />

            <Segment
              size="sm"
              value={viewport}
              onChange={(v) => setViewport(v as typeof viewport)}
              options={[
                { value: "desktop", label: "桌面", icon: <Display className="size-3.5" /> },
                { value: "tablet", label: "平板" },
                { value: "mobile", label: "手机", icon: <Smartphone className="size-3.5" /> },
              ]}
            />

            <CopyButton value={installCmd} showLabel label="复制安装命令" />

            <div className="flex items-center gap-1">
              <Button
                variant="secondary"
                size="xs"
                iconOnly
                aria-label={`上一个：${prevTpl.title}`}
                onPress={() => setActive(prevTpl.id)}
              >
                <ChevronLeft className="size-3.5" />
              </Button>
              <span className="w-num px-1.5 text-[12px] text-fg-muted">
                {currentIndex + 1} / {FLAGSHIP_TEMPLATES.length}
              </span>
              <Button
                variant="secondary"
                size="xs"
                iconOnly
                aria-label={`下一个：${nextTpl.title}`}
                onPress={() => setActive(nextTpl.id)}
              >
                <ChevronRight className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Interactive Template Live Stage */}
        <div className="flex h-[clamp(620px,calc(100vh-185px),820px)] min-w-0 shrink-0 justify-center overflow-hidden">
          <div
            data-palette={previewPalette !== "default" ? previewPalette : undefined}
            className={cn(
              "flex h-full min-w-0 flex-1 flex-col overflow-hidden rounded-[var(--w-radius-lg)] border border-border bg-canvas transition-[max-width] duration-200",
              frameWidth
            )}
          >
            {renderTemplateScene(meta.id, { isThumb: false })}
          </div>
        </div>

        {/* Compact Component & Interaction Footer */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-fg-muted">
          <div className="flex flex-wrap items-center gap-1.5">
            <span>核心组件：</span>
            {meta.components.map((c) => (
              <code key={c} className="rounded-[5px] bg-fill px-1.5 py-0.5 font-mono text-[11px] text-fg-secondary">
                {c}
              </code>
            ))}
          </div>
          <code className="font-mono text-[11.5px] text-fg-secondary">{installCmd}</code>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col gap-5 px-4 pt-6 pb-16 md:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-separator pb-5">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[24px] font-semibold tracking-[-0.025em] text-fg">
            {FLAGSHIP_TEMPLATES.length} 套全端旗舰场景模板
          </h1>
          <p className="max-w-[66ch] text-[13.5px] leading-[21px] text-fg-secondary">
            围绕中台、后台与政务、SaaS、CRM、官网与文档、Agent 桌面端、移动 App 与小程序 8 大高频领域从零精雕。全部内置真实交互状态机，支持一键切换色板与通过 CLI 复制独立源码。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-60">
            <SearchField
              size="sm"
              value={query}
              onChange={setQuery}
              placeholder="按场景、产品名或组件检索…"
            />
          </div>
          <Segment
            size="sm"
            value={platformFilter}
            onChange={(v) => setPlatformFilter(v as typeof platformFilter)}
            options={[
              { value: "all", label: "全部端" },
              { value: "web", label: "Web" },
              { value: "pc", label: "PC" },
              { value: "app", label: "App" },
              { value: "mini", label: "小程序" },
            ]}
          />
        </div>
      </div>

      {/* 8-Track Category Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setGroupFilter("all")}
          className={cn(
            "cursor-pointer rounded-[8px] px-3 py-1.5 text-[12.5px] font-medium transition-colors",
            groupFilter === "all"
              ? "bg-accent text-accent-fg"
              : "border border-border bg-surface text-fg-secondary hover:bg-fill hover:text-fg"
          )}
        >
          全部（{FLAGSHIP_TEMPLATES.length}）
        </button>
        {TEMPLATE_GROUP_ORDER.map((g) => {
          const count = FLAGSHIP_TEMPLATES.filter((t) => t.group === g).length;
          const selected = groupFilter === g;
          return (
            <button
              key={g}
              type="button"
              onClick={() => setGroupFilter(g)}
              className={cn(
                "cursor-pointer rounded-[8px] px-3 py-1.5 text-[12.5px] font-medium transition-colors",
                selected
                  ? "bg-accent text-accent-fg"
                  : "border border-border bg-surface text-fg-secondary hover:bg-fill hover:text-fg"
              )}
            >
              {TEMPLATE_GROUP_LABELS[g]}（{count}）
            </button>
          );
        })}
      </div>

      {/* Flagship Template Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {filtered.map((tpl) => (
          <div
            key={tpl.id}
            role="button"
            tabIndex={0}
            onClick={() => setActive(tpl.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActive(tpl.id);
              }
            }}
            className="group flex cursor-pointer flex-col gap-3 rounded-[14px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--w-focus)]"
          >
            <LiveTemplateThumb id={tpl.id} palette={tpl.defaultPalette} />

            <div className="flex flex-col gap-1.5 px-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[15px] font-semibold tracking-[-0.015em] text-fg group-hover:text-accent">
                    {tpl.productName} · {tpl.title}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Chip tone="accent" size="xs">
                    {TEMPLATE_GROUP_LABELS[tpl.group]}
                  </Chip>
                  {tpl.platforms.map((p) => (
                    <Chip key={p} tone="neutral" size="xs">
                      {PLATFORM_LABELS[p]}
                    </Chip>
                  ))}
                </div>
              </div>

              <p className="text-[12.5px] leading-[19px] text-fg-secondary">
                {tpl.description}
              </p>

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {tpl.highlights.map((h) => (
                  <span
                    key={h}
                    className="rounded-[var(--w-radius-sm)] bg-surface-muted px-2 py-0.5 text-[11px] text-fg-muted"
                  >
                    {h}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}
