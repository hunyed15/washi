import { useState } from "react";
import {
  BookOpen,
  Copy,
  House,
  Pause,
  Play,
  Sliders,
  Terminal,
  Thunderbolt,
} from "@gravity-ui/icons";
import {
  Button,
  Card,
  Chip,
  DataTable,
  ProgressBar,
  Segment,
  Slider,
  Switch,
  Textarea,
  cn,
  toast,
} from "@washi/web";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { BrandTile, EnterpriseShell, MetricTile } from "./TemplateChrome";

/* ==================== 18. neumorphism: Halo Home Comfort ==================== */
const HALO_ENERGY = [
  { d: "Mon", kwh: 14 }, { d: "Tue", kwh: 12 }, { d: "Wed", kwh: 16 },
  { d: "Thu", kwh: 11 }, { d: "Fri", kwh: 13 }, { d: "Sat", kwh: 15 }, { d: "Sun", kwh: 10 },
];

export function HaloSmartHomeView() {
  const [nav, setNav] = useState("overview");
  const [temp, setTemp] = useState(21);
  const [lights, setLights] = useState(true);
  const [vent, setVent] = useState(true);

  return (
    <EnterpriseShell
      brand={<BrandTile letter="H" tone="accent" />}
      brandSub="Halo Comfort"
      headerLeft={<span className="text-[12.5px] text-fg-secondary">Living Room · 46% Humidity</span>}
      activeNav={nav}
      onNavChange={setNav}
      sidebarItems={[
        { id: "overview", label: "Overview", group: "Halo Home", icon: <House /> },
        { id: "climate", label: "Climate", group: "Halo Home", icon: <Sliders /> },
        { id: "energy", label: "Energy", group: "Halo Home", icon: <Thunderbolt /> },
      ]}
      sidebarFooter={<div className="text-[11.5px] text-fg-muted">Today: 11.4 kWh · Eco Mode</div>}
    >
      <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-3">
        <Card elevation="paper">
          <Card.Title>Thermostat Dial</Card.Title>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="w-num text-[36px] font-semibold text-fg">{temp}.5°C</span>
            <Chip tone="success" size="xs">Comfort</Chip>
          </div>
          <Slider minValue={16} maxValue={28} value={temp} onChange={(v) => setTemp(Number(v))} className="mt-3" />
        </Card>

        <Card elevation="paper">
          <Card.Title>Lighting &amp; Ventilation</Card.Title>
          <div className="mt-3 flex flex-col gap-3">
            <div className="flex items-center justify-between rounded-[6px] border border-border bg-surface-muted/40 px-3 py-2">
              <span className="text-[13px] font-medium">Studio Warm Light</span>
              <Switch checked={lights} onChange={setLights} />
            </div>
            <div className="flex items-center justify-between rounded-[6px] border border-border bg-surface-muted/40 px-3 py-2">
              <span className="text-[13px] font-medium">Fresh Air Exchange</span>
              <Switch checked={vent} onChange={setVent} />
            </div>
          </div>
        </Card>

        <Card elevation="paper">
          <Card.Title>7-Day Power Usage (kWh)</Card.Title>
          <div className="mt-2 h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={HALO_ENERGY}>
                <XAxis dataKey="d" tick={{ fontSize: 10.5, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="kwh" fill="var(--w-chart-1)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </EnterpriseShell>
  );
}

/* ==================== 19. claymorphism: Pippin Kids Habits ==================== */
export function PippinLearningView() {
  const [quests, setQuests] = useState([
    { id: "q1", label: "Morning Reading (15 mins)", stars: 20, done: true },
    { id: "q2", label: "Tidy Study Desk", stars: 15, done: true },
    { id: "q3", label: "Practice Piano Scales", stars: 25, done: false },
  ]);

  const doneCount = quests.filter((q) => q.done).length;
  const pct = Math.round((doneCount / quests.length) * 100);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas text-fg">
      <header className="flex h-[52px] items-center justify-between border-b border-border bg-surface px-6">
        <div className="flex items-center gap-2">
          <BrandTile letter="P" tone="warning" />
          <span className="font-semibold text-fg">Pippin</span>
          <Chip tone="warning" size="xs">Ages 4–9 Habit App</Chip>
        </div>
        <Button variant="primary" size="xs" onPress={() => toast.success("已开启 14 天家庭试用")}>Try it free</Button>
      </header>

      <div className="mx-auto grid max-w-[960px] grid-cols-1 gap-5 p-6 md:grid-cols-12">
        <div className="flex flex-col justify-center gap-3 md:col-span-6">
          <h2 className="text-[28px] font-bold tracking-[-0.02em] text-fg">Small steps. Big giggles.</h2>
          <p className="text-[13.5px] text-fg-secondary">用清晰可爱的每日任务激励儿童建立自主作息，家长端实时同步星星进度。</p>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <MetricTile label="Current Streak" value="7 Days" delta="Best!" tone="success" />
            <MetricTile label="Earned Stars" value="120 ★" delta="+35 today" tone="warning" />
          </div>
        </div>

        <Card elevation="paper" className="md:col-span-6">
          <div className="flex items-center justify-between">
            <Card.Title>Today&apos;s Quests</Card.Title>
            <Chip tone="accent" size="xs">{doneCount} / {quests.length}</Chip>
          </div>
          <ProgressBar value={pct} className="mt-2" />
          <div className="mt-3 flex flex-col gap-2">
            {quests.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => setQuests((prev) => prev.map((x) => (x.id === q.id ? { ...x, done: !x.done } : x)))}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between rounded-[8px] border px-3.5 py-2.5 text-left",
                  q.done ? "border-success bg-success-soft/50" : "border-border bg-surface hover:bg-surface-muted"
                )}
              >
                <span className="text-[13px] font-medium text-fg">{q.label}</span>
                <Chip tone={q.done ? "success" : "neutral"} size="xs">+{q.stars} ★</Chip>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ==================== 20. cyberpunk: NIGHTLINE // NOCTIS-7 HUD ==================== */
export function NoctisTelemetryView() {
  const [sector, setSector] = useState<"airspace" | "grid" | "orbital" | "comms">("airspace");

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas text-fg">
      <header className="flex h-[52px] flex-wrap items-center justify-between gap-2 border-b border-border bg-fg px-5 text-surface">
        <div className="flex items-center gap-2.5 font-mono text-[13px] font-bold">
          <span>NIGHTLINE // NOCTIS-7</span>
          <Chip tone="warning" size="xs">SECTOR LIVE</Chip>
        </div>
        <Segment
          size="xs"
          value={sector}
          onChange={setSector}
          options={[
            { value: "airspace", label: "空域管制" },
            { value: "grid", label: "电网调度" },
            { value: "orbital", label: "轨道物流" },
            { value: "comms", label: "通信链路" },
          ]}
        />
      </header>

      <div className="mx-auto flex max-w-[1040px] flex-col gap-4 p-5">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <MetricTile label="MODULE // ACTIVE" value={sector.toUpperCase()} delta="LOCKED" tone="accent" />
          <MetricTile label="TRAFFIC CORRIDORS" value="42" delta="99.2% CLEAR" tone="success" />
          <MetricTile label="GRID LOAD" value="18.4 GW" delta="PEAK" tone="warning" />
          <MetricTile label="UPLINK RTT" value="6.4 ms" delta="NOMINAL" tone="accent" />
        </div>

        <DataTable
          rows={[
            { id: "N7-01", vector: "ALPHA-09 / SKY-CORRIDOR", status: "CLEARED", load: "34%", latency: "4.1 ms" },
            { id: "N7-02", vector: "RELAY-SUB-4 / SUBSTATION", status: "ALERT", load: "89%", latency: "14.2 ms" },
            { id: "N7-03", vector: "ORBITAL-DOCK-C", status: "CLEARED", load: "51%", latency: "8.9 ms" },
          ]}
          getRowId={(r) => r.id}
          columns={[
            { key: "id", header: "UNIT", render: (r) => <span className="font-mono font-semibold">{r.id}</span> },
            { key: "vector", header: "SECTOR VECTOR", render: (r) => <span className="font-mono text-[12px]">{r.vector}</span> },
            { key: "load", header: "LOAD", align: "right", render: (r) => <span className="w-num font-mono">{r.load}</span> },
            { key: "status", header: "STATE", align: "right", render: (r) => <Chip tone={r.status === "CLEARED" ? "success" : "warning"} size="xs">{r.status}</Chip> },
          ]}
        />
      </div>
    </div>
  );
}

/* ==================== 21. y2k: NOVA STARR ==================== */
export function NovaFestivalView() {
  const [bagCount, setBagCount] = useState(1);
  const [palette, setPalette] = useState<"Bubblegum" | "Aqua" | "Lilac">("Aqua");

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas text-fg">
      <header className="flex h-[52px] items-center justify-between border-b border-border bg-surface px-6">
        <div className="flex items-center gap-2">
          <BrandTile letter="N" tone="accent" />
          <span className="font-bold tracking-tight text-fg">NOVA STARR</span>
          <Chip tone="accent" size="xs">{palette}</Chip>
        </div>
        <div className="flex items-center gap-2">
          <Segment
            size="xs"
            value={palette}
            onChange={setPalette}
            options={[
              { value: "Bubblegum", label: "Bubblegum" },
              { value: "Aqua", label: "Aqua" },
              { value: "Lilac", label: "Lilac" },
            ]}
          />
          <Chip tone="neutral" size="xs">Bag ({bagCount})</Chip>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1000px] flex-col gap-5 p-6">
        <Card elevation="paper">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Chip tone="accent" size="xs">ALBUM TOUR · 2026</Chip>
              <h2 className="mt-2 text-[26px] font-bold tracking-[-0.02em] text-fg">CHROME HORIZON · LIVE LP</h2>
              <p className="mt-1 text-[13px] text-fg-secondary">限量透明彩胶唱片、数字单曲集与巡演周边商店。</p>
            </div>
            <Button variant="primary" size="sm" onPress={() => toast.success("正在试听主打曲 Hyperlink 2000")}>
              <Play className="size-3.5" />
              <span>Play Singles</span>
            </Button>
          </div>
        </Card>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            { id: "m1", name: "Chrome Vinyl LP", price: "$38", desc: "180g Metallic Pressing" },
            { id: "m2", name: "Tour Utility Hoodie", price: "$72", desc: "Heavyweight Box Fit" },
            { id: "m3", name: "Hologram Sticker Pack", price: "$14", desc: "12 Die-cut Decals" },
          ].map((item) => (
            <Card key={item.id} elevation="paper">
              <div className="text-[14px] font-semibold text-fg">{item.name}</div>
              <div className="mt-1 text-[12px] text-fg-muted">{item.desc}</div>
              <div className="mt-3 flex items-center justify-between">
                <span className="w-num font-mono text-[15px] font-bold text-fg">{item.price}</span>
                <Button variant="secondary" size="xs" onPress={() => { setBagCount((c) => c + 1); toast.success(`已加入 ${item.name}`); }}>
                  Add to Bag
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ==================== 22. eink: The Quiet Folio ==================== */
export function QuietFolioReaderView() {
  const [contrast, setContrast] = useState<"paper" | "crisp">("paper");

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas text-fg">
      <header className="flex h-[52px] items-center justify-between border-b border-border bg-surface px-6">
        <div className="flex items-center gap-2.5">
          <BookOpen className="size-4 text-fg" />
          <span className="font-semibold text-fg">The Quiet Folio · Issue 14</span>
        </div>
        <Segment
          size="xs"
          value={contrast}
          onChange={setContrast}
          options={[
            { value: "paper", label: "Warm Paper" },
            { value: "crisp", label: "High Contrast" },
          ]}
        />
      </header>

      <div className="mx-auto grid max-w-[1000px] grid-cols-1 gap-6 p-6 lg:grid-cols-12">
        <article className="rounded-[10px] border border-border bg-surface p-6 lg:col-span-8">
          <div className="font-mono text-[11px] text-fg-muted">AUTUMN 2026 · ESSAY 01</div>
          <h2 className="mt-2 text-[24px] font-semibold leading-[1.25] text-fg">
            Slow Reading in an Age of Instant Telemetry
          </h2>
          <p className="mt-4 text-[14px] leading-[24px] text-fg-secondary">
            Calm reading environments replace visual noise with measured column widths, numbered margin notes, and legible ledger tables. By stripping decorative gradients, prose regains clarity across high-DPI displays and e-paper screens alike.
          </p>

          <div className="mt-5">
            <div className="mb-2 text-[12px] font-semibold text-fg">Fig. 1 — Reported Weekly Deep Reading Hours</div>
            <DataTable
              rows={[
                { id: "f1", cohort: "Print Subscribers", hrs: "6.4 h", retention: "84%" },
                { id: "f2", cohort: "E-Ink Readers", hrs: "5.8 h", retention: "79%" },
                { id: "f3", cohort: "Desktop Folio", hrs: "4.1 h", retention: "72%" },
              ]}
              getRowId={(r) => r.id}
              columns={[
                { key: "cohort", header: "Cohort", render: (r) => <span className="font-medium">{r.cohort}</span> },
                { key: "hrs", header: "Avg / Wk", align: "right", render: (r) => <span className="w-num font-mono">{r.hrs}</span> },
                { key: "retention", header: "Recall", align: "right", render: (r) => <span className="w-num font-mono">{r.retention}</span> },
              ]}
            />
          </div>
        </article>

        <aside className="flex flex-col gap-3 lg:col-span-4">
          <Card elevation="paper">
            <Card.Title>Margin Notes</Card.Title>
            <div className="mt-2 flex flex-col gap-3 text-[12.5px] leading-[19px] text-fg-secondary">
              <p><strong className="text-fg">[1]</strong> Tufte-style marginalia anchors commentary beside the referenced paragraph.</p>
              <p><strong className="text-fg">[2]</strong> Further reading archives expand inline without breaking scroll context.</p>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}

/* ==================== 23. organic: Loam Botanical ==================== */
const LOAM_PRODUCTS = [
  { id: "lp1", name: "Clary Sage Body Wash", cat: "Body", price: "$34", size: "300 ml" },
  { id: "lp2", name: "Calendula Barrier Balm", cat: "Face", price: "$48", size: "50 ml" },
  { id: "lp3", name: "Cedar & Moss Candle", cat: "Home", price: "$42", size: "220 g" },
  { id: "lp4", name: "Oat Straw Hand Lotion", cat: "Body", price: "$28", size: "250 ml" },
];

export function LoamBotanicalView() {
  const [cat, setCat] = useState<"All" | "Body" | "Face" | "Home">("All");
  const [ingredient, setIngredient] = useState<"sage" | "calendula" | "oat">("sage");
  const [bag, setBag] = useState(0);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas text-fg">
      <header className="flex h-[52px] items-center justify-between border-b border-border bg-surface px-6">
        <div className="flex items-center gap-2">
          <BrandTile letter="L" tone="success" />
          <span className="font-semibold text-fg">Loam</span>
          <span className="hidden text-[12px] text-fg-muted sm:inline">Small-Batch Botanical Body Care</span>
        </div>
        <Chip tone="success" size="xs">Bag ({bag})</Chip>
      </header>

      <div className="mx-auto flex max-w-[1020px] flex-col gap-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[20px] font-semibold text-fg">The Shelf</h2>
          <Segment
            size="xs"
            value={cat}
            onChange={setCat}
            options={[
              { value: "All", label: "All" },
              { value: "Body", label: "Body" },
              { value: "Face", label: "Face" },
              { value: "Home", label: "Home" },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {LOAM_PRODUCTS.filter((p) => cat === "All" || p.cat === cat).map((p) => (
            <Card key={p.id} elevation="paper">
              <Chip tone="neutral" size="xs">{p.cat}</Chip>
              <div className="mt-2 text-[14px] font-semibold text-fg">{p.name}</div>
              <div className="text-[12px] text-fg-muted">{p.size}</div>
              <div className="mt-3 flex items-center justify-between">
                <span className="w-num font-mono font-semibold text-fg">{p.price}</span>
                <Button variant="secondary" size="xs" onPress={() => { setBag((b) => b + 1); toast.success(`已加入 ${p.name}`); }}>Add</Button>
              </div>
            </Card>
          ))}
        </div>

        <Card elevation="paper">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Card.Title>Botanical Index</Card.Title>
            <Segment
              size="xs"
              value={ingredient}
              onChange={setIngredient}
              options={[
                { value: "sage", label: "Clary Sage" },
                { value: "calendula", label: "Calendula" },
                { value: "oat", label: "Oat Straw" },
              ]}
            />
          </div>
          <p className="mt-2.5 text-[13px] text-fg-secondary">
            {ingredient === "sage"
              ? "Origin: Willamette Valley · Steam-distilled balancing botanical extract."
              : ingredient === "calendula"
                ? "Origin: High Desert Farms · Cold-infused calming flower lipid."
                : "Origin: Pacific Northwest · Mineral-rich soothing oat infusion."}
          </p>
        </Card>
      </div>
    </div>
  );
}

/* ==================== 24. terminal: binnacle Cloud CLI / TUI ==================== */
export function BinnacleTerminalView() {
  const [pkgMgr, setPkgMgr] = useState<"curl" | "brew" | "npm" | "go">("curl");
  const [pane, setPane] = useState<"fleet" | "logs" | "alerts">("fleet");
  const [paused, setPaused] = useState(false);

  const installCmd =
    pkgMgr === "curl"
      ? "curl -fsSL https://binnacle.dev/install.sh | sh"
      : pkgMgr === "brew"
        ? "brew install binnacle-ops/tap/binnacle"
        : pkgMgr === "npm"
          ? "npm i -g @binnacle/cli"
          : "go install binnacle.dev/cmd/binnacle@latest";

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas text-fg">
      <header className="flex h-[52px] items-center justify-between border-b border-border bg-surface px-6 font-mono">
        <div className="flex items-center gap-2">
          <Terminal className="size-4 text-accent" />
          <span className="font-semibold">binnacle</span>
          <Chip tone="neutral" size="xs">v2.4.0</Chip>
        </div>
        <Button variant="secondary" size="xs" onPress={() => setPaused((p) => !p)}>
          {paused ? "Resume Ticker" : "Pause Ticker"}
        </Button>
      </header>

      <div className="mx-auto flex max-w-[1040px] flex-col gap-5 p-6">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Card elevation="paper" className="lg:col-span-5">
            <Chip tone="accent" size="xs">[ terminal ops console ]</Chip>
            <h2 className="mt-2 text-[22px] font-semibold text-fg">Manage Kubernetes fleets from one crisp TUI.</h2>
            <Segment
              size="xs"
              className="mt-3"
              value={pkgMgr}
              onChange={setPkgMgr}
              options={[
                { value: "curl", label: "curl" },
                { value: "brew", label: "brew" },
                { value: "npm", label: "npm" },
                { value: "go", label: "go" },
              ]}
            />
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-[6px] border border-border bg-fg px-3 py-2 font-mono text-[11.5px] text-surface">
              <span className="truncate">{installCmd}</span>
              <Button variant="ghost" size="xs" iconOnly aria-label="复制" onPress={() => toast.success("安装命令已复制")}>
                <Copy className="size-3.5 text-surface" />
              </Button>
            </div>
          </Card>

          <Card elevation="paper" padding="none" className="overflow-hidden lg:col-span-7">
            <div className="flex items-center justify-between border-b border-border bg-surface-muted/50 px-3.5 py-2">
              <Segment
                size="xs"
                value={pane}
                onChange={setPane}
                options={[
                  { value: "fleet", label: "fleet" },
                  { value: "logs", label: "logs" },
                  { value: "alerts", label: "alerts" },
                ]}
              />
              <span className="font-mono text-[11px] text-success-fg">{paused ? "○ paused" : "● streaming"}</span>
            </div>
            <div className="bg-fg p-4 font-mono text-[12px] leading-[20px] text-surface">
              {pane === "fleet" && (
                <>
                  <div>NODE            CPU          MEM          REQ/S   P95</div>
                  <div>ap-east-01      ████████░░   74%          4,210   19ms</div>
                  <div>us-west-04      █████░░░░░   52%          2,890   24ms</div>
                  <div>eu-central-02   ███████░░░   68%          3,140   28ms</div>
                </>
              )}
              {pane === "logs" && <div>[14:22:08] ✓ api-gateway v2.4.1 promoted (2.4s)</div>}
              {pane === "alerts" && <div>No critical fleet alerts in the past 60m.</div>}
            </div>
          </Card>
        </div>

        <DataTable
          rows={[
            { id: "c1", cmd: "binnacle fleet", desc: "Inspect live CPU/memory block meters", key: "1" },
            { id: "c2", cmd: "binnacle deploy <svc>", desc: "Trigger zero-downtime canary rollout", key: "D" },
            { id: "c3", cmd: "binnacle logs --tail", desc: "Stream aggregated pod stdout/stderr", key: "L" },
          ]}
          getRowId={(r) => r.id}
          columns={[
            { key: "cmd", header: "Command", render: (r) => <span className="font-mono font-semibold text-accent">{r.cmd}</span> },
            { key: "desc", header: "Description", render: (r) => <span>{r.desc}</span> },
            { key: "key", header: "TUI Key", align: "right", render: (r) => <kbd className="rounded-[4px] border border-border bg-surface-muted px-2 py-0.5 font-mono text-[11px]">{r.key}</kbd> },
          ]}
        />
      </div>
    </div>
  );
}

/* ==================== 25. flat2: Lattice Whiteboard ==================== */
export function LatticeWhiteboardView() {
  const [ritual, setRitual] = useState<"Plan" | "Sketch" | "Track" | "Present">("Plan");

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas text-fg">
      <div className="bg-accent px-4 py-1.5 text-center text-[12px] font-medium text-accent-fg">
        Lattice 2.0 · Multiplayer Architecture Canvas for 12,000+ Product Teams
      </div>
      <header className="flex h-[52px] items-center justify-between border-b border-border bg-surface px-6">
        <div className="flex items-center gap-2">
          <BrandTile letter="L" tone="accent" />
          <span className="font-bold text-fg">Lattice</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="xs" onPress={() => toast.info("已切换访客画板")}>Sign in</Button>
          <Button variant="primary" size="xs" onPress={() => toast.success("已创建空白白板")}>Start Free Trial</Button>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1000px] flex-col gap-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[24px] font-bold tracking-[-0.02em] text-fg">One canvas, every ritual.</h2>
          <Segment
            size="sm"
            value={ritual}
            onChange={setRitual}
            options={[
              { value: "Plan", label: "Plan" },
              { value: "Sketch", label: "Sketch" },
              { value: "Track", label: "Track" },
              { value: "Present", label: "Present" },
            ]}
          />
        </div>

        <Card elevation="paper">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <span className="font-semibold text-fg">Ritual Stage · {ritual}</span>
            <Chip tone="accent" size="xs">12,000+ teams</Chip>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            {[
              { title: "System Architecture Spec", pct: 92 },
              { title: "Q4 Sprint Roadmap", pct: 68 },
              { title: "Design Critique Deck", pct: 100 },
            ].map((item) => (
              <div key={item.title} className="rounded-[6px] border border-border bg-surface-muted/40 p-3.5">
                <div className="text-[13px] font-semibold text-fg">{item.title}</div>
                <ProgressBar value={item.pct} size="sm" className="mt-3" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ==================== 26. skeuo: Aurelia Hi-Fi Listening Desk ==================== */
export function AureliaEqualizerView() {
  const [rpm, setRpm] = useState<"33" | "45">("33");
  const [playing, setPlaying] = useState(true);
  const [bass, setBass] = useState(64);
  const [treble, setTreble] = useState(58);
  const [notes, setNotes] = useState("Aurelia Reference Pressing — Side A · Warm midrange, clean transient decay.");

  return (
    <EnterpriseShell
      brand={<BrandTile letter="A" tone="warning" />}
      brandSub="Aurelia Hi-Fi · 1974 Desk"
      headerRight={
        <Segment
          size="xs"
          value={rpm}
          onChange={setRpm}
          options={[
            { value: "33", label: "33⅓ RPM" },
            { value: "45", label: "45 RPM" },
          ]}
        />
      }
      statusLeft={<span>Power: ON · Deck {rpm} RPM</span>}
      statusRight={<span className="w-num font-mono">{notes.length} chars</span>}
    >
      <div className="grid grid-cols-1 gap-4 p-5 lg:grid-cols-2">
        <Card elevation="paper">
          <div className="flex items-center justify-between">
            <Card.Title>Console Deck &amp; Tone EQ</Card.Title>
            <Button variant="ink" size="xs" onPress={() => setPlaying((p) => !p)}>
              {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
              <span>{playing ? "Stop" : "Spin"}</span>
            </Button>
          </div>
          <div className="mt-4 flex flex-col gap-3">
            <div>
              <div className="mb-1 flex justify-between text-[12px]"><span>Low Band (120 Hz)</span><span className="font-mono">{bass}%</span></div>
              <Slider minValue={0} maxValue={100} value={bass} onChange={(v) => setBass(Number(v))} />
            </div>
            <div>
              <div className="mb-1 flex justify-between text-[12px]"><span>High Band (8 kHz)</span><span className="font-mono">{treble}%</span></div>
              <Slider minValue={0} maxValue={100} value={treble} onChange={(v) => setTreble(Number(v))} />
            </div>
          </div>
        </Card>

        <Card elevation="paper">
          <div className="flex items-center justify-between">
            <Card.Title>Liner Notes</Card.Title>
            <Button variant="secondary" size="xs" onPress={() => toast.success("唱片笔记已保存至本地")}>Save Page</Button>
          </div>
          <Textarea className="mt-3" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Card>
      </div>
    </EnterpriseShell>
  );
}

/* ==================== 27. spatial: Aurora Spatial Workspace ==================== */
export function AuroraSpatialView() {
  const [spaceTab, setSpaceTab] = useState<"Space" | "Library" | "Environment">("Space");
  const [immersion, setImmersion] = useState(55);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas p-6 text-fg">
      <div className="mx-auto flex max-w-[1000px] flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-border bg-surface px-4 py-2.5">
          <span className="font-semibold text-fg">Aurora · Spatial</span>
          <Segment
            size="xs"
            value={spaceTab}
            onChange={setSpaceTab}
            options={[
              { value: "Space", label: "Space" },
              { value: "Library", label: "Library" },
              { value: "Environment", label: "Environment" },
            ]}
          />
          <span className="font-mono text-[11.5px] text-fg-muted">14:25 · SpatialOS</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card elevation="raised">
            <Card.Title>Active Window · Field Notes</Card.Title>
            <Card.Description>Depth-layered workspace card with persistent dock focus</Card.Description>
            <p className="mt-3 text-[13px] text-fg-secondary">
              当前空间层级：<span className="font-medium text-fg">{spaceTab}</span> · 窗口沉浸度 {immersion}%。
            </p>
          </Card>

          <Card elevation="paper">
            <Card.Title>Environment Immersion</Card.Title>
            <div className="mt-3">
              <Slider minValue={0} maxValue={100} value={immersion} onChange={(v) => setImmersion(Number(v))} />
            </div>
            <div className="mt-3 flex gap-2">
              <Chip tone="accent" size="xs">Twilight Ridge</Chip>
              <Chip tone="neutral" size="xs">Alpine Studio</Chip>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

/* ==================== 28. pixel: PIXEL QUEST / 像素远征 ==================== */
export function PixelQuestView() {
  const [world, setWorld] = useState("WORLD 1-1");
  const [boardTab, setBoardTab] = useState<"today" | "week" | "all">("today");
  const [cart, setCart] = useState(0);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto bg-canvas text-fg">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-fg bg-fg px-5 py-2.5 font-mono text-[12px] text-surface">
        <div className="flex items-center gap-4">
          <span className="font-bold">PIXEL QUEST · 像素远征</span>
          <span>SCORE: 048200</span>
          <span>HI: 099500</span>
          <span>{world}</span>
        </div>
        <Chip tone="warning" size="xs">COINS: {18 + cart}</Chip>
      </header>

      <div className="mx-auto flex max-w-[1000px] flex-col gap-5 p-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {["WORLD 1-1", "WORLD 2-3", "WORLD 3-4", "FINAL CASTLE"].map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setWorld(w)}
              className={cn(
                "cursor-pointer rounded-[6px] border-2 px-3 py-3 text-left font-mono text-[12px] font-bold",
                world === w ? "border-accent bg-accent-soft text-accent-soft-fg" : "border-border-strong bg-surface text-fg"
              )}
            >
              {w}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="flex flex-col gap-3 lg:col-span-7">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[13px] font-bold">HALL OF FAME</span>
              <Segment
                size="xs"
                value={boardTab}
                onChange={setBoardTab}
                options={[
                  { value: "today", label: "今日" },
                  { value: "week", label: "本周" },
                  { value: "all", label: "全服" },
                ]}
              />
            </div>
            <DataTable
              rows={[
                { id: "p1", rank: "#1", player: "YOU", score: "099500", stage: world },
                { id: "p2", rank: "#2", player: "ARCADE_K", score: "084100", stage: "WORLD 3-4" },
                { id: "p3", rank: "#3", player: "PIX_NOVA", score: "072400", stage: "WORLD 2-3" },
              ]}
              getRowId={(r) => r.id}
              columns={[
                { key: "rank", header: "RANK", render: (r) => <span className="font-mono font-bold">{r.rank}</span> },
                { key: "player", header: "PLAYER", render: (r) => <span className="font-mono">{r.player}</span> },
                { key: "stage", header: "STAGE", render: (r) => <span className="font-mono text-fg-muted">{r.stage}</span> },
                { key: "score", header: "SCORE", align: "right", render: (r) => <span className="w-num font-mono font-bold">{r.score}</span> },
              ]}
            />
          </div>

          <Card elevation="paper" className="lg:col-span-5">
            <Card.Title>SUPPLY DEPOT</Card.Title>
            <div className="mt-3 flex flex-col gap-2.5">
              {[
                { name: "Extra Heart Container", cost: "120 G" },
                { name: "Turbo Boots v2", cost: "240 G" },
              ].map((it) => (
                <div key={it.name} className="flex items-center justify-between rounded-[6px] border border-border bg-surface-muted/40 px-3 py-2">
                  <div>
                    <div className="font-mono text-[12.5px] font-semibold">{it.name}</div>
                    <div className="font-mono text-[11px] text-fg-muted">{it.cost}</div>
                  </div>
                  <Button variant="primary" size="xs" onPress={() => { setCart((c) => c + 1); toast.success(`已装备 ${it.name}`); }}>
                    Buy
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
