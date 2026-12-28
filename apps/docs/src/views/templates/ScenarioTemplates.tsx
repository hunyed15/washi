import { useState } from "react";
import {
  ArrowUp,
  Calendar,
  ChartColumn,
  Check,
  Clock,
  Comment,
  FileText,
  Folder,
  Heart,
  Layers,
  Person,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Terminal,
} from "@gravity-ui/icons";
import { ActionSheet, BottomTabBar, MobileShell } from "@washi/app";
import { CapsuleNavbar, GridMenu, MiniTabBar, NoticeBar } from "@washi/mini-app";
import {
  AreaChartCard,
  Avatar,
  Button,
  Chip,
  Dialog,
  Input,
  KanbanBoard,
  ProgressBar,
  Segment,
  Textarea,
  cn,
  toast,
} from "@washi/web";
import { BrandTile, EnterpriseShell } from "./TemplateChrome";

/* ============================================================================
 * 1. 云仓优品 · 电商商家订单与履约后台 (ecommerce-admin)
 * ========================================================================== */

interface MerchantOrder {
  id: string;
  sku: string;
  buyer: string;
  amount: string;
  channel: string;
  status: "待发货" | "运输中" | "已完成" | "售后退款";
  createdAt: string;
}

const INITIAL_ORDERS: MerchantOrder[] = [
  { id: "ORD-20260510-812", sku: "和纸无线机械键盘 75% · 雾灰 × 1", buyer: "林致远", amount: "¥689.00", channel: "小程序商城", status: "待发货", createdAt: "10:24" },
  { id: "ORD-20260510-809", sku: "桌面铝合金支架 Pro × 2", buyer: "陈若晴", amount: "¥518.00", channel: "官方旗舰店", status: "待发货", createdAt: "10:11" },
  { id: "ORD-20260510-794", sku: "氮化镓 140W 桌面充电坞 × 1", buyer: "周明辉", amount: "¥349.00", channel: "小程序商城", status: "运输中", createdAt: "09:42" },
  { id: "ORD-20260510-781", sku: "降噪会议耳机 · 曜石黑 × 1", buyer: "赵婉清", amount: "¥1,199.00", channel: "企业团购", status: "售后退款", createdAt: "09:15" },
  { id: "ORD-20260510-765", sku: "人体工学护腕垫 × 3", buyer: "许嘉禾", amount: "¥237.00", channel: "官方旗舰店", status: "已完成", createdAt: "昨日 21:30" },
];

const SALES_7D = [
  { day: "05-04", gmv: 148 },
  { day: "05-05", gmv: 162 },
  { day: "05-06", gmv: 154 },
  { day: "05-07", gmv: 189 },
  { day: "05-08", gmv: 214 },
  { day: "05-09", gmv: 198 },
  { day: "05-10", gmv: 236 },
];

export function EcommerceAdminView() {
  const [nav, setNav] = useState("orders");
  const [statusTab, setStatusTab] = useState<"全部" | MerchantOrder["status"]>("全部");
  const [query, setQuery] = useState("");
  const [orders, setOrders] = useState<MerchantOrder[]>(INITIAL_ORDERS);

  const visibleOrders = orders.filter((o) => {
    if (statusTab !== "全部" && o.status !== statusTab) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return o.id.toLowerCase().includes(q) || o.sku.toLowerCase().includes(q) || o.buyer.includes(q);
  });

  const shipOrder = (id: string) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: "运输中" } : o)));
    toast.success(`已完成打单发货：${id}`);
  };

  const approveRefund = (id: string) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status: "已完成" } : o)));
    toast.success(`退款申请已处理并原路退回：${id}`);
  };

  const pendingShip = orders.filter((o) => o.status === "待发货").length;
  const pendingRefund = orders.filter((o) => o.status === "售后退款").length;

  return (
    <EnterpriseShell
      brand={
        <span className="flex items-center gap-2">
          <BrandTile letter="仓" />
          <span>云仓优品 · 商家中心</span>
        </span>
      }
      brandSub="华东一号仓"
      activeNav={nav}
      onNavChange={setNav}
      searchValue={query}
      onSearchChange={setQuery}
      searchPlaceholder="搜索订单号或商品"
      notificationCount={pendingRefund}
      userName="宋知行"
      sidebarItems={[
        { id: "orders", label: "订单与履约", group: "交易", icon: <ShoppingBag />, badge: pendingShip },
        { id: "sku", label: "商品与库存", group: "交易", icon: <Layers /> },
        { id: "logistics", label: "电子面单", group: "交易", icon: <FileText /> },
        { id: "refund", label: "售后仲裁", group: "客服", icon: <Comment />, badge: pendingRefund },
        { id: "analytics", label: "经营看板", group: "财务", icon: <ChartColumn /> },
      ]}
    >
      <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[19px] font-semibold text-fg">订单履约与库存调度</h1>
            <p className="mt-0.5 text-[12.5px] text-fg-secondary">今日截单时间 16:00，当前待出库 {pendingShip} 笔</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onPress={() => toast.info("已导出今日待发面单清单")}>
              批量打单
            </Button>
            <Button variant="primary" size="sm" onPress={() => toast.success("已同步最新仓储库存")}>
              同步库存
            </Button>
          </div>
        </div>

        {/* 4 Tactile Tinted Stat Cards */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: "今日成交额", val: "¥236,480", delta: "+12.4% 较昨日", cls: "w-gov-kpi-blue", iconCls: "bg-accent-soft text-accent", icon: <ChartColumn className="size-4" /> },
            { label: "待发货订单", val: `${pendingShip} 笔`, delta: "均在 4h 履约内", cls: "w-gov-kpi-amber", iconCls: "bg-warning-soft text-warning-fg", icon: <ShoppingBag className="size-4" /> },
            { label: "售后退款率", val: "1.18%", delta: "-0.3% 较上周", cls: "w-gov-kpi-green", iconCls: "bg-success-soft text-success-fg", icon: <Check className="size-4" /> },
            { label: "华东仓动销率", val: "94.6%", delta: "+2.1% 较上月", cls: "w-gov-kpi-blue", iconCls: "bg-accent-soft text-accent", icon: <Layers className="size-4" /> },
          ].map((k) => (
            <div key={k.label} className={cn("flex items-center justify-between gap-2 rounded-[14px] p-4", k.cls)}>
              <div className="flex flex-col gap-1">
                <span className="text-[12px] text-fg-secondary">{k.label}</span>
                <span className="w-num text-[22px] font-semibold text-fg">{k.val}</span>
                <span className="text-[11.5px] text-fg-muted">{k.delta}</span>
              </div>
              <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-[10px]", k.iconCls)}>
                {k.icon}
              </span>
            </div>
          ))}
        </div>

        {/* Asymmetric Split: Wide Trend Chart + Narrow Low-Stock List */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <AreaChartCard
              title="近 7 日成交额趋势（千元）"
              metric="¥1,301k"
              trend={{ value: "+11.2%", direction: "up" }}
              data={SALES_7D}
              indexKey="day"
              series={[{ key: "gmv", label: "日成交额", colorIndex: 1 }]}
              height={180}
            />
          </div>
          <div className="w-paper flex flex-col justify-between gap-3 rounded-[14px] p-4 lg:col-span-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-semibold text-fg">低库存 SKU 补货提醒</h2>
              <Chip tone="warning" size="xs">3 款告急</Chip>
            </div>
            <div className="flex flex-col gap-3">
              {[
                { name: "机械键盘 75% · 雾灰", left: 12, pct: 18 },
                { name: "氮化镓 140W 充电坞", left: 24, pct: 32 },
                { name: "降噪会议耳机 · 曜石黑", left: 9, pct: 14 },
              ].map((s) => (
                <div key={s.name} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="truncate text-fg">{s.name}</span>
                    <span className="w-num shrink-0 font-mono text-danger-fg">剩 {s.left} 件</span>
                  </div>
                  <ProgressBar value={s.pct} tone={s.pct < 20 ? "danger" : "warning"} />
                </div>
              ))}
            </div>
            <Button variant="secondary" size="xs" onPress={() => toast.success("已生成 3 款缺货商品采购补货单")}>
              一键生成补货单
            </Button>
          </div>
        </div>

        {/* Orders Table */}
        <div className="w-paper flex flex-col gap-3 rounded-[14px] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Segment
              size="xs"
              ariaLabel="订单状态筛选"
              value={statusTab}
              onChange={setStatusTab}
              options={[
                { value: "全部", label: "全部" },
                { value: "待发货", label: "待发货" },
                { value: "运输中", label: "运输中" },
                { value: "售后退款", label: "售后退款" },
                { value: "已完成", label: "已完成" },
              ]}
            />
            <span className="w-num text-[12px] text-fg-muted">共 {visibleOrders.length} 笔订单</span>
          </div>

          <div className="overflow-x-auto rounded-[8px] border border-separator">
            <table className="w-full min-w-[740px] border-collapse text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-separator bg-surface-muted whitespace-nowrap text-fg-secondary">
                  <th className="px-3.5 py-2.5 font-medium">订单编号</th>
                  <th className="px-3 py-2.5 font-medium">商品明细</th>
                  <th className="px-3 py-2.5 font-medium">收件人 / 渠道</th>
                  <th className="px-3 py-2.5 font-medium">实付金额</th>
                  <th className="px-3 py-2.5 font-medium">状态</th>
                  <th className="px-3.5 py-2.5 text-right font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-separator bg-surface">
                {visibleOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-canvas/70">
                    <td className="w-num whitespace-nowrap px-3.5 py-2.5 font-mono text-[12px] text-fg">{o.id}</td>
                    <td className="px-3 py-2.5 font-medium text-fg">{o.sku}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-fg-secondary">
                      {o.buyer} · <span className="text-fg-muted">{o.channel}</span>
                    </td>
                    <td className="w-num whitespace-nowrap px-3 py-2.5 font-mono font-medium text-fg">{o.amount}</td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      <Chip
                        size="xs"
                        tone={
                          o.status === "已完成"
                            ? "success"
                            : o.status === "售后退款"
                              ? "danger"
                              : o.status === "待发货"
                                ? "warning"
                                : "accent"
                        }
                      >
                        {o.status}
                      </Chip>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-right">
                      {o.status === "待发货" ? (
                        <Button variant="primary" size="xs" onPress={() => shipOrder(o.id)}>
                          打单发货
                        </Button>
                      ) : o.status === "售后退款" ? (
                        <Button variant="danger" size="xs" onPress={() => approveRefund(o.id)}>
                          同意退款
                        </Button>
                      ) : (
                        <span className="text-[12px] text-fg-muted">{o.createdAt}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </EnterpriseShell>
  );
}

/* ============================================================================
 * 2. 杏林诊室 · 智慧门诊医生工作站 (healthcare-clinic)
 * ========================================================================== */

interface PatientEntry {
  id: string;
  queueNo: string;
  name: string;
  gender: string;
  age: number;
  visitType: "初诊" | "复诊" | "优先";
  complaint: string;
  allergy: string;
  bp: string;
  hr: string;
  temp: string;
  seen?: boolean;
}

const INITIAL_PATIENTS: PatientEntry[] = [
  { id: "pt1", queueNo: "A014", name: "顾怀安", gender: "男", age: 58, visitType: "复诊", complaint: "高血压随访，近一周晨起收缩压波动于 146mmHg 左右", allergy: "青霉素类过敏", bp: "146/88 mmHg", hr: "74 bpm", temp: "36.5 °C" },
  { id: "pt2", queueNo: "A015", name: "沈玉华", gender: "女", age: 34, visitType: "初诊", complaint: "持续干咳 5 天，夜间加重，无发热及胸痛", allergy: "无已知过敏史", bp: "118/74 mmHg", hr: "78 bpm", temp: "36.8 °C" },
  { id: "pt3", queueNo: "E002", name: "陆景明", gender: "男", age: 67, visitType: "优先", complaint: "活动后胸闷气促 2 小时，既往冠心病支架植入史", allergy: "磺胺类过敏", bp: "154/92 mmHg", hr: "96 bpm", temp: "36.6 °C" },
  { id: "pt4", queueNo: "A016", name: "唐思宁", gender: "女", age: 29, visitType: "复诊", complaint: "甲状腺功能复查，带检血清 TSH 报告", allergy: "无已知过敏史", bp: "112/70 mmHg", hr: "71 bpm", temp: "36.4 °C" },
];

const DRUG_CATALOG = [
  { code: "RX-01", name: "氨氯地平片 5mg", dosage: "每日 1 次，每次 1 片，晨服", price: 24.5 },
  { code: "RX-02", name: "缬沙坦胶囊 80mg", dosage: "每日 1 次，每次 1 粒，餐前", price: 38.0 },
  { code: "RX-03", name: "阿托伐他汀钙片 20mg", dosage: "每晚 1 次，每次 1 片", price: 42.0 },
];

export function HealthcareClinicView() {
  const [patients, setPatients] = useState<PatientEntry[]>(INITIAL_PATIENTS);
  const [activeId, setActiveId] = useState("pt1");
  const [recordTab, setRecordTab] = useState<"emr" | "rx">("emr");
  const [diagnosis, setDiagnosis] = useState("原发性高血压（2 级，高危）；建议调整降压联合方案并 2 周后复查。");
  const [rxList, setRxList] = useState(DRUG_CATALOG.slice(0, 2));

  const current = patients.find((p) => p.id === activeId) ?? patients[0];
  const rxTotal = rxList.reduce((sum, item) => sum + item.price, 0);

  const completeVisit = () => {
    setPatients((prev) => prev.map((p) => (p.id === current.id ? { ...p, seen: true } : p)));
    toast.success(`已签发电子病历与处方（医保实时结算 ¥${rxTotal.toFixed(2)}）`);
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col bg-canvas text-fg">
      {/* Top Clinical Bar */}
      <header className="w-gov-sky-header flex h-13 shrink-0 items-center justify-between gap-3 px-4 md:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 items-center justify-center rounded-[7px] bg-accent text-accent-fg">
            <Heart className="size-4" />
          </span>
          <span className="text-[14.5px] font-semibold text-fg">杏林诊室 · 心血管内科 2 号诊室</span>
          <Chip tone="success" size="xs">医保专线在线</Chip>
        </div>
        <div className="flex items-center gap-2.5 text-[12.5px]">
          <span className="hidden text-fg-secondary sm:inline">值班医师：周明德（副主任医师）</span>
          <Avatar name="周明德" size="xs" tone="accent" />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden md:flex-row">
        {/* Left Waiting Queue */}
        <aside className="flex w-full shrink-0 flex-col border-b border-border bg-surface md:w-[260px] md:border-r md:border-b-0">
          <div className="flex items-center justify-between border-b border-separator px-3.5 py-2.5">
            <span className="text-[13px] font-semibold text-fg">候诊队列（{patients.filter((p) => !p.seen).length} 人）</span>
            <Button
              variant="secondary"
              size="xs"
              onPress={() => {
                const next = patients.find((p) => !p.seen && p.id !== activeId);
                if (next) {
                  setActiveId(next.id);
                  toast.info(`已呼叫下一位：${next.queueNo} ${next.name}`);
                }
              }}
            >
              叫号
            </Button>
          </div>
          <div className="flex flex-1 flex-row gap-2 overflow-x-auto p-2.5 md:flex-col md:overflow-y-auto">
            {patients.map((pt) => {
              const active = pt.id === current.id;
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => setActiveId(pt.id)}
                  className={cn(
                    "flex w-48 shrink-0 cursor-pointer flex-col gap-1 rounded-[10px] border p-3 text-left transition-colors md:w-full",
                    active
                      ? "border-accent bg-accent-soft/65"
                      : "border-separator bg-canvas hover:border-border-strong"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[12px] font-semibold text-accent">{pt.queueNo}</span>
                    <Chip
                      size="xs"
                      tone={pt.seen ? "success" : pt.visitType === "优先" ? "danger" : "neutral"}
                    >
                      {pt.seen ? "已诊" : pt.visitType}
                    </Chip>
                  </div>
                  <div className="text-[13.5px] font-semibold text-fg">
                    {pt.name} <span className="text-[12px] font-normal text-fg-muted">{pt.gender} · {pt.age}岁</span>
                  </div>
                  <p className="line-clamp-1 text-[11.5px] text-fg-secondary">{pt.complaint}</p>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Clinical Workspace */}
        <main className="min-w-0 flex-1 overflow-y-auto p-4 md:p-6">
          <div className="mx-auto flex w-full max-w-[960px] flex-col gap-4">
            {/* Patient Banner + Allergy Alert */}
            <div className="w-paper flex flex-wrap items-center justify-between gap-4 rounded-[12px] p-4">
              <div className="flex items-center gap-3">
                <Avatar name={current.name} size="md" tone="accent" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-[17px] font-semibold text-fg">{current.name}</h1>
                    <span className="text-[12.5px] text-fg-secondary">{current.gender} · {current.age} 岁</span>
                    <Chip tone={current.allergy.includes("过敏") ? "danger" : "neutral"} size="xs">
                      {current.allergy}
                    </Chip>
                  </div>
                  <p className="mt-1 text-[12.5px] text-fg-secondary">主诉：{current.complaint}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 text-[12px]">
                {[
                  { label: "血压", val: current.bp },
                  { label: "心率", val: current.hr },
                  { label: "体温", val: current.temp },
                ].map((v) => (
                  <div key={v.label} className="rounded-[8px] border border-separator bg-canvas px-3 py-1.5">
                    <div className="text-[11px] text-fg-muted">{v.label}</div>
                    <div className="w-num font-mono font-semibold text-fg">{v.val}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* EMR / Prescription Switcher */}
            <div className="w-paper flex flex-col gap-4 rounded-[12px] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Segment
                  size="sm"
                  ariaLabel="病历与处方切换"
                  value={recordTab}
                  onChange={setRecordTab}
                  options={[
                    { value: "emr", label: "电子病历书写" },
                    { value: "rx", label: `电子处方（${rxList.length} 项）` },
                  ]}
                />
                <div className="flex items-center gap-2">
                  <Button variant="secondary" size="sm" onPress={() => toast.info("已调阅近 6 个月检验报告")}>
                    历史检验
                  </Button>
                  <Button variant="primary" size="sm" onPress={completeVisit}>
                    <Check className="size-3.5" />
                    <span>签发并结束就诊</span>
                  </Button>
                </div>
              </div>

              {recordTab === "emr" ? (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                  <div className="flex flex-col gap-3 lg:col-span-7">
                    <Textarea
                      label="初步诊断与医嘱处置"
                      value={diagnosis}
                      onChange={(e) => setDiagnosis(e.target.value)}
                      rows={5}
                    />
                    <div className="grid grid-cols-2 gap-2.5 text-[12px]">
                      <div className="rounded-[9px] border border-separator bg-canvas p-3">
                        <div className="font-medium text-fg">建议检查项目</div>
                        <div className="mt-1 text-fg-secondary">动态心电图（24h）、肾功能五项、血脂四项</div>
                      </div>
                      <div className="rounded-[9px] border border-separator bg-canvas p-3">
                        <div className="font-medium text-fg">复诊预约周期</div>
                        <div className="mt-1 text-fg-secondary">14 天后心血管随访门诊复查血压日志</div>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2.5 rounded-[10px] border border-separator bg-canvas p-3.5 lg:col-span-5">
                    <div className="text-[13px] font-semibold text-fg">近期关键检验指标</div>
                    {[
                      { name: "低密度脂蛋白 LDL-C", val: "3.42 mmol/L", status: "偏高", tone: "warning" as const },
                      { name: "空腹血糖 FPG", val: "5.40 mmol/L", status: "正常", tone: "success" as const },
                      { name: "血肌酐 Scr", val: "76 μmol/L", status: "正常", tone: "success" as const },
                      { name: "糖化血红蛋白 HbA1c", val: "5.8%", status: "正常", tone: "success" as const },
                    ].map((lab) => (
                      <div key={lab.name} className="flex items-center justify-between border-b border-separator py-1.5 text-[12px] last:border-b-0">
                        <span className="text-fg-secondary">{lab.name}</span>
                        <span className="flex items-center gap-2">
                          <span className="w-num font-mono font-medium text-fg">{lab.val}</span>
                          <Chip tone={lab.tone} size="xs">{lab.status}</Chip>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <div className="divide-y divide-separator rounded-[10px] border border-separator bg-canvas">
                    {rxList.map((drug) => (
                      <div key={drug.code} className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-[12.5px]">
                        <div>
                          <div className="font-medium text-fg">{drug.name}</div>
                          <div className="text-[11.5px] text-fg-muted">{drug.dosage}</div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="w-num font-mono font-medium text-fg">¥{drug.price.toFixed(2)}</span>
                          <button
                            type="button"
                            onClick={() => setRxList((prev) => prev.filter((x) => x.code !== drug.code))}
                            className="cursor-pointer text-[12px] text-danger-fg hover:underline"
                          >
                            移除
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Button
                      variant="secondary"
                      size="xs"
                      onPress={() => {
                        const missing = DRUG_CATALOG.find((d) => !rxList.some((r) => r.code === d.code));
                        if (missing) setRxList((prev) => [...prev, missing]);
                        else toast.info("常用方案药品已全部加入处方");
                      }}
                    >
                      <Plus className="size-3.5" />
                      <span>添加常用降脂药</span>
                    </Button>
                    <span className="w-num text-[13px] font-semibold text-fg">
                      处方合计：¥{rxTotal.toFixed(2)}（医保甲类直报）
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. 里程碑 · 研发迭代与任务追踪台 (project-tracker)
 * ========================================================================== */

interface SprintIssue {
  id: string;
  title: string;
  priority: "P0" | "P1" | "P2";
  status: "待规划" | "开发中" | "待验收" | "已完成";
  assignee: string;
  points: number;
}

const INITIAL_ISSUES: SprintIssue[] = [
  { id: "WSH-214", title: "重构多端设计令牌构建管线并输出 WXSS/RN 产物", priority: "P0", status: "已完成", assignee: "林清河", points: 5 },
  { id: "WSH-218", title: "数据中台表格增加万行虚拟滚动与列显隐配置", priority: "P0", status: "开发中", assignee: "周予安", points: 8 },
  { id: "WSH-221", title: "接入本地 stdio MCP Server 实时源码查询接口", priority: "P1", status: "待验收", assignee: "陈思远", points: 5 },
  { id: "WSH-226", title: "优化移动端 390px 视口下的审批抽屉手势关闭", priority: "P1", status: "开发中", assignee: "林可欣", points: 3 },
  { id: "WSH-230", title: "补充政务服务小程序电子证照核验模块单测", priority: "P2", status: "待规划", assignee: "王浩然", points: 3 },
];

export function ProjectTrackerView() {
  const [viewMode, setViewMode] = useState<"list" | "board">("list");
  const [priority, setPriority] = useState<"all" | SprintIssue["priority"]>("all");
  const [issues, setIssues] = useState<SprintIssue[]>(INITIAL_ISSUES);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");

  const filtered = issues.filter((it) => priority === "all" || it.priority === priority);
  const donePts = issues.filter((i) => i.status === "已完成").reduce((s, i) => s + i.points, 0);
  const totalPts = issues.reduce((s, i) => s + i.points, 0);
  const pct = Math.round((donePts / Math.max(1, totalPts)) * 100);

  const cycleStatus = (id: string) => {
    const order: SprintIssue["status"][] = ["待规划", "开发中", "待验收", "已完成"];
    setIssues((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, status: order[(order.indexOf(i.status) + 1) % order.length] } : i
      )
    );
  };

  const addIssue = () => {
    if (!newTitle.trim()) return;
    const id = `WSH-${231 + issues.length}`;
    setIssues((prev) => [
      { id, title: newTitle.trim(), priority: "P1", status: "待规划", assignee: "周予安", points: 3 },
      ...prev,
    ]);
    setNewTitle("");
    setDialogOpen(false);
    toast.success(`已新建研发任务：${id}`);
  };

  return (
    <EnterpriseShell
      brand={
        <span className="flex items-center gap-2">
          <BrandTile letter="M" tone="accent" />
          <span>里程碑 · 研发协同</span>
        </span>
      }
      brandSub="Sprint 24"
      activeNav="sprint"
      userName="周予安"
      sidebarItems={[
        { id: "sprint", label: "当前迭代", group: "规划", icon: <Layers />, badge: issues.length },
        { id: "backlog", label: "需求池", group: "规划", icon: <Folder /> },
        { id: "roadmap", label: "版本路线图", group: "规划", icon: <Calendar /> },
        { id: "releases", label: "发布记录", group: "交付", icon: <ShieldCheck /> },
      ]}
    >
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-4 p-4 md:p-6">
        {/* Sprint Progress Header */}
        <div className="w-gov-sky-banner flex flex-col justify-between gap-4 rounded-[14px] p-4 sm:flex-row sm:items-center">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-[18px] font-semibold text-fg">Sprint 24 · 多端设计体系交付</h1>
              <Chip tone="accent" size="xs">剩余 4 天</Chip>
            </div>
            <div className="mt-2.5 flex max-w-[420px] items-center gap-3">
              <div className="flex-1">
                <ProgressBar value={pct} tone="accent" />
              </div>
              <span className="w-num font-mono text-[12px] text-fg-secondary">
                {donePts} / {totalPts} pts
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Segment
              size="xs"
              ariaLabel="视图模式"
              value={viewMode}
              onChange={setViewMode}
              options={[
                { value: "list", label: "列表" },
                { value: "board", label: "看板" },
              ]}
            />
            <Button variant="primary" size="sm" onPress={() => setDialogOpen(true)}>
              <Plus className="size-3.5" />
              <span>新建任务</span>
            </Button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Segment
            size="xs"
            ariaLabel="优先级筛选"
            value={priority}
            onChange={setPriority}
            options={[
              { value: "all", label: "全部优先级" },
              { value: "P0", label: "P0 阻塞" },
              { value: "P1", label: "P1 高" },
              { value: "P2", label: "P2 常规" },
            ]}
          />
          <span className="text-[12px] text-fg-muted">点击任务状态标签可快速推进流转</span>
        </div>

        {viewMode === "list" ? (
          <div className="w-paper divide-y divide-separator overflow-hidden rounded-[12px]">
            {filtered.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-[13px] hover:bg-canvas/70">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="w-num shrink-0 font-mono text-[12px] text-fg-muted">{item.id}</span>
                  <Chip size="xs" tone={item.priority === "P0" ? "danger" : item.priority === "P1" ? "warning" : "neutral"}>
                    {item.priority}
                  </Chip>
                  <span className="truncate font-medium text-fg">{item.title}</span>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="w-num rounded bg-fill px-1.5 py-0.5 font-mono text-[11px] text-fg-secondary">
                    {item.points} pt
                  </span>
                  <span className="text-[12px] text-fg-secondary">{item.assignee}</span>
                  <button type="button" onClick={() => cycleStatus(item.id)} className="cursor-pointer">
                    <Chip
                      size="xs"
                      tone={
                        item.status === "已完成"
                          ? "success"
                          : item.status === "开发中"
                            ? "accent"
                            : item.status === "待验收"
                              ? "warning"
                              : "neutral"
                      }
                    >
                      {item.status}
                    </Chip>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <KanbanBoard
            columns={(["待规划", "开发中", "待验收", "已完成"] as const).map((col) => ({
              id: col,
              title: col,
              tasks: filtered
                .filter((i) => i.status === col)
                .map((i) => ({
                  id: i.id,
                  title: `${i.id} ${i.title}`,
                  description: `优先级 ${i.priority} · ${i.points} 故事点`,
                  assignee: i.assignee,
                  assigneeTone: i.priority === "P0" ? "warning" : "accent",
                })),
            }))}
          />
        )}
      </div>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title="新建迭代任务" size="sm">
        <div className="flex flex-col gap-3">
          <Input
            label="任务标题"
            placeholder="输入具体研发交付项"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" size="sm" onPress={() => setDialogOpen(false)}>取消</Button>
            <Button variant="ink" size="sm" onPress={addIssue}>创建</Button>
          </div>
        </div>
      </Dialog>
    </EnterpriseShell>
  );
}

/* ============================================================================
 * 4. 随申掌办 · 政务服务 Mini App (mini-gov-service)
 * ========================================================================== */

export function MiniGovServiceView() {
  const [tab, setTab] = useState("home");

  return (
    <div className="flex h-full min-h-0 w-full items-center justify-center overflow-y-auto bg-canvas p-4">
      <div className="w-paper flex h-[700px] max-h-full w-full max-w-[390px] flex-col overflow-hidden rounded-[24px] bg-canvas">
        <CapsuleNavbar title="随申掌办" subtitle="政务服务" />

        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3.5">
          <NoticeBar text="2026 年度医保共济账户绑定已开放，支持线上零跑动办理" />

          {/* Sky-Blue Digital Citizen ID Card */}
          <div className="w-gov-blue-card flex flex-col gap-3 rounded-[14px] p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[11.5px] opacity-85">城市政务一码通</div>
                <div className="mt-0.5 text-[16px] font-semibold">陈思远 · 实名已核验</div>
              </div>
              <span className="rounded-[5px] bg-surface/20 px-2 py-0.5 text-[11px] font-medium text-accent-fg">
                L4 强认证
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-surface/20 pt-2.5 text-[12px]">
              <span>已关联电子证照 6 项</span>
              <button
                type="button"
                onClick={() => toast.info("已出示国密动态亮码凭证")}
                className="cursor-pointer rounded-[6px] bg-surface px-2.5 py-1 text-[11.5px] font-medium text-accent"
              >
                亮码办事
              </button>
            </div>
          </div>

          {/* 8-Tile Gov Service Grid */}
          <GridMenu
            columns={4}
            items={[
              { id: "med", label: "医保码", badge: "常用", icon: <Heart className="size-4" />, onPress: () => toast.info("打开医保电子凭证") },
              { id: "fund", label: "公积金", icon: <Folder className="size-4" />, onPress: () => toast.info("打开公积金查询") },
              { id: "ss", label: "社保明细", icon: <FileText className="size-4" />, onPress: () => toast.info("打开社保缴费记录") },
              { id: "house", label: "不动产", icon: <Layers className="size-4" />, onPress: () => toast.info("打开不动产证照") },
              { id: "car", label: "交通违章", icon: <Clock className="size-4" />, onPress: () => toast.info("打开交管服务") },
              { id: "tax", label: "个税核验", icon: <ShieldCheck className="size-4" />, onPress: () => toast.info("打开税务凭证") },
              { id: "book", label: "大厅预约", icon: <Calendar className="size-4" />, onPress: () => toast.info("打开政务大厅取号") },
              { id: "12345", label: "12345", icon: <Comment className="size-4" />, onPress: () => toast.info("打开热线随手拍") },
            ]}
          />

          {/* Live Application Progress */}
          <div className="w-paper flex flex-col gap-2.5 rounded-[12px] p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] font-semibold text-fg">我的办件进度</span>
              <span className="text-[11.5px] text-accent">2 件办理中</span>
            </div>
            {[
              { title: "居住证签注线上续期", no: "ZW20260509114", step: "公安核验中", pct: 75 },
              { title: "租房提取住房公积金", no: "ZW20260508092", step: "已放款至银行卡", pct: 100 },
            ].map((item) => (
              <div key={item.no} className="rounded-[9px] border border-separator bg-canvas p-2.5">
                <div className="flex items-center justify-between gap-2 text-[12.5px]">
                  <span className="font-medium text-fg">{item.title}</span>
                  <Chip tone={item.pct === 100 ? "success" : "accent"} size="xs">{item.step}</Chip>
                </div>
                <div className="mt-2">
                  <ProgressBar value={item.pct} tone={item.pct === 100 ? "success" : "accent"} />
                </div>
                <div className="w-num mt-1 font-mono text-[10.5px] text-fg-muted">办件号：{item.no}</div>
              </div>
            ))}
          </div>
        </div>

        <MiniTabBar
          activeId={tab}
          onChange={setTab}
          items={[
            { id: "home", label: "首页", icon: <Layers className="size-4" /> },
            { id: "service", label: "办事", icon: <FileText className="size-4" /> },
            { id: "cert", label: "亮证", icon: <ShieldCheck className="size-4" /> },
            { id: "mine", label: "我的", icon: <Person className="size-4" /> },
          ]}
        />
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. 和纸助手 · 移动原生 AI 协作 App (app-ai-companion)
 * ========================================================================== */

interface MobileChatTurn {
  id: string;
  role: "user" | "assistant";
  text: string;
  meta?: string;
}

export function AppAiCompanionView() {
  const [nav, setNav] = useState("chat");
  const [modelSheetOpen, setModelSheetOpen] = useState(false);
  const [activeModel, setActiveModel] = useState("Washi-Reasoner v2");
  const [input, setInput] = useState("");
  const [turns, setTurns] = useState<MobileChatTurn[]>([
    { id: "m1", role: "user", text: "汇总本周华东仓库缺货 SKU，并给出补货优先级。" },
    {
      id: "m2",
      role: "assistant",
      meta: "已检索仓储台账 · 耗时 1.2s",
      text: "共识别 3 款低库存商品：降噪会议耳机（剩 9 件，建议立即补货 120 件）、无线机械键盘（剩 12 件，建议补货 200 件）、140W 充电坞（剩 24 件，建议常规补货 150 件）。",
    },
  ]);

  const sendMessage = () => {
    const q = input.trim();
    if (!q) return;
    setTurns((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", text: q },
      {
        id: `a-${Date.now() + 1}`,
        role: "assistant",
        meta: `${activeModel} · 已完成结构化分析`,
        text: `已收到关于「${q}」的请求，相关数据摘要与待办清单已整理完毕，可直接转入审批流程。`,
      },
    ]);
    setInput("");
  };

  return (
    <div className="flex h-full min-h-0 w-full items-center justify-center overflow-y-auto bg-canvas p-4">
      <div className="w-paper relative flex h-[700px] max-h-full w-full max-w-[390px] flex-col overflow-hidden rounded-[24px] bg-canvas">
        <div className="min-h-0 flex-1 overflow-y-auto">
          <MobileShell
            framed={false}
            title="和纸助手"
            subtitle={activeModel}
            rightSlot={
              <button
                type="button"
                onClick={() => setModelSheetOpen(true)}
                className="cursor-pointer rounded-[7px] border border-border bg-surface px-2 py-1 text-[11px] font-medium text-fg-secondary"
              >
                切换模型
              </button>
            }
          >
            <div className="flex flex-col gap-3">
              {turns.map((turn) => (
                <div
                  key={turn.id}
                  className={cn(
                    "flex flex-col gap-1",
                    turn.role === "user" ? "items-end" : "items-start"
                  )}
                >
                  {turn.meta && (
                    <span className="font-mono text-[10.5px] text-fg-muted">{turn.meta}</span>
                  )}
                  <div
                    className={cn(
                      "max-w-[86%] rounded-[12px] px-3.5 py-2.5 text-[13px] leading-[20px]",
                      turn.role === "user"
                        ? "bg-accent text-accent-fg"
                        : "w-paper text-fg"
                    )}
                  >
                    {turn.text}
                  </div>
                </div>
              ))}

              {/* Quick Prompt Chips */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {["生成今日晨会纪要", "核查待签批公文"].map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setInput(p)}
                    className="cursor-pointer rounded-[8px] border border-separator bg-surface px-2.5 py-1 text-[11.5px] text-fg-secondary hover:border-accent hover:text-accent"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </MobileShell>
        </div>

        {/* Mobile Composer */}
        <div className="flex items-center gap-2 border-t border-separator bg-surface px-3 py-2.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }}
            placeholder="输入指令或问题"
            className="h-9 flex-1 rounded-[9px] border border-border-strong bg-canvas px-3 text-[13px] text-fg placeholder:text-fg-muted focus:border-accent focus:bg-surface focus:outline-none"
          />
          <button
            type="button"
            aria-label="发送消息"
            onClick={sendMessage}
            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[9px] bg-accent text-accent-fg"
          >
            <ArrowUp className="size-4" />
          </button>
        </div>

        <BottomTabBar
          activeId={nav}
          onChange={setNav}
          items={[
            { id: "chat", label: "对话", icon: <Terminal className="size-4" /> },
            { id: "tasks", label: "任务", icon: <Clock className="size-4" /> },
            { id: "docs", label: "知识库", icon: <FileText className="size-4" /> },
            { id: "me", label: "我的", icon: <Person className="size-4" /> },
          ]}
        />

        <ActionSheet
          open={modelSheetOpen}
          onClose={() => setModelSheetOpen(false)}
          title="选择推理模型"
          items={[
            { id: "r2", label: "Washi-Reasoner v2（深度推理）", onPress: () => setActiveModel("Washi-Reasoner v2") },
            { id: "f1", label: "Washi-Flash（低延迟速答）", onPress: () => setActiveModel("Washi-Flash") },
            { id: "gov", label: "政企内网专有模型（国密）", onPress: () => setActiveModel("政企内网专有模型") },
          ]}
        />
      </div>
    </div>
  );
}
