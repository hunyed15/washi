import { useState } from "react";
import { ArrowDownToLine } from "@gravity-ui/icons";
import { Avatar, Button, Card, Chip, DataTable, KpiCard, Pagination, Segment, toast } from "@washi/web";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DASHBOARD_AREA, DASHBOARD_BARS, RECENT_ORDERS, type OrderRow } from "../data/demo";

const tooltipStyle = {
  background: "var(--w-overlay)",
  border: "1px solid var(--w-border)",
  borderRadius: 12,
  fontSize: 12,
  boxShadow: "var(--w-shadow-overlay)",
};

const statusMap: Record<OrderRow["status"], { label: string; tone: "success" | "accent" | "neutral" }> = {
  paid: { label: "已付款", tone: "success" },
  shipping: { label: "配送中", tone: "accent" },
  refunded: { label: "已退款", tone: "neutral" },
};

export function OpsDashboardView() {
  const [range, setRange] = useState<"7d" | "30d" | "90d">("7d");
  const [page, setPage] = useState(1);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-5 pb-8 md:px-6">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-medium tracking-[-0.015em] text-fg">晚上好，思远</h2>
            <p className="mt-0.5 text-[13px] text-fg-secondary">今天有 38 笔订单待发货。</p>
          </div>
          <div className="flex items-center gap-2">
            <Segment
              ariaLabel="统计周期"
              value={range}
              onChange={setRange}
              options={[
                { value: "7d", label: "7 天" },
                { value: "30d", label: "30 天" },
                { value: "90d", label: "90 天" },
              ]}
            />
            <Button variant="secondary" size="sm" onPress={() => toast.info("已生成 CSV 经营明细")}>
              <ArrowDownToLine className="size-3.5" />
              <span>导出</span>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="收入" value={range === "7d" ? "¥1,378,000" : "¥5,412,300"} trend={{ value: "14.2%", direction: "up" }} />
          <KpiCard label="订单" value={range === "7d" ? "3,482" : "13,906"} trend={{ value: "8.1%", direction: "up" }} />
          <KpiCard label="新客户" value="612" trend={{ value: "2.4%", direction: "down" }} />
          <KpiCard label="退款率" value="1.8%" trend={{ value: "0.3%", direction: "down", positive: true }} />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Card className="lg:col-span-8">
            <Card.Header>
              <div>
                <Card.Title>收入</Card.Title>
                <div className="w-num mt-1 text-[23px] font-medium tracking-[-0.02em] text-fg">¥1,378,000</div>
              </div>
              <div className="flex items-center gap-3 text-[12px] text-fg-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-[var(--w-chart-1)]" />
                  本期
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-[var(--w-chart-3)]" />
                  上期
                </span>
              </div>
            </Card.Header>
            <Card.Body className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={DASHBOARD_AREA} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id="w-dash-rev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--w-chart-1)" stopOpacity={0.16} />
                      <stop offset="100%" stopColor="var(--w-chart-1)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="var(--w-separator)" vertical={false} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: "var(--w-fg-muted)" }} axisLine={false} tickLine={false} />
                  <YAxis
                    width={44}
                    tickFormatter={(v: number) => `${Math.round(v / 1000)}k`}
                    tick={{ fontSize: 12, fill: "var(--w-fg-muted)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <ReTooltip contentStyle={tooltipStyle} formatter={(v) => `¥${Number(v).toLocaleString()}`} />
                  <Area type="monotone" dataKey="previous" name="上期" stroke="var(--w-chart-3)" strokeWidth={1.5} strokeDasharray="4 4" fill="transparent" isAnimationActive={false} />
                  <Area type="monotone" dataKey="current" name="本期" stroke="var(--w-chart-1)" strokeWidth={2} fill="url(#w-dash-rev)" isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>

          <Card className="lg:col-span-4">
            <Card.Header>
              <Card.Title>渠道订单</Card.Title>
              <span className="text-[12px] text-fg-muted">近 7 天</span>
            </Card.Header>
            <Card.Body className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={DASHBOARD_BARS} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 0 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="channel" width={48} tick={{ fontSize: 12.5, fill: "var(--w-fg-secondary)" }} axisLine={false} tickLine={false} />
                  <ReTooltip cursor={{ fill: "var(--fill)" }} contentStyle={tooltipStyle} />
                  <Bar dataKey="value" name="订单" fill="var(--w-chart-1)" radius={[0, 6, 6, 0]} barSize={14} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </Card.Body>
          </Card>
        </div>

        <section aria-label="最近订单">
          <DataTable
            rows={RECENT_ORDERS}
            getRowId={(r) => r.id}
            searchable
            searchPlaceholder="搜索客户或商品"
            searchFilter={(r, q) => r.customer.includes(q) || r.product.toLowerCase().includes(q)}
            toolbar={
              <div className="order-first flex items-center gap-2">
                <h2 className="text-[15px] font-medium text-fg">最近订单</h2>
                <span className="w-num text-[12.5px] text-fg-muted">{RECENT_ORDERS.length}</span>
              </div>
            }
            columns={[
              { key: "id", header: "订单", render: (r) => <span className="w-num text-fg-secondary">{r.id}</span> },
              {
                key: "customer",
                header: "客户",
                sortValue: (r) => r.customer,
                render: (r) => (
                  <span className="flex items-center gap-2.5">
                    <Avatar name={r.customer.slice(1)} size="xs" tone="neutral" />
                    <span className="font-medium">{r.customer}</span>
                  </span>
                ),
              },
              { key: "product", header: "商品", render: (r) => <span className="text-fg-secondary">{r.product}</span> },
              {
                key: "amount",
                header: "金额",
                align: "right",
                sortValue: (r) => r.amount,
                render: (r) => <span className="w-num">¥{r.amount.toLocaleString()}</span>,
              },
              { key: "date", header: "时间", align: "right", render: (r) => <span className="w-num text-fg-muted">{r.date}</span> },
              {
                key: "status",
                header: "状态",
                align: "right",
                render: (r) => (
                  <Chip tone={statusMap[r.status].tone} size="xs">
                    {statusMap[r.status].label}
                  </Chip>
                ),
              },
            ]}
          />

          <div className="mt-3 px-1">
            <Pagination page={page} totalPages={4} totalItems={24} onChange={setPage} size="sm" />
          </div>
        </section>
      </div>
    </div>
  );
}
