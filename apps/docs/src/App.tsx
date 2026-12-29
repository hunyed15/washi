import { Suspense, lazy, useEffect, useState } from "react";
import {
  Bars,
  Magnifier,
  Moon,
  Sliders,
  Sun,
  Xmark,
} from "@gravity-ui/icons";
import { Button, Dialog, Spinner, Toast, WashiProvider, cn } from "@washi/web";
import { ShowcaseHomeView } from "./views/ShowcaseHomeView";
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  COMPONENT_META,
} from "./views/componentMeta";
import { ATLAS_TEMPLATES } from "./views/templates/meta";
import type { TemplateId } from "./views/TemplatesView";

const ComponentDocsView = lazy(() =>
  import("./views/ComponentDocsView").then((m) => ({ default: m.ComponentDocsView }))
);
const TemplatesView = lazy(() =>
  import("./views/TemplatesView").then((m) => ({ default: m.TemplatesView }))
);
const FoundationsView = lazy(() =>
  import("./views/FoundationsView").then((m) => ({ default: m.FoundationsView }))
);
const AiToolingView = lazy(() =>
  import("./views/AiToolingView").then((m) => ({ default: m.AiToolingView }))
);

type Section = "showcase" | "components" | "templates" | "foundations" | "ai";
type ThemeMode = "light" | "dark";
type DensityMode = "comfortable" | "compact";
type PaletteMode = "washi" | "optical" | "gov-blue";

function parseHashRoute(): {
  section: Section;
  comp: string | null;
  tpl: TemplateId | null;
} {
  if (typeof window === "undefined") {
    return { section: "showcase", comp: null, tpl: null };
  }
  const raw = window.location.hash.replace(/^#\/?/, "");
  if (!raw || raw === "showcase") return { section: "showcase", comp: null, tpl: null };
  const [head, rest] = raw.split("/");
  if (head === "components") return { section: "components", comp: rest || null, tpl: null };
  if (head === "templates") return { section: "templates", comp: null, tpl: rest || null };
  if (head === "foundations") return { section: "foundations", comp: null, tpl: null };
  if (head === "ai" || head === "mcp") return { section: "ai", comp: null, tpl: null };
  return { section: "showcase", comp: null, tpl: null };
}

function WashiMark() {
  return (
    <span
      aria-hidden="true"
      className="flex size-6.5 shrink-0 items-center justify-center rounded-[6px] bg-accent text-accent-fg"
    >
      <svg width="13" height="13" viewBox="0 0 16 16" fill="none">
        <path
          d="M2.5 4.2L5.3 12.2L8 6.4L10.7 12.2L13.5 4.2"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function App() {
  const initialRoute = parseHashRoute();
  const [section, setSection] = useState<Section>(initialRoute.section);
  const [selectedComp, setSelectedComp] = useState<string | null>(initialRoute.comp);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId | null>(initialRoute.tpl);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchCursor, setSearchCursor] = useState(0);

  useEffect(() => {
    const nextHash =
      section === "components"
        ? selectedComp
          ? `#components/${selectedComp}`
          : "#components"
        : section === "templates"
          ? selectedTemplate
            ? `#templates/${selectedTemplate}`
            : "#templates"
          : section === "foundations"
            ? "#foundations"
            : section === "ai"
              ? "#ai"
              : "#showcase";
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, "", nextHash);
    }
  }, [section, selectedComp, selectedTemplate]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setSection(parsed.section);
      setSelectedComp(parsed.comp);
      setSelectedTemplate(parsed.tpl);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return (localStorage.getItem("washi-theme") as ThemeMode) || "light";
    } catch {
      return "light";
    }
  });
  const [density, setDensity] = useState<DensityMode>(() => {
    try {
      return (localStorage.getItem("washi-density") as DensityMode) || "comfortable";
    } catch {
      return "comfortable";
    }
  });
  const [palette, setPalette] = useState<PaletteMode>(() => {
    try {
      const saved = localStorage.getItem("washi-palette") as PaletteMode | null;
      if (saved === "washi" || saved === "optical" || saved === "gov-blue") return saved;
      return "washi";
    } catch {
      return "washi";
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("washi-theme", theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.density = density;
    try {
      localStorage.setItem("washi-density", density);
    } catch {}
  }, [density]);

  useEffect(() => {
    document.documentElement.dataset.palette = palette;
    try {
      localStorage.setItem("washi-palette", palette);
    } catch {}
  }, [palette]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const navLinks: Array<{ id: Section; label: string; mobileLabel?: string }> = [
    { id: "showcase", label: "总览" },
    { id: "components", label: "组件" },
    { id: "templates", label: "模板" },
    { id: "foundations", label: "规范" },
    { id: "ai", label: "MCP & Skill", mobileLabel: "MCP" },
  ];

  const openComponents = (componentId?: string) => {
    setSection("components");
    setSelectedComp(componentId ?? null);
  };

  const sidebarContent = (
    <nav aria-label="组件目录" className="flex h-full flex-col overflow-y-auto px-2.5 py-3">
      <button
        type="button"
        onClick={() => {
          setSection("components");
          setSelectedComp(null);
          setMobileMenuOpen(false);
        }}
        className={cn(
          "flex h-8 w-full cursor-pointer items-center rounded-[6px] px-2.5 text-left text-[13px] transition-colors",
          section === "components" && selectedComp === null
            ? "bg-accent-soft font-medium text-accent-soft-fg"
            : "text-fg-secondary hover:bg-surface-muted hover:text-fg"
        )}
      >
        全部组件
      </button>

      <div className="mt-4 flex flex-col gap-4">
        {CATEGORY_ORDER.map((cat) => {
          const items = COMPONENT_META.filter((c) => c.category === cat);
          return (
            <div key={cat}>
              <div className="px-2.5 pb-1 text-[11px] font-medium text-fg-muted">
                {CATEGORY_LABELS[cat]}
              </div>
              <div className="flex flex-col gap-0.5">
                {items.map((item) => {
                  const active = section === "components" && selectedComp === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSection("components");
                        setSelectedComp(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={cn(
                        "flex h-7.5 w-full cursor-pointer items-center rounded-[6px] px-2.5 text-left text-[13px] transition-colors",
                        active
                          ? "bg-accent-soft font-medium text-accent-soft-fg"
                          : "text-fg-secondary hover:bg-surface-muted hover:text-fg"
                      )}
                    >
                      <span className="truncate">{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </nav>
  );

  const q = searchQuery.trim().toLowerCase();
  const matchedComps = COMPONENT_META.filter(
    (c) => !q || c.name.toLowerCase().includes(q) || c.summary.toLowerCase().includes(q)
  );
  const matchedTemplates = ATLAS_TEMPLATES.filter(
    (t) =>
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.productName.toLowerCase().includes(q) ||
      t.atlasLabel.toLowerCase().includes(q) ||
      t.reference.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q)
  );

  const searchItems = [
    ...matchedComps.map((c) => ({
      key: `comp-${c.id}`,
      kind: "component" as const,
      title: c.name,
      meta: CATEGORY_LABELS[c.category],
      onSelect: () => {
        setSection("components");
        setSelectedComp(c.id);
        setSearchOpen(false);
      },
    })),
    ...matchedTemplates.map((t) => ({
      key: `tpl-${t.id}`,
      kind: "template" as const,
      title: `${t.productName} · ${t.title}`,
      meta: "模板",
      onSelect: () => {
        setSection("templates");
        setSelectedTemplate(t.id);
        setSearchOpen(false);
      },
    })),
  ];

  const activeSearchIndex =
    searchItems.length === 0 ? -1 : Math.min(searchCursor, searchItems.length - 1);

  const isShowcase = section === "showcase";

  return (
    <WashiProvider density={density}>
    <div
      className={cn(
        "flex h-dvh w-full flex-col overflow-hidden bg-canvas text-fg"
      )}
    >
      {/* Full-width Enterprise Sticky Top Header */}
      <div
        data-tauri-drag-region=""
        className="w-glass relative z-30 shrink-0"
      >
        <header className="mx-auto flex h-14 w-full max-w-[1280px] items-center justify-between gap-3 px-4 md:px-6">
          <div className="flex items-center gap-4 sm:gap-6">
            {section === "components" && (
              <span className="inline-flex md:hidden">
                <Button
                  variant="ghost"
                  size="sm"
                  iconOnly
                  aria-label="打开组件目录"
                  onPress={() => setMobileMenuOpen(true)}
                >
                  <Bars className="size-4" />
                </Button>
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                setSection("showcase");
                setSelectedComp(null);
              }}
              className="flex cursor-pointer items-center gap-2.5"
            >
              <WashiMark />
              <span className="text-[15px] font-semibold tracking-[-0.015em] text-fg">Washi</span>
              <span className="hidden rounded-[5px] bg-fill px-1.5 py-0.5 font-mono text-[11px] font-medium text-fg-muted sm:inline-block">
                2.3
              </span>
            </button>

            <nav aria-label="主导航" className="hidden items-center gap-1 md:flex">
              {navLinks.map((link) => {
                const active = section === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => {
                      setSection(link.id);
                      if (link.id === "templates") setSelectedTemplate(null);
                    }}
                    className={cn(
                      "inline-flex h-8 cursor-pointer items-center rounded-[6px] px-3 text-[13.5px] transition-colors",
                      active
                        ? "bg-accent-soft font-medium text-accent-soft-fg"
                        : "text-fg-secondary hover:bg-surface-muted hover:text-fg"
                    )}
                  >
                    {link.label}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSearchCursor(0);
                setSearchOpen(true);
              }}
              className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-[8px] bg-fill px-3 text-[12.5px] text-fg-muted transition-colors hover:bg-fill-hover hover:text-fg"
            >
              <Magnifier className="size-3.5" />
              <span className="hidden sm:inline">搜索组件或模板…</span>
              <kbd className="hidden rounded-[4px] border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-fg-secondary sm:inline">
                ⌘K
              </kbd>
            </button>

            <div
              role="group"
              aria-label="切换材质色阶"
              className="inline-flex h-8 items-center rounded-[8px] bg-fill p-0.5 text-[11.5px]"
            >
              {(
                [
                  { id: "washi", label: "和纸" },
                  { id: "optical", label: "瓷白" },
                  { id: "gov-blue", label: "政务蓝" },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={palette === p.id}
                  onClick={() => setPalette(p.id)}
                  className={cn(
                    "h-7 cursor-pointer rounded-[6px] px-2 font-medium transition-colors",
                    palette === p.id
                      ? "bg-surface text-fg shadow-thumb"
                      : "text-fg-muted hover:text-fg"
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <span title={density === "compact" ? "当前紧凑密度，点击切换舒适密度" : "当前舒适密度，点击切换紧凑密度"}>
              <Button
                variant="ghost"
                size="sm"
                iconOnly
                aria-label={density === "compact" ? "切换舒适密度" : "切换紧凑密度"}
                onPress={() => setDensity((d) => (d === "comfortable" ? "compact" : "comfortable"))}
              >
                <Sliders className="size-3.5" />
              </Button>
            </span>

            <span title={theme === "light" ? "切换暗色外观" : "切换浅色外观"}>
              <Button
                variant="ghost"
                size="sm"
                iconOnly
                aria-label={theme === "light" ? "切换暗色" : "切换浅色"}
                onPress={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
              >
                {theme === "light" ? <Moon className="size-3.5" /> : <Sun className="size-3.5" />}
              </Button>
            </span>

            {!isShowcase && (
              <span className="hidden pl-1 sm:inline-flex">
                <Button
                  variant="primary"
                  size="sm"
                  onPress={() => openComponents(selectedComp ?? "button")}
                >
                  组件文档
                </Button>
              </span>
            )}
          </div>
        </header>
      </div>

      {/* Mobile navigation strip */}
      <div className="flex shrink-0 items-center justify-center gap-1 border-b border-border bg-surface px-4 py-1.5 md:hidden">
        <div className="flex w-full items-center rounded-[6px] border border-border bg-surface-muted p-0.5">
          {navLinks.map((link) => {
            const active = section === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => {
                  setSection(link.id);
                  if (link.id === "templates") setSelectedTemplate(null);
                }}
                className={cn(
                  "flex-1 cursor-pointer rounded-[5px] py-1 text-center text-[12.5px] font-medium transition-colors",
                  active ? "bg-surface text-fg shadow-thumb" : "text-fg-secondary"
                )}
              >
                {link.mobileLabel ?? link.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Body */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {section === "components" && (
          <aside className="hidden h-full w-[228px] shrink-0 border-r border-border bg-surface md:flex">
            <div className="flex h-full w-full flex-col overflow-hidden">
              {sidebarContent}
            </div>
          </aside>
        )}

        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <button
              type="button"
              aria-label="关闭目录"
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[var(--w-scrim)] backdrop-blur-[2px]"
            />
            <aside className="relative z-10 flex h-full w-[264px] max-w-[82vw] flex-col bg-surface shadow-overlay">
              <div className="flex items-center justify-between border-b border-separator px-4 py-3">
                <span className="text-[13.5px] font-medium text-fg">组件</span>
                <Button variant="ghost" size="sm" iconOnly aria-label="关闭" onPress={() => setMobileMenuOpen(false)}>
                  <Xmark className="size-4" />
                </Button>
              </div>
              <div className="min-h-0 flex-1 overflow-hidden">{sidebarContent}</div>
            </aside>
          </div>
        )}

        {section === "showcase" && (
          <ShowcaseHomeView
            palette={palette}
            onPaletteChange={setPalette}
            theme={theme}
            onThemeChange={setTheme}
            density={density}
            onDensityChange={setDensity}
            onOpenComponents={openComponents}
            onOpenTemplates={() => {
              setSection("templates");
              setSelectedTemplate(null);
            }}
            onOpenFoundations={() => setSection("foundations")}
            onOpenAiTooling={() => setSection("ai")}
          />
        )}
        {section === "components" && (
          <Suspense
            fallback={
              <div className="flex flex-1 items-center justify-center">
                <Spinner size="md" />
              </div>
            }
          >
            <ComponentDocsView selectedId={selectedComp} onSelect={setSelectedComp} />
          </Suspense>
        )}
        {section === "templates" && (
          <Suspense
            fallback={
              <div className="flex flex-1 items-center justify-center">
                <Spinner size="md" />
              </div>
            }
          >
            <TemplatesView key={selectedTemplate ?? "list"} initialTemplate={selectedTemplate} />
          </Suspense>
        )}
        {section === "foundations" && (
          <Suspense
            fallback={
              <div className="flex flex-1 items-center justify-center">
                <Spinner size="md" />
              </div>
            }
          >
            <FoundationsView />
          </Suspense>
        )}
        {section === "ai" && (
          <Suspense
            fallback={
              <div className="flex flex-1 items-center justify-center">
                <Spinner size="md" />
              </div>
            }
          >
            <AiToolingView
              onOpenComponents={openComponents}
              onOpenFoundations={() => setSection("foundations")}
            />
          </Suspense>
        )}
      </div>

      {/* Quick Search Dialog (Full Keyboard Navigation · Nielsen H3 & H7) */}
      <Dialog open={searchOpen} onClose={() => setSearchOpen(false)} title="快速检索" size="md">
        <div className="flex flex-col gap-3 pb-2">
          <div className="flex items-center gap-2 rounded-[8px] border border-border-strong bg-surface-muted px-3 py-2 focus-within:border-accent focus-within:bg-surface">
            <Magnifier className="size-4 shrink-0 text-fg-muted" />
            <input
              autoFocus
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchCursor(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" && searchItems.length > 0) {
                  e.preventDefault();
                  setSearchCursor((i) => (i + 1) % searchItems.length);
                } else if (e.key === "ArrowUp" && searchItems.length > 0) {
                  e.preventDefault();
                  setSearchCursor((i) => (i - 1 + searchItems.length) % searchItems.length);
                } else if (e.key === "Enter" && activeSearchIndex >= 0) {
                  e.preventDefault();
                  searchItems[activeSearchIndex]?.onSelect();
                }
              }}
              placeholder="输入组件名、模板或关键词…"
              className="w-full bg-transparent text-[13.5px] text-fg placeholder:text-fg-muted focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="清空搜索词"
                onClick={() => {
                  setSearchQuery("");
                  setSearchCursor(0);
                }}
                className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-[5px] text-fg-muted transition-colors hover:bg-fill hover:text-fg"
              >
                <Xmark className="size-3.5" />
              </button>
            )}
          </div>

          <div role="listbox" aria-label="检索结果" className="max-h-72 overflow-y-auto">
            {matchedComps.length > 0 && (
              <div className="mb-3">
                <div className="px-2 pb-1 text-[11px] font-medium text-fg-muted">
                  组件（{matchedComps.length}）
                </div>
                <div className="flex flex-col gap-0.5">
                  {matchedComps.map((c, idx) => {
                    const active = idx === activeSearchIndex;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onMouseEnter={() => setSearchCursor(idx)}
                        onClick={() => {
                          setSection("components");
                          setSelectedComp(c.id);
                          setSearchOpen(false);
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2.5 py-2 text-left text-[13px] transition-colors",
                          active ? "bg-accent-soft text-accent-soft-fg" : "text-fg hover:bg-surface-muted"
                        )}
                      >
                        <span className="font-medium">{c.name}</span>
                        <span className={cn("text-[12px]", active ? "text-accent-soft-fg" : "text-fg-muted")}>
                          {CATEGORY_LABELS[c.category]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {matchedTemplates.length > 0 && (
              <div>
                <div className="px-2 pb-1 text-[11px] font-medium text-fg-muted">
                  模板（{matchedTemplates.length}）
                </div>
                <div className="flex flex-col gap-0.5">
                  {matchedTemplates.map((t, idx) => {
                    const globalIdx = matchedComps.length + idx;
                    const active = globalIdx === activeSearchIndex;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onMouseEnter={() => setSearchCursor(globalIdx)}
                        onClick={() => {
                          setSection("templates");
                          setSelectedTemplate(t.id);
                          setSearchOpen(false);
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between rounded-[7px] px-2.5 py-2 text-left text-[13px] transition-colors",
                          active ? "bg-accent-soft text-accent-soft-fg" : "text-fg hover:bg-surface-muted"
                        )}
                      >
                        <span className="truncate font-medium">
                          {t.productName} · {t.title}
                        </span>
                        <span className={cn("shrink-0 text-[12px]", active ? "text-accent-soft-fg" : "text-fg-muted")}>
                          {t.atlasLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {searchItems.length === 0 && (
              <div className="flex flex-col items-center gap-2 py-8 text-center text-[13px] text-fg-muted">
                <span>未找到与「{searchQuery}」匹配的组件或模板</span>
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="cursor-pointer rounded-[7px] px-2.5 py-1 text-[12px] font-medium text-accent transition-colors hover:bg-accent-soft"
                >
                  清空搜索条件
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-separator pt-2 text-[11.5px] text-fg-muted">
            <span>↑↓ 选择 · Enter 打开 · Esc 关闭</span>
            <span className="w-num">共 {searchItems.length} 项</span>
          </div>
        </div>
      </Dialog>

      <Toast.Provider placement="bottom end" />
    </div>
    </WashiProvider>
  );
}
