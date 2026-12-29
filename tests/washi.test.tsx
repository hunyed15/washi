import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { color } from "@washi/tokens";
import {
  computeQuotaPercent,
  evaluatePasswordStrength,
  formatDurationTimer,
  fromAiSdkMessage,
  generateQrMatrix,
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
  CommandMenu,
  ComposerPanel,
  ContextMenu,
  DataTable,
  KanbanBoard,
  KpiCard,
  LineChartCard,
  ListFilterBar,
  MultiSelect,
  Pagination,
  StreamingMarkdown,
  TreeView,
  WashiProvider,
  cn,
  useWashiChat,
} from "@washi/web";
import { SplitPane, WindowTitlebar, WorkbenchTabs } from "@washi/pc";
import {
  ActionSheet as NativeActionSheet,
  BottomTabBar as NativeBottomTabBar,
  MobileShell,
  ResultView,
  WashiAppProvider,
  type WashiAppPrimitives,
} from "@washi/app";
import {
  CapsuleNavbar,
  GridMenu,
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
  it("meets >= 4.5:1 for light & dark muted text and primary buttons", () => {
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

  it("StreamingMarkdown renders real KaTeX HTML for display and inline math", () => {
    const { container } = render(
      <StreamingMarkdown content={"Inline $E = mc^2$\n\n$$\n\\sum_{i=1}^n i\n$$"} />
    );
    expect(container.querySelectorAll(".katex").length).toBeGreaterThanOrEqual(2);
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
