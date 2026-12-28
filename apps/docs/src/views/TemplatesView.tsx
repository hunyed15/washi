import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Display,
  Smartphone,
} from "@gravity-ui/icons";
import { Button, Chip, SearchField, Segment, Skeleton, cn } from "@washi/web";
import type { InspectorState } from "./AgentWorkspaceView";
import { ATLAS_TEMPLATES, renderTemplateScene } from "./templates/registry";
import {
  PLATFORM_LABELS,
  TEMPLATE_GROUP_LABELS,
  type TemplateGroup,
  type TemplatePlatform,
} from "./templates/types";

export type TemplateId = string;
export const TEMPLATES = ATLAS_TEMPLATES;

const STATIC_INSPECTOR_STATE: InspectorState = {
  applied: false,
  contextPercent: 42,
  stepsDone: 3,
  stepsTotal: 5,
};

/** Intersection-gated live 1200×750 preview so 38 templates scroll smoothly. */
function LiveTemplateThumb({ id }: { id: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);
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
      { rootMargin: "360px 0px" }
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
    <div className="w-bezel transition-shadow duration-[var(--w-dur-fast)] group-hover:shadow-raised">
      <div
        ref={hostRef}
        aria-hidden="true"
        className="w-bezel-stage relative aspect-[16/10] w-full overflow-hidden bg-canvas"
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
  const [inspectorState, setInspectorState] = useState<InspectorState>(STATIC_INSPECTOR_STATE);
  const [resetSignal, setResetSignal] = useState(0);

  const onInspectorChange = useCallback((s: InspectorState) => setInspectorState(s), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ATLAS_TEMPLATES.filter((t) => {
      if (groupFilter !== "all" && t.group !== groupFilter) return false;
      if (platformFilter !== "all" && !t.platforms.includes(platformFilter)) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.productName.toLowerCase().includes(q) ||
        t.atlasLabel.toLowerCase().includes(q) ||
        t.reference.toLowerCase().includes(q) ||
        t.atlasId.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
      );
    });
  }, [groupFilter, platformFilter, query]);

  if (active) {
    const currentIndex = ATLAS_TEMPLATES.findIndex((t) => t.id === active);
    const meta = ATLAS_TEMPLATES[currentIndex] ?? ATLAS_TEMPLATES[0];
    const prevTpl = ATLAS_TEMPLATES[(currentIndex - 1 + ATLAS_TEMPLATES.length) % ATLAS_TEMPLATES.length];
    const nextTpl = ATLAS_TEMPLATES[(currentIndex + 1) % ATLAS_TEMPLATES.length];
    const frameWidth =
      viewport === "mobile" ? "max-w-[390px]" : viewport === "tablet" ? "max-w-[820px]" : "w-full";

    return (
      <div className="flex min-h-0 flex-1 flex-col px-4 pt-3 pb-6 md:px-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="secondary" size="sm" onPress={() => setActive(null)}>
              <ArrowLeft className="size-3.5" />
              <span>返回 ({ATLAS_TEMPLATES.length})</span>
            </Button>
            <h1 className="text-[15px] font-medium text-fg">
              {meta.productName} · {meta.title}
            </h1>
            <Chip tone="neutral" size="xs">
              原风格：{meta.atlasLabel}
            </Chip>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
                {currentIndex + 1} / {ATLAS_TEMPLATES.length}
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

            <Segment
              size="xs"
              ariaLabel="预览尺寸"
              value={viewport}
              onChange={setViewport}
              options={[
                { value: "desktop", label: "桌面", icon: <Display className="size-3.5" /> },
                { value: "tablet", label: "平板" },
                { value: "mobile", label: "手机", icon: <Smartphone className="size-3.5" /> },
              ]}
            />
          </div>
        </div>

        <div className="flex min-h-0 flex-1 justify-center overflow-hidden">
          <div
            className={cn(
              "w-bezel-lg flex h-full flex-col transition-[max-width] duration-[var(--w-dur-base)]",
              frameWidth
            )}
          >
            <div className="w-bezel-stage flex min-h-0 flex-1 overflow-hidden bg-canvas">
              {renderTemplateScene(active, {
                inspectorState,
                onInspectorStateChange: onInspectorChange,
                resetSignal,
                onResetApproval: () => setResetSignal((n) => n + 1),
                showDesktopInspector: viewport === "desktop",
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-6 pb-16 md:px-8">
      <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-[26px] font-medium tracking-[-0.022em] text-fg">
              {ATLAS_TEMPLATES.length} 套全端场景模板（按业务域与端分类）
            </h1>
            <p className="mt-1 text-[13.5px] text-fg-secondary">
              覆盖党政政务、官网文档、后台中台、SaaS/CRM、PC 桌面软件、App 与 Mini App，以同一套 Washi 工程令牌统一交付。
            </p>
          </div>

          <div className="w-full lg:w-64">
            <SearchField
              size="sm"
              value={query}
              onChange={setQuery}
              placeholder="搜索产品、业务或终端…"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="overflow-x-auto pb-1">
            <Segment
              size="sm"
              ariaLabel="业务分类"
              value={groupFilter}
              onChange={setGroupFilter}
              options={[
                { value: "all", label: "全部", badge: ATLAS_TEMPLATES.length },
                ...(
                  ["gov", "marketing", "admin", "saas", "desktop", "mobile", "style"] as const
                ).map((g) => ({
                  value: g,
                  label: TEMPLATE_GROUP_LABELS[g],
                  badge: ATLAS_TEMPLATES.filter((t) => t.group === g).length,
                })),
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(["all", "web", "pc", "app", "mini"] as const).map((pf) => (
              <button
                key={pf}
                type="button"
                onClick={() => setPlatformFilter(pf)}
                className={cn(
                  "cursor-pointer rounded-[8px] px-2.5 py-1 text-[12px] font-medium transition-colors",
                  platformFilter === pf
                    ? "bg-accent-soft text-accent-soft-fg"
                    : "bg-fill text-fg-secondary hover:text-fg"
                )}
              >
                {pf === "all" ? "全部终端" : PLATFORM_LABELS[pf]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-5 gap-y-7 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => setActive(tpl.id)}
              className="group flex cursor-pointer flex-col text-left"
            >
              <LiveTemplateThumb id={tpl.id} />
              <div className="mt-2.5 flex items-start justify-between gap-2 px-1">
                <div className="min-w-0">
                  <div className="truncate text-[14px] font-medium text-fg transition-colors group-hover:text-accent">
                    {tpl.productName} · {tpl.title}
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-[12px] text-fg-secondary">
                    {tpl.description}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {tpl.platforms.slice(0, 2).map((pf) => (
                    <Chip key={pf} tone={pf === "mini" || pf === "app" ? "accent" : "neutral"} size="xs">
                      {PLATFORM_LABELS[pf]}
                    </Chip>
                  ))}
                </div>
              </div>
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="py-12 text-center text-[13.5px] text-fg-muted">
            没有匹配的模板案例
          </div>
        )}
      </div>
    </div>
  );
}
