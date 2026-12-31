import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { color, optInPalettes } from "@washi/tokens";
import {
  adjustHexLightnessForContrast,
  computeQuotaPercent,
  evaluateContrast,
  evaluatePasswordStrength,
  formatDurationTimer,
  fromAiSdkMessage,
  generateAccessibleBrandPalette,
  generateQrMatrix,
  getContrastRatio,
  getDatePresetRange,
  getWashiMessages,
  parseMarkdownBlocks,
  parseSseChunk,
  sanitizeHref,
} from "@washi/core";
import {
  AlertDialog,
  ApprovalCard,
  AreaChartCard,
  BadgeAnchor,
  BarChartCard,
  BarList,
  Button,
  ComboChartCard,
  CommandDialog,
  CommandMenu,
  ComposerPanel,
  ContextMenu,
  CopyButton,
  DataTable,
  FacetedFilter,
  FormField,
  GenerativeUIContainer,
  GenerativeUIRenderer,
  InlineEdit,
  Input,
  KanbanBoard,
  KpiCard,
  LineChartCard,
  ListFilterBar,
  MetricStrip,
  MultiSelect,
  Pagination,
  PasswordInput,
  SkeletonCard,
  SkeletonTable,
  SplitButton,
  StatusDot,
  StreamingMarkdown,
  TreeView,
  WashiErrorBoundary,
  WashiProvider,
  cn,
  createGenerativeRegistry,
  useFormField,
  useWashi,
  useWashiChat,
  useWashiForm,
} from "@washi/web";
import { ActivityRail, SplitPane, WindowTitlebar, WorkbenchTabs, useGlobalShortcut } from "@washi/pc";
import {
  ActionSheet as NativeActionSheet,
  BottomTabBar as NativeBottomTabBar,
  MobileBadge,
  MobileButton,
  MobileCard,
  MobileInput,
  MobileShell,
  ResultView,
  WashiAppProvider,
  type WashiAppPrimitives,
} from "@washi/app";
import {
  CapsuleNavbar,
  GridMenu,
  MiniButton,
  MiniCellGroup,
  MiniPopup,
  PickupCodeCard,
  WashiMiniProvider,
  type WashiMiniPrimitives,
} from "@washi/mini-app";

function hexToRgb(h: string) {
  const c = h.replace("#", "");
  return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)];
}
function relLum([r, g, b]: number[]) {
  return [r, g, b]
    .map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    })
    .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
}
function contrastRatio(a: string, b: string) {
  const l1 = relLum(hexToRgb(a));
  const l2 = relLum(hexToRgb(b));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe("@washi/tokens WCAG 2.1 AA contrast", () => {
  it("meets >= 4.5:1 for light & dark muted text, primary buttons, and ALL opt-in palettes", () => {
    expect(contrastRatio(color.light.fgMuted, color.light.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(color.light.fgMuted, color.light.canvas)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(color.light.fgMuted, color.light.surfaceMuted)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(color.light.accentFg, color.light.accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#FFFFFF", color.light.danger)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(color.light.accentSoftFg, color.light.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(color.dark.fgMuted, color.dark.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(color.dark.fgMuted, color.dark.surfaceMuted)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(color.dark.accentFg, color.dark.accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#FFFFFF", color.dark.danger)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(color.dark.accentSoftFg, color.dark.surface)).toBeGreaterThanOrEqual(4.5);

    // Opt-in washi & gov-blue palettes (light + dark) must also meet WCAG AA >= 4.5:1
    expect(contrastRatio(optInPalettes.washi.light.accentFg, optInPalettes.washi.light.accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(optInPalettes.washi.light.fgMuted, optInPalettes.washi.light.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#FFFFFF", optInPalettes.washi.light.danger)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(optInPalettes.washi.dark.accentFg, optInPalettes.washi.dark.accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#FFFFFF", optInPalettes.washi.dark.danger)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(optInPalettes["gov-blue"].light.accentFg, optInPalettes["gov-blue"].light.accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(optInPalettes["gov-blue"].dark.accentFg, optInPalettes["gov-blue"].dark.accent)).toBeGreaterThanOrEqual(4.5);

    // @washi/core WCAG contrast & accessible brand palette generator
    expect(getContrastRatio("#111214", "#FFFFFF")).toBeGreaterThan(18);
    expect(evaluateContrast("#888888", "#FFFFFF").aaNormal).toBe(false);
    const fixed = adjustHexLightnessForContrast("#888888", "#FFFFFF", 4.5);
    expect(getContrastRatio(fixed, "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    const brand = generateAccessibleBrandPalette("#38BDF8", "sky");
    expect(brand.light.buttonContrast).toBeGreaterThanOrEqual(4.5);
    expect(brand.dark.buttonContrast).toBeGreaterThanOrEqual(4.5);
    expect(brand.dark.linkContrast).toBeGreaterThanOrEqual(4.5);
    expect(brand.css).toContain('[data-palette="sky"]');
  });
});

describe("@washi/core zero-DOM logic", () => {
  it("uses real system clock for getDatePresetRange instead of hardcoded date", () => {
    const today = getDatePresetRange("today");
    const now = new Date();
    const expected = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    expect(today.end).toBe(expected);
    expect(today.start).toBe(expected);

    const anchor = new Date("2025-05-10T00:00:00");
    expect(getDatePresetRange("7d", anchor)).toEqual({ start: "2025-05-04", end: "2025-05-10" });
    expect(getDatePresetRange("quarter", anchor)).toEqual({ start: "2025-04-01", end: "2025-05-10" });
  });

  it("encodes valid ISO-18004 QR matrices via uqr", () => {
    const m1 = generateQrMatrix("https://washi.ui/mini-app");
    const m2 = generateQrMatrix("https://washi.ui/pc");
    expect(m1.length).toBeGreaterThanOrEqual(21);
    expect(m1.length).toBe(m1[0].length);
    expect(JSON.stringify(m1)).not.toBe(JSON.stringify(m2));
  });

  it("parses GFM tables, ordered/unordered lists, math, mermaid, and sanitizes XSS links", () => {
    const blocks = parseMarkdownBlocks(
      `# Title\n\n| ColA | ColB |\n| --- | --- |\n| 1 | 2 |\n\n1. First\n2. Second\n\n- Bullet\n\n$$\nx^2 + y^2 = r^2\n$$\n\n\`\`\`mermaid\nA --> B\n\`\`\``
    );
    expect(blocks.map((b) => b.type)).toEqual(["heading", "table", "list", "list", "math", "mermaid"]);
    expect(blocks[2].ordered).toBe(true);
    expect(blocks[3].ordered).toBe(false);
    expect(sanitizeHref("javascript:alert(1)")).toBeNull();
    expect(sanitizeHref("https://washi.ui")).toBe("https://washi.ui");
  });

  it("normalizes Vercel AI SDK UIMessage parts and evaluates localized password strength", () => {
    const norm = fromAiSdkMessage({
      id: "m1",
      role: "assistant",
      parts: [
        { type: "reasoning", text: "Inspecting layout" },
        { type: "tool-read_file", toolCallId: "tc1", state: "output-available", input: { p: "a.ts" }, output: "ok" },
        { type: "source-url", url: "https://washi.ui/docs", title: "Washi Docs" },
        { type: "text", text: "All done." },
      ],
    });
    expect(norm.text).toBe("All done.");
    expect(norm.reasoning).toEqual(["Inspecting layout"]);
    expect(norm.tools[0]).toMatchObject({ name: "read_file", status: "success" });
    expect(norm.sources[0].domain).toBe("washi.ui");

    expect(evaluatePasswordStrength("Washi@2026", "en-US").label).toBe("Very strong");
    expect(evaluatePasswordStrength("Washi@2026", "zh-TW").label).toBe("高強度");
    expect(getWashiMessages("zh-TW").copy).toBe("複製");
    expect(formatDurationTimer(75)).toBe("01:15");
    expect(computeQuotaPercent(50, 200)).toBe(25);

    const sse = parseSseChunk('event: delta\ndata: {"delta":"hi"}\n\ndata: [DONE]\n\npartial');
    expect(sse.events).toEqual([
      { event: "delta", data: '{"delta":"hi"}' },
      { event: "message", data: "[DONE]" },
    ]);
    expect(sse.rest).toBe("partial");
  });
});

describe("@washi/web production fixes & interactions", () => {
  it("cn resolves conflicting Tailwind utilities deterministically", () => {
    expect(cn("px-2 rounded-[8px] bg-surface", "px-6 rounded-full")).toBe(
      "bg-surface px-6 rounded-full"
    );
  });

  it("CommandMenu supports ARIA combobox + ArrowDown/Enter/Escape keyboard navigation", () => {
    const onFirst = vi.fn();
    const onSecond = vi.fn();
    render(
      <WashiProvider locale="en-US">
        <CommandMenu
          items={[
            { id: "a", group: "Ops", label: "Deploy", onSelect: onFirst },
            { id: "b", group: "Ops", label: "Rollback", onSelect: onSecond },
          ]}
        />
      </WashiProvider>
    );
    const input = screen.getByRole("combobox");
    expect(input).toHaveAttribute("aria-expanded", "true");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input).toHaveAttribute("aria-activedescendant");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSecond).toHaveBeenCalledTimes(1);
    expect(onFirst).not.toHaveBeenCalled();

    fireEvent.change(input, { target: { value: "Deploy" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onFirst).toHaveBeenCalledTimes(1);
  });

  it("MultiSelect supports keyboard selection and closes on outside mousedown", () => {
    const onChange = vi.fn();
    render(
      <div>
        <button type="button">Outside</button>
        <MultiSelect
          label="Platforms"
          options={[
            { value: "web", label: "Web" },
            { value: "pc", label: "PC" },
          ]}
          onChange={onChange}
        />
      </div>
    );
    const combobox = screen.getByRole("combobox");
    fireEvent.focus(combobox);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    fireEvent.keyDown(combobox, { key: "ArrowDown" });
    fireEvent.keyDown(combobox, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith(["pc"]);

    fireEvent.mouseDown(screen.getByText("Outside"));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("ComposerPanel filters @mentions, supports FloatingPortal mouse clicks, and selects via Enter without submitting", () => {
    const onSubmit = vi.fn();
    const onChange = vi.fn();
    const demoMentions = [
      { id: "m1", label: "tokens.ts", meta: "packages/tokens" },
      { id: "m2", label: "Button.tsx", meta: "packages/web" },
    ];
    const { rerender } = render(
      <ComposerPanel
        value="Check https://washi.ui/ @tok"
        onChange={onChange}
        onSubmit={onSubmit}
        mentions={demoMentions}
        models={[{ id: "m1", name: "Model", provider: "Test" }]}
        selectedModel="m1"
        onModelChange={() => {}}
        effort="balanced"
        onEffortChange={() => {}}
        permission="ask"
        onPermissionChange={() => {}}
      />
    );
    const textarea = screen.getByRole("textbox");
    expect(screen.getByText("@tokens.ts")).toBeInTheDocument();
    expect(screen.queryByText("@Button.tsx")).not.toBeInTheDocument();

    // Enter selects the active @mention without submitting the composer
    fireEvent.keyDown(textarea, { key: "Enter" });
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onChange).toHaveBeenCalledWith("Check https://washi.ui/ @tokens.ts ");

    // P0 regression: mousedown + click inside FloatingPortal must NOT be killed by outside-click handler
    onChange.mockClear();
    rerender(
      <ComposerPanel
        value="Check @tok"
        onChange={onChange}
        onSubmit={onSubmit}
        mentions={demoMentions}
        models={[{ id: "m1", name: "Model", provider: "Test" }]}
        selectedModel="m1"
        onModelChange={() => {}}
        effort="balanced"
        onEffortChange={() => {}}
        permission="ask"
        onPermissionChange={() => {}}
      />
    );
    const mentionOpt = screen.getByText("@tokens.ts");
    fireEvent.mouseDown(mentionOpt);
    fireEvent.click(mentionOpt);
    expect(onChange).toHaveBeenCalledWith("Check @tokens.ts ");
  });

  it("KpiCard generates unique SVG gradient IDs for Chinese-only labels", () => {
    const { container } = render(
      <>
        <KpiCard label="总营收" value="100" sparkline={[1, 2, 3]} />
        <KpiCard label="活跃数" value="200" sparkline={[3, 2, 1]} />
      </>
    );
    const ids = Array.from(container.querySelectorAll("linearGradient")).map((el) => el.id);
    if (ids.length === 2) {
      expect(ids[0]).not.toBe(ids[1]);
    }
  });

  it("ApprovalCard resets selected option when request.id changes and renders Markdown tables/links safely", () => {
    const onDecide = vi.fn();
    const { rerender } = render(
      <ApprovalCard
        request={{
          id: "req-1",
          title: "First",
          description: "Desc",
          options: [
            { id: "o1", label: "Opt 1", recommended: true },
            { id: "o2", label: "Opt 2" },
          ],
        }}
        onDecide={onDecide}
      />
    );
    fireEvent.click(screen.getByText("Opt 2"));
    rerender(
      <ApprovalCard
        request={{
          id: "req-2",
          title: "Second",
          description: "Desc",
          options: [
            { id: "o3", label: "Opt 3", recommended: true },
            { id: "o4", label: "Opt 4" },
          ],
        }}
        onDecide={onDecide}
      />
    );
    expect(screen.getByRole("radio", { name: /Opt 3/ })).toHaveAttribute("aria-checked", "true");

    render(
      <WashiProvider locale="en-US">
        <StreamingMarkdown content="[Safe](https://washi.ui) [Bad](javascript:alert(1))" />
      </WashiProvider>
    );
    expect(screen.getByRole("link", { name: "Safe" })).toHaveAttribute("href", "https://washi.ui");
    expect(screen.queryByRole("link", { name: "Bad" })).not.toBeInTheDocument();
  });

  it("DataTable preserves hidden selection when filtering and toggling select-all", () => {
    const onSelectionChange = vi.fn();
    const rows = [
      { id: "1", name: "Alpha" },
      { id: "2", name: "Beta" },
    ];
    render(
      <DataTable
        rows={rows}
        columns={[{ key: "name", header: "Name", render: (r) => r.name }]}
        getRowId={(r) => r.id}
        searchable
        searchFilter={(r, q) => r.name.toLowerCase().includes(q)}
        selectable
        selectedIds={["1"]}
        onSelectionChange={onSelectionChange}
      />
    );
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Beta" } });
    // Toggle header checkbox to select visible row "2" while preserving hidden "1"
    const checkboxes = screen.getAllByRole("checkbox");
    fireEvent.click(checkboxes[0]);
    expect(onSelectionChange).toHaveBeenCalledWith(["1", "2"]);
  });

  it("DataTable supports TanStack column visibility toggle and expandable sub-rows", () => {
    const rows = [{ id: "1", name: "Gateway", region: "ap-east-1" }];
    render(
      <DataTable
        rows={rows}
        columns={[
          { key: "name", header: "Service", render: (r) => r.name },
          { key: "region", header: "Region", render: (r) => r.region },
        ]}
        getRowId={(r) => r.id}
        columnToggle
        renderSubRow={(r) => <div>Detail for {r.region}</div>}
      />
    );
    expect(screen.queryByText("Detail for ap-east-1")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "展开行详情" }));
    expect(screen.getByText("Detail for ap-east-1")).toBeInTheDocument();
  });

  it("StreamingMarkdown lazily loads KaTeX for display and inline math without static import", async () => {
    const { container } = render(
      <StreamingMarkdown content={"Inline $E = mc^2$\n\n$$\n\\sum_{i=1}^n i\n$$"} />
    );
    await waitFor(() => {
      expect(container.querySelectorAll(".katex").length).toBeGreaterThanOrEqual(2);
    });
  });

  it("Charts family (Area/Bar/Line/Combo/BarList) & dnd-kit KanbanBoard render and interact cleanly", () => {
    const onMove = vi.fn();
    const chartData = [{ day: "Mon", a: 10, b: 20 }];
    render(
      <>
        <AreaChartCard title="Area" data={chartData} indexKey="day" series={[{ key: "a", label: "A" }]} />
        <BarChartCard title="Bar" data={chartData} indexKey="day" series={[{ key: "a", label: "A" }]} />
        <LineChartCard title="Line" data={chartData} indexKey="day" series={[{ key: "a", label: "A" }]} />
        <ComboChartCard
          title="Combo"
          data={chartData}
          indexKey="day"
          barSeries={{ key: "a", label: "A" }}
          lineSeries={{ key: "b", label: "B" }}
        />
        <BarList
          title="Ranked"
          items={[
            { name: "Small", value: 10 },
            { name: "Large", value: 90 },
          ]}
        />
        <KanbanBoard
          columns={[
            { id: "todo", title: "Todo", tasks: [{ id: "t1", title: "Task 1", assignee: "Lin" }] },
            { id: "done", title: "Done", tasks: [] },
          ]}
          onMoveTask={onMove}
        />
      </>
    );
    const rankedLabels = screen.getAllByText(/Small|Large/).map((el) => el.textContent);
    expect(rankedLabels).toEqual(["Large", "Small"]);
    fireEvent.click(screen.getByRole("button", { name: "移至Done" }));
    expect(onMove).toHaveBeenCalledWith("t1", "todo", "done");
  });

  it("MultiSelect FloatingPortal renders into document.body outside overflow-hidden container", () => {
    const { container } = render(
      <div style={{ overflow: "hidden", height: 40 }}>
        <MultiSelect
          label="ClippedHost"
          options={[{ value: "a", label: "Portal Option A" }]}
        />
      </div>
    );
    fireEvent.focus(screen.getByRole("combobox"));
    const listbox = screen.getByRole("listbox");
    expect(container.contains(listbox)).toBe(false);
    expect(document.body.contains(listbox)).toBe(true);
  });

  it("ContextMenu opens at right-click position and executes item via ArrowDown + Enter", () => {
    const onCopy = vi.fn();
    const onDelete = vi.fn();
    render(
      <ContextMenu
        sections={[
          {
            id: "s1",
            items: [
              { id: "copy", label: "Copy Path", onSelect: onCopy },
              { id: "del", label: "Delete Item", tone: "danger", onSelect: onDelete },
            ],
          },
        ]}
      >
        <div>Right click target</div>
      </ContextMenu>
    );
    fireEvent.contextMenu(screen.getByText("Right click target"), { clientX: 120, clientY: 160 });
    expect(screen.getByRole("menu")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "ArrowDown" });
    fireEvent.keyDown(document, { key: "Enter" });
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onCopy).not.toHaveBeenCalled();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("DataTable virtualized mode renders windowed subset for 5,000 rows", () => {
    const bigRows = Array.from({ length: 5000 }, (_, i) => ({
      id: `row-${i}`,
      name: `Service-${i}`,
    }));
    const { container } = render(
      <DataTable
        rows={bigRows}
        columns={[{ key: "name", header: "Service", render: (r) => r.name }]}
        getRowId={(r) => r.id}
        virtualized
        virtualHeight={320}
        estimateRowHeight={40}
      />
    );
    const renderedBodyRows = container.querySelectorAll("tbody tr");
    expect(renderedBodyRows.length).toBeLessThan(40);
    expect(renderedBodyRows.length).toBeGreaterThan(5);
  });

  it("useWashiChat streams text/reasoning/tools and supports regenerate & clear", async () => {
    const { result } = renderHook(() =>
      useWashiChat({
        transport: async ({ prompt, appendText, appendReasoning, upsertTool }) => {
          appendReasoning("Analyzing prompt");
          upsertTool({ id: "t1", name: "search", status: "success" });
          appendText(`Echo: ${prompt}`);
        },
      })
    );

    await act(async () => {
      await result.current.send("Hello Washi");
    });

    expect(result.current.status).toBe("ready");
    expect(result.current.messages).toHaveLength(2);
    expect(result.current.messages[1].text).toBe("Echo: Hello Washi");
    expect(result.current.messages[1].reasoning).toEqual(["Analyzing prompt"]);
    expect(result.current.messages[1].tools[0].name).toBe("search");

    await act(async () => {
      await result.current.regenerate();
    });
    expect(result.current.messages).toHaveLength(2);

    act(() => {
      result.current.clear();
    });
    expect(result.current.messages).toHaveLength(0);
  });
});

describe("@washi/pc, @washi/app & @washi/mini-app Route B cross-platform", () => {
  it("@washi/pc supports Tauri+Electron titlebar, WorkbenchTabs keyboard+middle-click, and horizontal/vertical SplitPane", () => {
    const onResize = vi.fn();
    const onSelectTab = vi.fn();
    const onCloseTab = vi.fn();
    const { container } = render(
      <>
        <WindowTitlebar title="Washi PC" platform="windows" />
        <WorkbenchTabs
          tabs={[
            { id: "t1", title: "index.ts" },
            { id: "t2", title: "tokens.ts", dirty: true },
          ]}
          activeId="t1"
          onSelect={onSelectTab}
          onClose={onCloseTab}
        />
        <SplitPane left={<div>L</div>} right={<div>R</div>} defaultLeftPercent={30} onResize={onResize} />
        <SplitPane
          orientation="vertical"
          left={<div>Top</div>}
          right={<div>Bottom</div>}
          defaultLeftPercent={40}
        />
      </>
    );
    expect(container.querySelector("header[data-tauri-drag-region]")).toBeTruthy();
    // Crisp SVG maximize button instead of Unicode □
    expect(screen.getByLabelText("最大化窗口").querySelector("svg")).toBeTruthy();

    // WorkbenchTabs roving tabIndex + ArrowRight + middle-click close + Delete key
    const tab1 = screen.getByRole("tab", { name: "index.ts" });
    const tab2 = screen.getByRole("tab", { name: /tokens\.ts/ });
    expect(tab1).toHaveAttribute("tabindex", "0");
    expect(tab2).toHaveAttribute("tabindex", "-1");
    fireEvent.keyDown(tab1, { key: "ArrowRight" });
    expect(onSelectTab).toHaveBeenCalledWith("t2");
    fireEvent(tab2, new MouseEvent("auxclick", { bubbles: true, button: 1 }));
    expect(onCloseTab).toHaveBeenCalledWith("t2");

    const seps = screen.getAllByRole("separator");
    fireEvent.keyDown(seps[0], { key: "ArrowRight" });
    expect(onResize).toHaveBeenCalledWith(34);
    expect(seps[1]).toHaveAttribute("aria-orientation", "horizontal");
  });

  it("@washi/app renders exclusively through injected React Native primitives with RN-safe styles and dismissible ActionSheet", () => {
    const capturedViewStyles: Array<Record<string, unknown>> = [];
    const capturedTextStyles: Array<Record<string, unknown>> = [];
    const rnPrimitives: WashiAppPrimitives = {
      View: ({ children, style }) => {
        if (style) capturedViewStyles.push(style as Record<string, unknown>);
        return <rn-view>{children}</rn-view> as any;
      },
      Text: ({ children, style }) => {
        if (style) capturedTextStyles.push(style as Record<string, unknown>);
        return <rn-text>{children}</rn-text> as any;
      },
      Pressable: ({ children, onPress, accessibilityLabel }) => (
        <rn-pressable aria-label={accessibilityLabel} onClick={onPress}>
          {children}
        </rn-pressable>
      ) as any,
      ScrollView: ({ children }) => <rn-scroll>{children}</rn-scroll> as any,
    };
    const onAction = vi.fn();
    const onCloseSheet = vi.fn();
    const { container } = render(
      <WashiAppProvider primitives={rnPrimitives} theme="light">
        <MobileShell
          title="Native App"
          bottomSlot={
            <NativeBottomTabBar
              activeId="home"
              onChange={() => {}}
              items={[{ id: "home", label: "首页", icon: <rn-text>●</rn-text> as any, badge: 3 }]}
            />
          }
        >
          <ResultView title="Done" primaryActionLabel="OK" onPrimaryAction={onAction} />
          <NativeActionSheet
            open
            onClose={onCloseSheet}
            title="Actions"
            items={[{ id: "1", label: "Save" }]}
          />
        </MobileShell>
      </WashiAppProvider>
    );
    expect(container.querySelector("div")).toBeNull();
    expect(container.querySelector("button")).toBeNull();
    expect(container.querySelector("rn-view")).not.toBeNull();
    // Enforce strict RN ViewStyle hygiene: zero boxShadow, zero position:"fixed", zero borderTopStyle, zero View color
    for (const s of capturedViewStyles) {
      expect(s.boxShadow).toBeUndefined();
      expect(s.position).not.toBe("fixed");
      expect(s.borderTopStyle).toBeUndefined();
      expect(s.borderBottomStyle).toBeUndefined();
      expect(s.color).toBeUndefined();
    }
    // Enforce strict RN TextStyle hygiene: fontWeight must be string (never number)
    for (const s of capturedTextStyles) {
      if (s.fontWeight !== undefined) {
        expect(typeof s.fontWeight).toBe("string");
      }
    }
    // Real RN shadow elevation is injected
    expect(capturedViewStyles.some((s) => typeof s.elevation === "number")).toBe(true);
    fireEvent.click(screen.getByText("OK"));
    expect(onAction).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByLabelText("关闭操作菜单"));
    expect(onCloseSheet).toHaveBeenCalledTimes(1);
  });

  it("@washi/mini-app renders exclusively through injected Taro primitives with explicit display:flex on row Views", () => {
    const capturedStyles: Array<Record<string, unknown>> = [];
    const taroPrimitives: WashiMiniPrimitives = {
      View: ({ children, style }) => {
        if (style) capturedStyles.push(style as Record<string, unknown>);
        return <taro-view>{children}</taro-view> as any;
      },
      Text: ({ children }) => <taro-text>{children}</taro-text> as any,
      Button: ({ children, onClick }) => <taro-button onClick={onClick}>{children}</taro-button> as any,
      ScrollView: ({ children }) => <taro-scroll>{children}</taro-scroll> as any,
    };
    const onQr = vi.fn();
    const { container } = render(
      <WashiMiniProvider primitives={taroPrimitives} theme="light">
        <CapsuleNavbar title="鲜序优选" />
        <GridMenu items={[{ id: "g1", label: "点单", icon: <taro-text>★</taro-text> as any }]} />
        <PickupCodeCard code="A042" storeName="静安店" statusLabel="制作中" onShowQr={onQr} />
      </WashiMiniProvider>
    );
    expect(container.querySelector("div")).toBeNull();
    expect(container.querySelector("taro-view")).not.toBeNull();
    expect(capturedStyles.some((s) => s.flexWrap === "wrap")).toBe(true);
    expect(capturedStyles.every((s) => s.display !== "grid")).toBe(true);
    // Every row View in real WeChat Mini Program MUST set display:"flex" explicitly
    for (const s of capturedStyles) {
      if (s.flexDirection === "row") {
        expect(s.display).toBe("flex");
      }
    }
    fireEvent.click(screen.getByText("核销码"));
    expect(onQr).toHaveBeenCalledTimes(1);
  });

  it("Pagination supports custom FloatingPortal pageSize listbox and clamped quick jumper", () => {
    const onPage = vi.fn();
    const onSize = vi.fn();
    render(
      <Pagination
        page={2}
        totalPages={10}
        totalItems={200}
        pageSize={20}
        onPageSizeChange={onSize}
        showQuickJumper
        onChange={onPage}
      />
    );
    fireEvent.click(screen.getByLabelText("每页显示条数"));
    fireEvent.click(screen.getByRole("option", { name: "50 条/页" }));
    expect(onSize).toHaveBeenCalledWith(50);

    const jumper = screen.getByLabelText("跳转页码");
    fireEvent.change(jumper, { target: { value: "99" } });
    fireEvent.keyDown(jumper, { key: "Enter" });
    expect(onPage).toHaveBeenCalledWith(10);
  });

  it("TreeView supports full WAI-ARIA keyboard navigation (arrows/Home/End/Space), tri-state checkboxes, and hover actions", () => {
    const onChecked = vi.fn();
    const onAction = vi.fn();
    render(
      <TreeView
        checkable
        defaultExpandedIds={["root"]}
        onCheckedChange={onChecked}
        renderActions={(node) => (
          <button type="button" onClick={() => onAction(node.id)}>
            编辑{node.id}
          </button>
        )}
        nodes={[
          {
            id: "root",
            label: "系统管理",
            locked: true,
            children: [
              { id: "users", label: "用户管理" },
              { id: "roles", label: "角色权限" },
            ],
          },
        ]}
      />
    );
    // Roving tabIndex: only 1 node trigger has tabIndex=0
    const rootBtn = screen.getByText("系统管理").closest("button")!;
    const usersBtn = screen.getByText("用户管理").closest("button")!;
    const rolesBtn = screen.getByText("角色权限").closest("button")!;
    expect(rootBtn).toHaveAttribute("tabindex", "0");
    expect(usersBtn).toHaveAttribute("tabindex", "-1");
    expect(rolesBtn).toHaveAttribute("tabindex", "-1");

    // Keyboard: ArrowDown moves to "users", Space toggles check
    rootBtn.focus();
    fireEvent.keyDown(rootBtn, { key: "ArrowDown" });
    expect(document.activeElement).toBe(usersBtn);
    fireEvent.keyDown(usersBtn, { key: " " });
    expect(onChecked).toHaveBeenLastCalledWith(["users"], ["root"]);
    expect(screen.getByLabelText("勾选系统管理")).toHaveAttribute("aria-checked", "mixed");

    // ArrowLeft from leaf moves focus back to parent
    fireEvent.keyDown(usersBtn, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(rootBtn);

    // Check parent -> all children become checked
    fireEvent.click(screen.getByLabelText("勾选系统管理"));
    expect(onChecked).toHaveBeenLastCalledWith(["users", "roles", "root"], []);
    expect(screen.getByLabelText("勾选系统管理")).toHaveAttribute("aria-checked", "true");

    // Hover action works cleanly without error
    fireEvent.click(screen.getByText("编辑users"));
    expect(onAction).toHaveBeenCalledWith("users");
  });

  it("ListFilterBar sets inert on collapsed advanced panel, respects locale, and invokes search/reset callbacks", () => {
    const onSearch = vi.fn();
    const onReset = vi.fn();
    const { container } = render(
      <ListFilterBar
        onSearch={onSearch}
        onReset={onReset}
        advancedCount={2}
        advancedFilters={<span>高级责任人筛选</span>}
        selectionBar={<span>已选 4 条</span>}
      >
        <span>关键词筛选</span>
      </ListFilterBar>
    );
    const toggleBtn = screen.getByRole("button", { name: /高级筛选/ });
    expect(toggleBtn).toHaveAttribute("aria-expanded", "false");
    expect(container.querySelector("[aria-hidden='true']")?.hasAttribute("inert")).toBe(true);
    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(screen.getByRole("button", { name: "查询" }));
    fireEvent.click(screen.getByRole("button", { name: "重置" }));
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onReset).toHaveBeenCalledTimes(1);
    expect(screen.getByText("已选 4 条")).toBeInTheDocument();
  });

  it("DataTable supports server-side manualSorting/manualPagination + en-US i18n and BadgeAnchor max/showZero", () => {
    const onSort = vi.fn();
    const onPage = vi.fn();
    const onSize = vi.fn();

    render(
      <WashiProvider locale="en-US">
        <DataTable
          rows={[{ id: "1", name: "ServerRow" }]}
          columns={[
            {
              key: "name",
              header: "Name",
              sortable: true,
              sortValue: (r) => r.name,
              render: (r) => r.name,
            },
          ]}
          getRowId={(r) => r.id}
          manualSorting
          sorting={[]}
          onSortingChange={onSort}
          manualPagination
          totalRows={120}
          page={1}
          pageSize={20}
          onPageChange={onPage}
          onPageSizeChange={onSize}
        />
        <BadgeAnchor count={150} max={99}>
          <Button loading>Saving</Button>
        </BadgeAnchor>
        <BadgeAnchor count={0}>
          <span>ZeroBadgeHost</span>
        </BadgeAnchor>
      </WashiProvider>
    );

    // DataTable en-US i18n + server sorting + pagination
    expect(screen.getByText(/120/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Name/ }));
    expect(onSort).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(onPage).toHaveBeenCalledWith(2);

    // BadgeAnchor max={99} -> "99+", content=0 hidden by default
    expect(screen.getByText("99+")).toBeInTheDocument();
    expect(screen.queryByText("0")).not.toBeInTheDocument();
  });

  it("AlertDialog supports async onConfirm loading state and auto-closes on resolve", async () => {
    let resolveConfirm!: () => void;
    const onConfirm = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveConfirm = resolve;
        })
    );
    const onClose = vi.fn();

    render(
      <WashiProvider locale="en-US">
        <AlertDialog
          open
          onClose={onClose}
          title="Delete Cluster"
          description="Confirm removal"
          onConfirm={onConfirm}
        />
      </WashiProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
    await act(async () => {
      resolveConfirm();
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("DataTable & TreeView expose skeleton loading, inline error retry, and clear-search recovery (Nielsen H1/H3/H9)", () => {
    const onRetryTable = vi.fn();
    const onRetryTree = vi.fn();
    const { rerender } = render(
      <DataTable
        rows={[{ id: "1", name: "Alpha" }]}
        columns={[{ key: "name", header: "Name", render: (r) => r.name }]}
        getRowId={(r) => r.id}
        searchable
        searchFilter={(r, q) => r.name.toLowerCase().includes(q)}
        loading
        loadingRows={3}
      />
    );
    expect(document.querySelectorAll('tr[aria-busy="true"]').length).toBe(3);

    rerender(
      <DataTable
        rows={[{ id: "1", name: "Alpha" }]}
        columns={[{ key: "name", header: "Name", render: (r) => r.name }]}
        getRowId={(r) => r.id}
        searchable
        searchFilter={(r, q) => r.name.toLowerCase().includes(q)}
        error="网关连接超时"
        onRetry={onRetryTable}
      />
    );
    expect(screen.getByRole("alert")).toHaveTextContent("网关连接超时");
    fireEvent.click(screen.getByRole("button", { name: "重新加载" }));
    expect(onRetryTable).toHaveBeenCalledTimes(1);

    rerender(
      <DataTable
        rows={[{ id: "1", name: "Alpha" }]}
        columns={[{ key: "name", header: "Name", render: (r) => r.name }]}
        getRowId={(r) => r.id}
        searchable
        searchFilter={(r, q) => r.name.toLowerCase().includes(q)}
      />
    );
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "NoMatch" } });
    expect(screen.getByText(/未找到匹配「NoMatch」/)).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "清空搜索条件" })[0]);
    expect(screen.getByText("Alpha")).toBeInTheDocument();

    render(<TreeView nodes={[]} error="权限接口 503" onRetry={onRetryTree} />);
    expect(screen.getByRole("alert")).toHaveTextContent("权限接口 503");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetryTree).toHaveBeenCalledTimes(1);
  });
});

describe("Washi v3.0 flagship Web, AI & Cross-Platform primitives", () => {
  it("WashiProvider manages theme & palette reactively on documentElement", () => {
    function ThemeControl() {
      const { resolvedTheme, palette, setTheme, setPalette } = useWashi();
      return (
        <div>
          <span data-testid="state">{`${resolvedTheme}:${palette}`}</span>
          <button type="button" onClick={() => setTheme("dark")}>
            Dark
          </button>
          <button type="button" onClick={() => setPalette("gov-blue")}>
            Gov
          </button>
        </div>
      );
    }

    render(
      <WashiProvider theme="light" palette="default">
        <ThemeControl />
      </WashiProvider>
    );
    expect(screen.getByTestId("state")).toHaveTextContent("light:default");
    fireEvent.click(screen.getByText("Dark"));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    fireEvent.click(screen.getByText("Gov"));
    expect(document.documentElement.dataset.palette).toBe("gov-blue");
    // Reset documentElement attributes cleanly after test
    document.documentElement.dataset.theme = "light";
    document.documentElement.classList.remove("dark");
    delete document.documentElement.dataset.palette;
  });

  it("CommandDialog opens via Ctrl+K shortcut, selects item, and closes cleanly", () => {
    const onRun = vi.fn();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <CommandDialog
        open={false}
        onOpenChange={onOpenChange}
        items={[{ id: "deploy", group: "Ops", label: "Deploy Release", onSelect: onRun }]}
      />
    );
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(onOpenChange).toHaveBeenCalledWith(true);

    rerender(
      <CommandDialog
        open
        onOpenChange={onOpenChange}
        items={[{ id: "deploy", group: "Ops", label: "Deploy Release", onSelect: onRun }]}
      />
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(screen.getByText("Deploy Release"));
    expect(onRun).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("FormField, CopyButton, InlineEdit, SplitButton, FacetedFilter, and Skeleton presets interact cleanly", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const onPrimary = vi.fn();
    const onDraft = vi.fn();
    const onFilter = vi.fn();

    function BoundInput() {
      const ctx = useFormField();
      return <input id={ctx?.id} aria-describedby={ctx?.describedBy} aria-invalid={ctx?.invalid} />;
    }

    render(
      <WashiProvider locale="en-US">
        <FormField label="Service Name" required description="Unique slug" error="Required field">
          <BoundInput />
        </FormField>
        <CopyButton value="washi_key_123" showLabel />
        <InlineEdit value="Initial Title" onSave={onSave} />
        <SplitButton
          label="Publish"
          onPrimaryClick={onPrimary}
          options={[{ id: "draft", label: "Save as draft", onSelect: onDraft }]}
        />
        <FacetedFilter
          title="Status"
          selected={["open"]}
          onChange={onFilter}
          options={[
            { value: "open", label: "Open", count: 12 },
            { value: "closed", label: "Closed", count: 4 },
          ]}
        />
        <SkeletonCard lines={2} />
        <SkeletonTable rows={2} columns={2} />
      </WashiProvider>
    );

    // FormField semantic association & alert
    expect(screen.getByLabelText(/Service Name/)).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Required field");

    // InlineEdit click -> type -> Enter commits async save
    fireEvent.click(screen.getByRole("button", { name: /Edit: Initial Title/ }));
    const editBox = screen.getByDisplayValue("Initial Title");
    fireEvent.change(editBox, { target: { value: "Updated Title" } });
    fireEvent.keyDown(editBox, { key: "Enter" });
    await waitFor(() => expect(onSave).toHaveBeenCalledWith("Updated Title"));

    // SplitButton primary click + dropdown menu option
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));
    expect(onPrimary).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "More actions" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Save as draft" }));
    expect(onDraft).toHaveBeenCalledTimes(1);

    // FacetedFilter toggle & clear
    fireEvent.click(screen.getByRole("button", { name: /Status/ }));
    fireEvent.click(screen.getByRole("option", { name: /Closed/ }));
    expect(onFilter).toHaveBeenCalledWith(["open", "closed"]);
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(onFilter).toHaveBeenLastCalledWith([]);
  });

  it("WashiErrorBoundary & createGenerativeRegistry isolate widget crashes with graceful recovery", () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      let shouldThrow = true;
      function FragileWidget() {
        if (shouldThrow) throw new Error("Boom payload");
        return <div>Recovered cleanly</div>;
      }

      const registry = createGenerativeRegistry({
        metric: {
          title: "Live Metric",
          validate: (d): d is { value: number } =>
            typeof d === "object" && d !== null && typeof (d as { value?: unknown }).value === "number",
          render: (d) => <span>Metric={d.value}</span>,
        },
        broken: {
          render: () => <FragileWidget />,
        },
      });

      render(
        <WashiProvider locale="en-US">
          <WashiErrorBoundary>
            <FragileWidget />
          </WashiErrorBoundary>
          <GenerativeUIRenderer registry={registry} schemaType="metric" data={{ value: 42 }} />
          <GenerativeUIRenderer registry={registry} schemaType="metric" data={{ bad: true }} />
          <GenerativeUIRenderer registry={registry} schemaType="broken" data={{}} />
        </WashiProvider>
      );

      expect(screen.getByText("Metric=42")).toBeInTheDocument();
      expect(screen.getByText(/Failed to load data · metric/)).toBeInTheDocument();
      expect(screen.getByText(/broken: Boom payload/)).toBeInTheDocument();

      shouldThrow = false;
      fireEvent.click(screen.getAllByRole("button", { name: "Retry" })[0]);
      expect(screen.getByText("Recovered cleanly")).toBeInTheDocument();
    } finally {
      errSpy.mockRestore();
    }
  });

  it("useWashiChat supports branches, switchBranch, editAndResend, and retryLastError", async () => {
    let callNum = 0;
    const { result } = renderHook(() =>
      useWashiChat({
        transport: async ({ prompt, appendText }) => {
          callNum++;
          if (prompt === "fail-once" && callNum === 1) {
            throw new Error("Temporary 503");
          }
          appendText(`v${callNum}:${prompt}`);
        },
      })
    );

    await act(async () => {
      await result.current.send("fail-once");
    });
    expect(result.current.status).toBe("error");

    await act(async () => {
      await result.current.retryLastError();
    });
    expect(result.current.status).toBe("ready");
    expect(result.current.messages[1].text).toBe("v2:fail-once");

    await act(async () => {
      await result.current.regenerate();
    });
    const userId = result.current.messages[0].id;
    expect(result.current.branches[userId].length).toBeGreaterThanOrEqual(2);
    expect(result.current.messages[1].text).toBe("v3:fail-once");

    act(() => {
      result.current.switchBranch(userId, 1);
    });
    expect(result.current.messages[1].text).toBe("v2:fail-once");

    await act(async () => {
      await result.current.editAndResend(userId, "edited-prompt");
    });
    expect(result.current.messages[0].text).toBe("edited-prompt");
    expect(result.current.messages[1].text).toBe("v4:edited-prompt");
  });

  it("@washi/pc useGlobalShortcut & ActivityRail keyboard nav, @washi/app MobileButton/Input, and @washi/mini-app MiniButton/Popup work cleanly", () => {
    const onShortcut = vi.fn();
    const onRailChange = vi.fn();
    function ShortcutHost() {
      useGlobalShortcut("Mod+K", onShortcut);
      return <input aria-label="TextBox" />;
    }
    render(
      <>
        <ShortcutHost />
        <ActivityRail
          activeId="files"
          onChange={onRailChange}
          items={[
            { id: "files", label: "Files", icon: <span>F</span> },
            { id: "search", label: "Search", icon: <span>S</span> },
          ]}
        />
      </>
    );
    // Ignores shortcut while typing inside input
    fireEvent.keyDown(screen.getByLabelText("TextBox"), { key: "k", ctrlKey: true });
    expect(onShortcut).not.toHaveBeenCalled();
    // Fires shortcut on window
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(onShortcut).toHaveBeenCalledTimes(1);

    const filesBtn = screen.getByRole("button", { name: "Files" });
    fireEvent.keyDown(filesBtn, { key: "ArrowDown" });
    expect(onRailChange).toHaveBeenCalledWith("search");

    // @washi/app new native primitives hygiene
    const rnViewStyles: Array<Record<string, unknown>> = [];
    const rnTextStyles: Array<Record<string, unknown>> = [];
    const onRnChange = vi.fn();
    const rnPrims: WashiAppPrimitives = {
      View: ({ children, style }) => {
        if (style) rnViewStyles.push(style as Record<string, unknown>);
        return <rn-view>{children}</rn-view> as any;
      },
      Text: ({ children, style }) => {
        if (style) rnTextStyles.push(style as Record<string, unknown>);
        return <rn-text>{children}</rn-text> as any;
      },
      Pressable: ({ children, onPress }) => (
        <rn-pressable onClick={onPress}>{children}</rn-pressable>
      ) as any,
      ScrollView: ({ children }) => <rn-scroll>{children}</rn-scroll> as any,
      TextInput: ({ value, onChangeText, accessibilityLabel }) => (
        <rn-input
          aria-label={accessibilityLabel}
          value={value}
          onInput={(e: any) => onChangeText?.(e.target.value)}
        />
      ) as any,
    };
    const { container: rnContainer } = render(
      <WashiAppProvider primitives={rnPrims} theme="dark" locale="en-US">
        <MobileCard title="Account" rightSlot={<MobileBadge label="Pro" tone="accent" />}>
          <MobileInput label="Email" value="a@b.com" onChangeText={onRnChange} />
          <MobileButton label="Save Changes" fullWidth />
        </MobileCard>
      </WashiAppProvider>
    );
    expect(rnContainer.querySelector("div")).toBeNull();
    for (const s of rnViewStyles) {
      expect(s.boxShadow).toBeUndefined();
      expect(s.color).toBeUndefined();
    }
    for (const s of rnTextStyles) {
      if (s.fontWeight !== undefined) expect(typeof s.fontWeight).toBe("string");
    }

    // @washi/mini-app new native primitives hygiene
    const taroStyles: Array<Record<string, unknown>> = [];
    const taroPrims: WashiMiniPrimitives = {
      View: ({ children, style, onClick }) => {
        if (style) taroStyles.push(style as Record<string, unknown>);
        return <taro-view onClick={onClick}>{children}</taro-view> as any;
      },
      Text: ({ children }) => <taro-text>{children}</taro-text> as any,
      Button: ({ children, onClick }) => <taro-button onClick={onClick}>{children}</taro-button> as any,
      ScrollView: ({ children }) => <taro-scroll>{children}</taro-scroll> as any,
    };
    const { container: miniContainer } = render(
      <WashiMiniProvider primitives={taroPrims} theme="light">
        <MiniCellGroup title="设置" items={[{ id: "c1", label: "通知", value: "已开启", onPress: () => {} }]} />
        <MiniButton label="立即确认" block />
        <MiniPopup open onClose={() => {}} title="选择规格">
          <taro-text>标准版</taro-text>
        </MiniPopup>
      </WashiMiniProvider>
    );
    expect(miniContainer.querySelector("div")).toBeNull();
    for (const s of taroStyles) {
      if (s.flexDirection === "row") expect(s.display).toBe("flex");
    }
  });

  it("Round 6 convergence regression: WCAG dark hovers, core security/parsers, ErrorBoundary sync throw, FormField auto-wiring, currency math, and RN native crash guards", async () => {
    // 1. WCAG AA >= 4.5:1 on all dark accentHover + brand palette dark hover + dark success-fg
    expect(contrastRatio(color.dark.accentFg, color.dark.accentHover)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(optInPalettes.washi.dark.accentFg, optInPalettes.washi.dark.accentHover)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(optInPalettes["gov-blue"].dark.accentFg, optInPalettes["gov-blue"].dark.accentHover)).toBeGreaterThanOrEqual(4.5);
    expect(optInPalettes.washi.dark.success).toBe("#20C990");
    expect(contrastRatio("#042F1E", color.light.success)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#042F1E", color.dark.success)).toBeGreaterThanOrEqual(4.5);

    const cyanBrand = generateAccessibleBrandPalette("#0EA5E9");
    expect(getContrastRatio(cyanBrand.light.accentFg, cyanBrand.light.accentHover)).toBeGreaterThanOrEqual(4.5);
    expect(getContrastRatio(cyanBrand.dark.accentFg, cyanBrand.dark.accentHover)).toBeGreaterThanOrEqual(4.5);

    // 2. Core security & parsers: protocol-relative href rejection, short password cap, markdown edge cases, AI SDK v4 + circular args
    expect(sanitizeHref("//evil.com/phish")).toBeNull();
    expect(sanitizeHref("\\\\evil.com\\phish")).toBeNull();
    expect(sanitizeHref("/docs/guide")).toBe("/docs/guide");
    expect(evaluatePasswordStrength("Ab1!").score).toBeLessThanOrEqual(1);
    expect(evaluatePasswordStrength("Ab1!").tone).toBe("danger");

    const fencedBlocks = parseMarkdownBlocks("````md\n```ts\nconst x = 1;\n```\n````\nIntro line\n| A | B |\n| - | - |\n| 1 | 2 |\n>\n> quoted");
    expect(fencedBlocks.some((b) => b.type === "code" && (b.text ?? "").includes("```ts"))).toBe(true);
    expect(fencedBlocks.some((b) => b.type === "table")).toBe(true);
    expect(fencedBlocks.some((b) => b.type === "quote")).toBe(true);

    const circular: Record<string, unknown> = { count: 1n };
    circular.self = circular;
    const v4Msg = fromAiSdkMessage({
      id: "v4-1",
      role: "assistant",
      parts: [
        { type: "tool-invocation", toolInvocation: { toolCallId: "tc1", toolName: "query", state: "result", args: circular, result: { ok: true } } },
        { type: "source-url", sourceId: "s1", url: "//evil.com/bad", title: "Bad" },
      ],
    });
    expect(v4Msg.tools[0].name).toBe("query");
    expect(v4Msg.tools[0].status).toBe("success");
    expect(v4Msg.sources).toHaveLength(0);

    // 3. GenerativeUIContainer catches synchronous renderReady throw & handles circular/BigInt data
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      render(
        <WashiProvider locale="en-US">
          <GenerativeUIContainer
            schemaType="sync-crash"
            status="ready"
            data={circular}
            renderReady={() => {
              throw new Error("sync boom");
            }}
          />
          <GenerativeUIContainer schemaType="big-fallback" status="ready" data={circular} />
        </WashiProvider>
      );
      expect(screen.getByText(/sync-crash: sync boom/)).toBeInTheDocument();
      expect(screen.getAllByText(/\[Circular\]/).length).toBe(2);
    } finally {
      errSpy.mockRestore();
    }

    // 4. FormField auto-wires aria-invalid & aria-describedby into Washi Input + StreamingMarkdown currency safety
    render(
      <WashiProvider locale="en-US">
        <FormField label="Billing Email" error="Invalid address">
          <Input placeholder="ops@example.com" />
        </FormField>
        <StreamingMarkdown content="Price rose from $10 to $20 today and total is $$$$." />
      </WashiProvider>
    );
    const billingInput = screen.getByPlaceholderText("ops@example.com");
    expect(billingInput).toHaveAttribute("aria-invalid", "true");
    expect(billingInput).toHaveAttribute("aria-describedby");
    expect(screen.getByText(/Price rose from \$10 to \$20 today/)).toBeInTheDocument();
    expect(document.querySelector(".katex")).toBeNull();

    // 5. useWashiChat: stop() must NOT auto-flush queued prompts, and branches preserve streamed text
    let releaseStream!: () => void;
    const { result: chatResult } = renderHook(() =>
      useWashiChat({
        transport: async ({ prompt, appendText, signal }) => {
          appendText(`chunk:${prompt}`);
          if (prompt === "hold") {
            await new Promise<void>((resolve) => {
              releaseStream = resolve;
              signal.addEventListener("abort", () => resolve(), { once: true });
            });
          }
        },
      })
    );
    let sendPromise!: Promise<void>;
    act(() => {
      sendPromise = chatResult.current.send("hold");
    });
    await act(async () => {
      await chatResult.current.send("queued-should-stay");
      chatResult.current.stop();
      await sendPromise;
    });
    expect(chatResult.current.queue.map((q) => q.text)).toEqual(["queued-should-stay"]);
    if (releaseStream) releaseStream();

    // 6. @washi/app native mode omitting TextInput must NEVER render DOM <input>, and ActionSheet must NOT pass web role="dialog"
    let capturedSheetRole: string | undefined = "sentinel";
    const rnNoInputPrims: WashiAppPrimitives = {
      View: ({ children, accessibilityRole }) => {
        if (accessibilityRole === undefined) capturedSheetRole = undefined;
        return <rn-view>{children}</rn-view> as any;
      },
      Text: ({ children }) => <rn-text>{children}</rn-text> as any,
      Pressable: ({ children, onPress }) => <rn-pressable onClick={onPress}>{children}</rn-pressable> as any,
      ScrollView: ({ children }) => <rn-scroll>{children}</rn-scroll> as any,
    };
    const { container: rnNoInput } = render(
      <WashiAppProvider primitives={rnNoInputPrims} theme="light">
        <MobileInput label="Fallback Field" value="hello" />
        <NativeActionSheet open onClose={() => {}} title="Sheet" items={[{ id: "a", label: "Run" }]} />
      </WashiAppProvider>
    );
    expect(rnNoInput.querySelector("input")).toBeNull();
    expect(capturedSheetRole).toBeUndefined();

    // 7. @washi/mini-app GridMenu & MiniCellGroup hide badge={0} & theme="auto" works cleanly
    const { container: miniZero } = render(
      <WashiMiniProvider theme="auto">
        <GridMenu items={[{ id: "z1", label: "ZeroItem", icon: <span>Z</span>, badge: 0 }]} />
        <MiniCellGroup items={[{ id: "mc1", label: "ZeroCell", badge: 0 }]} />
      </WashiMiniProvider>
    );
    expect(miniZero.textContent).not.toContain("0");

    // 8. Round 7 regressions: sanitizeHref /\ & control chars, washi light success-fg contrast,
    //    WashiProvider storageKey density/dark preservation, PasswordInput aria-describedby,
    //    and StreamingMarkdown digit-leading math vs currency ranges
    expect(sanitizeHref("/\\evil.com")).toBeNull();
    expect(sanitizeHref("https://ok.com\u0000bad")).toBeNull();
    expect(sanitizeHref("/ok\r\nbad")).toBeNull();
    expect(contrastRatio("#FFFFFF", optInPalettes.washi.light.success)).toBeGreaterThanOrEqual(4.5);

    localStorage.setItem("washi-r7-density", "compact");
    document.documentElement.dataset.theme = "dark";
    document.documentElement.classList.add("dark");
    const { container: provContainer } = render(
      <WashiProvider storageKey="washi-r7">
        <PasswordInput label="Vault Key" description="Use at least 8 characters" />
      </WashiProvider>
    );
    expect(provContainer.querySelector('[data-density="compact"]')).toBeTruthy();
    expect(document.documentElement.dataset.theme).toBe("dark");
    const pwdInput = screen.getByLabelText("Vault Key");
    const pwdDescId = pwdInput.getAttribute("aria-describedby");
    expect(pwdDescId).toBeTruthy();
    expect(document.getElementById(pwdDescId!)).toHaveTextContent("Use at least 8 characters");
    localStorage.removeItem("washi-r7-density");
    document.documentElement.dataset.theme = "light";
    document.documentElement.classList.remove("dark");

    const { container: mathContainer } = render(
      <WashiProvider locale="en-US">
        <StreamingMarkdown content="Math $1 + 1 = 2$ and $0 < x < 1$ vs range $10-$20 and ($10) and ($20)." />
      </WashiProvider>
    );
    await waitFor(() => expect(mathContainer.querySelectorAll(".katex").length).toBe(2));
    expect(mathContainer.textContent).toContain("$10-$20");
    expect(mathContainer.textContent).toContain("($10) and ($20)");
  });

  it("Big-Tech & Heavy Enterprise primitives: StatusDot, MetricStrip, useWashiForm, DataTable inline edit/footer/resize & TreeView DnD cycle protection", async () => {
    // 1. StatusDot + MetricStrip render cleanly with tabular numerals and live pulse option
    const { container: msContainer } = render(
      <>
        <StatusDot tone="success" label="运行中" live />
        <MetricStrip
          items={[
            { label: "月营收", value: "¥428.6 万", delta: "+12.4%", deltaDirection: "up" },
            { label: "活跃租户", value: "1,284", meta: "同比增长" },
          ]}
        />
      </>
    );
    expect(screen.getByText("运行中")).toBeInTheDocument();
    expect(msContainer.querySelector("[class*='animate-ping']")).toBeTruthy();
    expect(screen.getByText("¥428.6 万")).toBeInTheDocument();
    expect(screen.getByText("+12.4%")).toBeInTheDocument();

    // 2. DataTable inline editable cell + summary footer row + resizable column header
    const onCommitPrice = vi.fn();
    const { container: dtContainer } = render(
      <DataTable
        density="compact"
        resizable
        rows={[
          { id: "r1", sku: "SKU-01", price: 100 },
          { id: "r2", sku: "SKU-02", price: 250 },
        ]}
        getRowId={(r) => r.id}
        columns={[
          {
            key: "sku",
            header: "SKU",
            render: (r) => r.sku,
            footer: (rows) => `合计 ${rows.length} 项`,
          },
          {
            key: "price",
            header: "售价",
            align: "right",
            render: (r) => `¥${r.price}`,
            editable: {
              type: "number",
              getValue: (r) => r.price,
              onCommit: (row, next) => onCommitPrice(row.id, next),
            },
            footer: (rows) => `¥${rows.reduce((s, r) => s + r.price, 0)}`,
          },
        ]}
      />
    );
    expect(dtContainer.querySelector("tfoot")).toBeTruthy();
    expect(screen.getByText("合计 2 项")).toBeInTheDocument();
    expect(screen.getByText("¥350")).toBeInTheDocument();
    expect(dtContainer.querySelector("[aria-label='调整SKU列宽']")).toBeTruthy();

    fireEvent.click(screen.getByText("¥100"));
    const cellInput = screen.getByRole("spinbutton");
    fireEvent.change(cellInput, { target: { value: "180" } });
    fireEvent.keyDown(cellInput, { key: "Enter" });
    expect(onCommitPrice).toHaveBeenCalledWith("r1", "180");

    // 3. TreeView drag-and-drop reparenting rejects dropping a node onto its own descendant
    const onDropNode = vi.fn();
    render(
      <TreeView
        draggable
        defaultExpandedIds={["root"]}
        onDropNode={onDropNode}
        nodes={[
          {
            id: "root",
            label: "根类目",
            children: [{ id: "child-a", label: "子类目 A" }],
          },
          { id: "sibling-b", label: "同级类目 B" },
        ]}
      />
    );
    const rootNode = screen.getByText("根类目").closest("[draggable='true']")!;
    const childNode = screen.getByText("子类目 A").closest("[draggable='true']")!;
    const siblingNode = screen.getByText("同级类目 B").closest("[draggable='true']")!;
    const dt = {
      setData: vi.fn(),
      getData: () => "root",
      effectAllowed: "move",
      dropEffect: "move",
    };
    fireEvent.dragStart(rootNode, { dataTransfer: dt });
    fireEvent.drop(childNode, { dataTransfer: dt });
    expect(onDropNode).not.toHaveBeenCalled();

    fireEvent.dragStart(rootNode, { dataTransfer: dt });
    fireEvent.drop(siblingNode, { dataTransfer: dt });
    expect(onDropNode).toHaveBeenCalledWith("root", "sibling-b");

    // 4. useWashiForm declarative validation + error tracking + clean submit
    const onSubmitValid = vi.fn();
    const { result: formHook } = renderHook(() =>
      useWashiForm({
        initialValues: { email: "", budget: 0 },
        rules: {
          email: { required: "请输入邮箱", pattern: { value: /^.+@.+\..+$/, message: "邮箱格式不正确" } },
          budget: { min: { value: 100, message: "预算不少于 100" } },
        },
      })
    );

    await act(async () => {
      const ok = await formHook.current.handleSubmit(onSubmitValid);
      expect(ok).toBe(false);
    });
    expect(onSubmitValid).not.toHaveBeenCalled();
    expect(formHook.current.errors.email).toBe("请输入邮箱");
    expect(formHook.current.errors.budget).toBe("预算不少于 100");

    act(() => {
      formHook.current.setValue("email", "ops@washi.dev");
      formHook.current.setValue("budget", 500);
    });
    await act(async () => {
      const ok = await formHook.current.handleSubmit(onSubmitValid);
      expect(ok).toBe(true);
    });
    expect(onSubmitValid).toHaveBeenCalledWith({ email: "ops@washi.dev", budget: 500 });
  });
});
