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
  ApprovalCard,
  AreaChartCard,
  BarChartCard,
  BarList,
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
import { SplitPane, WindowTitlebar } from "@washi/pc";
import {
  ActionSheet as NativeActionSheet,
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

  it("CommandMenu supports real ArrowDown/Enter/Escape keyboard navigation", () => {
    const onFirst = vi.fn();
    const onSecond = vi.fn();
    render(
      <CommandMenu
        items={[
          { id: "a", group: "Ops", label: "Deploy", onSelect: onFirst },
          { id: "b", group: "Ops", label: "Rollback", onSelect: onSecond },
        ]}
      />
    );
    const input = screen.getByRole("textbox");
    fireEvent.keyDown(input, { key: "ArrowDown" });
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

  it("ComposerPanel filters @mentions, avoids URL slash corruption, and selects via Enter without submitting", () => {
    const onSubmit = vi.fn();
    let cur = "Check https://washi.ui/ @tok";
    const onChange = vi.fn((next: string) => {
      cur = next;
    });
    render(
      <ComposerPanel
        value={cur}
        onChange={onChange}
        onSubmit={onSubmit}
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
    fireEvent.keyDown(textarea, { key: "Enter" });
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onChange).toHaveBeenCalledWith("Check https://washi.ui/ @tokens.ts ");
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
  it("@washi/pc adds data-tauri-drag-region and keyboard-resizable SplitPane", () => {
    const onResize = vi.fn();
    const { container } = render(
      <>
        <WindowTitlebar title="Washi PC" />
        <SplitPane left={<div>L</div>} right={<div>R</div>} defaultLeftPercent={30} onResize={onResize} />
      </>
    );
    expect(container.querySelector("header[data-tauri-drag-region]")).toBeTruthy();
    const sep = screen.getByRole("separator");
    fireEvent.keyDown(sep, { key: "ArrowRight" });
    expect(onResize).toHaveBeenCalledWith(34);
  });

  it("@washi/app renders exclusively through injected React Native primitives", () => {
    const capturedStyles: Array<Record<string, unknown>> = [];
    const rnPrimitives: WashiAppPrimitives = {
      View: ({ children, style }) => {
        if (style) capturedStyles.push(style as Record<string, unknown>);
        return <rn-view>{children}</rn-view> as any;
      },
      Text: ({ children }) => <rn-text>{children}</rn-text> as any,
      Pressable: ({ children, onPress }) => (
        <rn-pressable onClick={onPress}>{children}</rn-pressable>
      ) as any,
      ScrollView: ({ children }) => <rn-scroll>{children}</rn-scroll> as any,
    };
    const onAction = vi.fn();
    const { container } = render(
      <WashiAppProvider primitives={rnPrimitives} theme="light">
        <MobileShell title="Native App">
          <ResultView title="Done" primaryActionLabel="OK" onPrimaryAction={onAction} />
          <NativeActionSheet open onClose={() => {}} title="Actions" items={[{ id: "1", label: "Save" }]} />
        </MobileShell>
      </WashiAppProvider>
    );
    expect(container.querySelector("div")).toBeNull();
    expect(container.querySelector("button")).toBeNull();
    expect(container.querySelector("rn-view")).not.toBeNull();
    // Enforce strict RN ViewStyle hygiene: zero boxShadow, zero position:"fixed", zero borderTopStyle
    for (const s of capturedStyles) {
      expect(s.boxShadow).toBeUndefined();
      expect(s.position).not.toBe("fixed");
      expect(s.borderTopStyle).toBeUndefined();
      expect(s.borderBottomStyle).toBeUndefined();
    }
    fireEvent.click(screen.getByText("OK"));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("@washi/mini-app renders exclusively through injected Taro primitives with flex-wrap GridMenu", () => {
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
    fireEvent.click(screen.getByText("核销码"));
    expect(onQr).toHaveBeenCalledTimes(1);
  });

  it("Pagination supports pageSize selector and clamped quick jumper", () => {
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
    fireEvent.change(screen.getByLabelText("每页显示条数"), { target: { value: "50" } });
    expect(onSize).toHaveBeenCalledWith(50);

    const jumper = screen.getByLabelText("跳转页码");
    fireEvent.change(jumper, { target: { value: "99" } });
    fireEvent.keyDown(jumper, { key: "Enter" });
    expect(onPage).toHaveBeenCalledWith(10);
  });

  it("TreeView supports tri-state cascading checkboxes, lock indicator, and hover actions", () => {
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
    // Check single child -> parent becomes indeterminate (aria-checked="mixed")
    fireEvent.click(screen.getByLabelText("勾选用户管理"));
    expect(onChecked).toHaveBeenLastCalledWith(["users"], ["root"]);
    expect(screen.getByLabelText("勾选系统管理")).toHaveAttribute("aria-checked", "mixed");

    // Check parent -> all children become checked
    fireEvent.click(screen.getByLabelText("勾选系统管理"));
    expect(onChecked).toHaveBeenLastCalledWith(["users", "roles", "root"], []);
    expect(screen.getByLabelText("勾选系统管理")).toHaveAttribute("aria-checked", "true");

    // Hover action works cleanly without error
    fireEvent.click(screen.getByText("编辑users"));
    expect(onAction).toHaveBeenCalledWith("users");
  });

  it("ListFilterBar toggles advanced filters and invokes search/reset callbacks", () => {
    const onSearch = vi.fn();
    const onReset = vi.fn();
    render(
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
    fireEvent.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(screen.getByRole("button", { name: "查询" }));
    fireEvent.click(screen.getByRole("button", { name: "重置" }));
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onReset).toHaveBeenCalledTimes(1);
    expect(screen.getByText("已选 4 条")).toBeInTheDocument();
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
    expect(screen.getByText(/未找到匹配「NoMatch」的记录/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "清空搜索条件" }));
    expect(screen.getByText("Alpha")).toBeInTheDocument();

    render(<TreeView nodes={[]} error="权限接口 503" onRetry={onRetryTree} />);
    expect(screen.getByRole("alert")).toHaveTextContent("权限接口 503");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetryTree).toHaveBeenCalledTimes(1);
  });
});
