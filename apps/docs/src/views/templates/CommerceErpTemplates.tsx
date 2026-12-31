import { useMemo, useState } from "react";
import {
  Box,
  Check,
  Clock,
  Plus,
  Receipt,
} from "@gravity-ui/icons";
import {
  Button,
  Chip,
  CopyButton,
  DataTable,
  Descriptions,
  Drawer,
  ListFilterBar,
  MetricStrip,
  Pagination,
  SearchField,
  Segment,
  Select,
  StatusDot,
  Timeline,
  TreeView,
  toast,
  type DataTableColumn,
  type TreeNodeData,
} from "@washi/web/core";
import { ConsoleShell } from "./TemplateShell";

/* ==========================================================================
 * 5. erp-order-fulfillment · 澄流 ERP · 订单履约与仓储发货
 * ========================================================================== */

type OrderState = "pending" | "packing" | "shipped" | "done";

interface ErpOrder {
  id: string;
  orderNo: string;
  customer: string;
  warehouse: string;
  skuCount: number;
  amount: number;
  status: OrderState;
  createdAt: string;
  trackingNo: string;
}

const INITIAL_ORDERS: ErpOrder[] = [
  { id: "o1", orderNo: "SO-20261231-018", customer: "申城智能制造集团", warehouse: "华东昆山 1 号仓", skuCount: 14, amount: 128400, status: "pending", createdAt: "09:12", trackingNo: "待分配" },
  { id: "o2", orderNo: "SO-20261231-017", customer: "华东电网数科", warehouse: "华东昆山 1 号仓", skuCount: 6, amount: 86200, status: "packing", createdAt: "08:40", trackingNo: "SF1482901842" },
  { id: "o3", orderNo: "SO-20261230-094", customer: "远景新能源物流", warehouse: "华北廊坊中心仓", skuCount: 22, amount: 215000, status: "shipped", createdAt: "昨日 16:15", trackingNo: "JD0094812031" },
  { id: "o4", orderNo: "SO-20261230-089", customer: "南瑞智慧水务", warehouse: "华南东莞保税仓", skuCount: 8, amount: 64800, status: "done", createdAt: "昨日 11:05", trackingNo: "SF1482891004" },
  { id: "o5", orderNo: "SO-20261230-081", customer: "博康医疗影像", warehouse: "华东昆山 1 号仓", skuCount: 5, amount: 52000, status: "pending", createdAt: "昨日 09:20", trackingNo: "待分配" },
];

const ORDER_STATUS_META: Record<OrderState, { label: string; tone: "warning" | "accent" | "success" | "neutral" }> = {
  pending: { label: "待审核", tone: "warning" },
  packing: { label: "配货中", tone: "accent" },
  shipped: { label: "运输中", tone: "accent" },
  done: { label: "已签收", tone: "success" },
};

export function ErpOrderFulfillmentView({ isThumb: _isThumb = false }: { isThumb?: boolean } = {}) {
  const [orders, setOrders] = useState<ErpOrder[]>(INITIAL_ORDERS);
  const [statusTab, setStatusTab] = useState<"all" | OrderState>("all");
  const [warehouse, setWarehouse] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const visibleOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusTab !== "all" && o.status !== statusTab) return false;
      if (warehouse !== "all" && o.warehouse !== warehouse) return false;
      if (!q) return true;
      return o.orderNo.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q);
    });
  }, [orders, statusTab, warehouse, query]);

  const activeOrder = useMemo(
    () => orders.find((o) => o.id === activeOrderId) ?? null,
    [orders, activeOrderId]
  );

  const advanceOrder = (order: ErpOrder) => {
    const nextMap: Record<OrderState, OrderState> = {
      pending: "packing",
      packing: "shipped",
      shipped: "done",
      done: "done",
    };
    const next = nextMap[order.status];
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? {
              ...o,
              status: next,
              trackingNo: o.trackingNo === "待分配" ? `SF14829${Math.floor(10000 + Math.random() * 89999)}` : o.trackingNo,
            }
          : o
      )
    );
    toast.success(`${order.orderNo} 已推进至「${ORDER_STATUS_META[next].label}」`);
  };

  const columns: DataTableColumn<ErpOrder>[] = [
    {
      key: "orderNo",
      header: "订单编号",
      minWidth: 160,
      sortValue: (r) => r.orderNo,
      render: (r) => (
        <button
          type="button"
          onClick={() => setActiveOrderId(r.id)}
          className="cursor-pointer font-mono text-[12.5px] font-medium text-fg hover:text-accent"
        >
          {r.orderNo}
        </button>
      ),
      footer: (rows) => <span className="text-fg-secondary">合计（{rows.length} 单）</span>,
    },
    { key: "customer", header: "采购客户", minWidth: 150, render: (r) => <span className="font-medium text-fg">{r.customer}</span> },
    { key: "warehouse", header: "发货仓库", render: (r) => <span className="text-fg-secondary">{r.warehouse}</span> },
    {
      key: "skuCount",
      header: "件数",
      align: "right",
      sortValue: (r) => r.skuCount,
      render: (r) => <span className="w-num text-fg-secondary">{r.skuCount}</span>,
      footer: (rows) => <span className="w-num">{rows.reduce((s, r) => s + r.skuCount, 0)} 件</span>,
    },
    {
      key: "amount",
      header: "订单金额",
      align: "right",
      sortValue: (r) => r.amount,
      render: (r) => <span className="w-num font-medium text-fg">¥{r.amount.toLocaleString()}</span>,
      footer: (rows) => (
        <span className="w-num font-semibold text-fg">
          ¥{rows.reduce((s, r) => s + r.amount, 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "status",
      header: "履约状态",
      render: (r) => (
        <StatusDot
          tone={ORDER_STATUS_META[r.status].tone}
          label={ORDER_STATUS_META[r.status].label}
          live={r.status === "shipped"}
        />
      ),
    },
    {
      key: "act",
      header: "操作",
      align: "right",
      render: (r) =>
        r.status !== "done" ? (
          <Button variant="secondary" size="xs" onPress={() => advanceOrder(r)}>
            {r.status === "pending" ? "审单" : r.status === "packing" ? "发货" : "签收"}
          </Button>
        ) : (
          <span className="text-[12px] text-fg-muted">已完结</span>
        ),
    },
  ];

  const totalAmount = orders.reduce((s, o) => s + o.amount, 0);
  const pendingCount = orders.filter((o) => o.status === "pending").length;

  return (
    <ConsoleShell
      variant="board"
      brand={
        <span className="flex items-center gap-2">
          <Box className="size-4 text-accent" />
          <span>澄流 ERP</span>
        </span>
      }
      sidebarWidth="w-[200px]"
      sidebarItems={[
        { id: "all", label: "全部订单", icon: <Receipt />, badge: orders.length, group: "订单履约" },
        { id: "pending", label: "待审核订单", icon: <Check />, badge: pendingCount || undefined, group: "订单履约" },
        { id: "packing", label: "波次配货中", icon: <Box />, group: "仓储作业" },
        { id: "shipped", label: "在途物流", icon: <Clock />, group: "仓储作业" },
      ]}
      activeNav={statusTab}
      onNavChange={(id) => setStatusTab(id as typeof statusTab)}
      headerLeft={
        <Segment
          size="sm"
          value={statusTab}
          onChange={(v) => setStatusTab(v as typeof statusTab)}
          options={[
            { value: "all", label: "全部" },
            { value: "pending", label: "待审" },
            { value: "packing", label: "配货" },
            { value: "shipped", label: "在途" },
            { value: "done", label: "已签收" },
          ]}
        />
      }
      headerRight={
        <Button
          variant="primary"
          size="xs"
          onPress={() => {
            const nextIds = selectedIds.length > 0 ? selectedIds : orders.filter((o) => o.status === "pending").map((o) => o.id);
            if (nextIds.length === 0) {
              toast.info("当前无待审核订单");
              return;
            }
            setOrders((prev) =>
              prev.map((o) => (nextIds.includes(o.id) && o.status === "pending" ? { ...o, status: "packing" } : o))
            );
            setSelectedIds([]);
            toast.success(`已批量审核 ${nextIds.length} 笔订单进入配货波次`);
          }}
        >
          批量审单放行
        </Button>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-6">
        <MetricStrip
          compact
          items={[
            { label: "当日履约总额", value: `¥${(totalAmount / 10000).toFixed(1)} 万`, delta: { value: "+11.2%", direction: "up" } },
            { label: "待审核订单", value: String(pendingCount), tone: pendingCount > 0 ? "accent" : "default" },
            { label: "24h 发货达标率", value: "98.6%" },
            { label: "在途包裹", value: String(orders.filter((o) => o.status === "shipped").length) },
          ]}
        />

        <ListFilterBar
          onSearch={() => toast.info(`命中 ${visibleOrders.length} 笔订单`)}
          onReset={() => {
            setQuery("");
            setWarehouse("all");
            setStatusTab("all");
          }}
        >
          <div className="min-w-[200px] flex-1">
            <SearchField size="sm" value={query} onChange={setQuery} placeholder="检索订单号或采购客户…" />
          </div>
          <div className="w-44">
            <Select
              size="sm"
              value={warehouse}
              onChange={setWarehouse}
              options={[
                { value: "all", label: "全部仓库" },
                { value: "华东昆山 1 号仓", label: "华东昆山 1 号仓" },
                { value: "华北廊坊中心仓", label: "华北廊坊中心仓" },
                { value: "华南东莞保税仓", label: "华南东莞保税仓" },
              ]}
            />
          </div>
        </ListFilterBar>

        <DataTable
          rows={visibleOrders}
          columns={columns}
          getRowId={(r) => r.id}
          resizable
          selectable
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          flat
        />

        <Pagination page={page} totalPages={1} totalItems={visibleOrders.length} pageSize={10} onChange={setPage} />
      </div>

      <Drawer
        open={Boolean(activeOrder)}
        onClose={() => setActiveOrderId(null)}
        title={activeOrder?.orderNo ?? ""}
        description={activeOrder ? `${activeOrder.customer} · ${activeOrder.warehouse}` : undefined}
        footer={
          activeOrder && (
            <div className="flex w-full items-center justify-between">
              <CopyButton value={activeOrder.trackingNo} showLabel label="复制运单号" />
              <Button variant="secondary" size="sm" onPress={() => setActiveOrderId(null)}>
                关闭
              </Button>
            </div>
          )
        }
      >
        {activeOrder && (
          <div className="flex flex-col gap-5">
            <Descriptions
              columns={2}
              items={[
                { label: "采购客户", value: activeOrder.customer },
                { label: "出库仓库", value: activeOrder.warehouse },
                { label: "订单金额", value: <span className="w-num font-semibold">¥{activeOrder.amount.toLocaleString()}</span> },
                { label: "物流运单", value: <code className="font-mono text-[12px]">{activeOrder.trackingNo}</code> },
              ]}
            />
            <div className="flex flex-col gap-3 border-t border-border pt-4">
              <div className="text-[13px] font-semibold text-fg">履约轨迹</div>
              <Timeline
                items={[
                  { id: "l1", title: "订单创建并锁定库存", time: activeOrder.createdAt, tone: "success" },
                  {
                    id: "l2",
                    title: activeOrder.status === "pending" ? "等待财务与风控审单" : "审单通过，已下发 WMS 拣货",
                    time: activeOrder.status === "pending" ? "待处理" : "已流转",
                    tone: activeOrder.status === "pending" ? "warning" : "success",
                  },
                ]}
              />
            </div>
          </div>
        )}
      </Drawer>
    </ConsoleShell>
  );
}

/* ==========================================================================
 * 6. commerce-sku-manager · 商品目录与 SKU 库存管理台 (Inline Edit + Tree DnD)
 * ========================================================================== */

interface SkuRow {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  listed: boolean;
}

const INITIAL_CATS: TreeNodeData[] = [
  {
    id: "all",
    label: "全部分类",
    locked: true,
    children: [
      { id: "edge-hw", label: "边缘计算网关", badge: 2 },
      { id: "sensor", label: "工业物联传感", badge: 2 },
      { id: "accessory", label: "电源与配件", badge: 1 },
    ],
  },
];

const INITIAL_SKUS: SkuRow[] = [
  { id: "s1", sku: "SKU-EG400-PRO", name: "Kestrel 边缘推理盒 64T", category: "edge-hw", price: 12800, stock: 42, listed: true },
  { id: "s2", sku: "SKU-EG200-LITE", name: "Kestrel 轻型网关 16T", category: "edge-hw", price: 4600, stock: 128, listed: true },
  { id: "s3", sku: "SKU-HYD-RADAR", name: "毫米波水位监测雷达", category: "sensor", price: 3200, stock: 9, listed: true },
  { id: "s4", sku: "SKU-RAIN-PRO", name: "翻斗式高精度雨量计", category: "sensor", price: 1850, stock: 64, listed: true },
  { id: "s5", sku: "SKU-PSU-48V", name: "工业宽温冗余电源模块", category: "accessory", price: 680, stock: 0, listed: false },
];

export function CommerceSkuManagerView({ isThumb = false }: { isThumb?: boolean }) {
  const [catId, setCatId] = useState("all");
  const [skus, setSkus] = useState<SkuRow[]>(INITIAL_SKUS);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [query, setQuery] = useState("");

  const visibleSkus = useMemo(() => {
    const q = query.trim().toLowerCase();
    return skus.filter((s) => {
      if (catId !== "all" && s.category !== catId) return false;
      if (!q) return true;
      return s.name.toLowerCase().includes(q) || s.sku.toLowerCase().includes(q);
    });
  }, [skus, catId, query]);

  const cols: DataTableColumn<SkuRow>[] = [
    {
      key: "sku",
      header: "SKU / 商品名称",
      minWidth: 200,
      sortValue: (r) => r.name,
      render: (r) => (
        <div className="flex flex-col">
          <span className="font-medium text-fg">{r.name}</span>
          <span className="font-mono text-[11px] text-fg-muted">{r.sku}</span>
        </div>
      ),
      footer: (rows) => <span className="text-fg-secondary">共 {rows.length} 个 SKU</span>,
    },
    {
      key: "price",
      header: "单价（点击改价）",
      align: "right",
      sortValue: (r) => r.price,
      editable: {
        type: "number",
        getValue: (r) => r.price,
        onCommit: (row, next) => {
          const val = Math.max(1, Number(next) || row.price);
          setSkus((prev) => prev.map((s) => (s.id === row.id ? { ...s, price: val } : s)));
          toast.success(`${row.sku} 价格已更新为 ¥${val.toLocaleString()}`);
        },
      },
      render: (r) => <span className="w-num font-medium text-fg">¥{r.price.toLocaleString()}</span>,
    },
    {
      key: "stock",
      header: "可用库存（点击改库）",
      align: "right",
      sortValue: (r) => r.stock,
      editable: {
        type: "number",
        getValue: (r) => r.stock,
        onCommit: (row, next) => {
          const val = Math.max(0, Math.floor(Number(next) || 0));
          setSkus((prev) => prev.map((s) => (s.id === row.id ? { ...s, stock: val } : s)));
          toast.success(`${row.sku} 库存已调整为 ${val}`);
        },
      },
      render: (r) => (
        <span className={r.stock <= 10 ? "w-num font-semibold text-danger-fg" : "w-num text-fg"}>
          {r.stock}
        </span>
      ),
      footer: (rows) => <span className="w-num">{rows.reduce((s, r) => s + r.stock, 0)} 件</span>,
    },
    {
      key: "value",
      header: "货值小计",
      align: "right",
      render: (r) => <span className="w-num text-fg-secondary">¥{(r.price * r.stock).toLocaleString()}</span>,
      footer: (rows) => (
        <span className="w-num font-semibold text-fg">
          ¥{rows.reduce((s, r) => s + r.price * r.stock, 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: "listed",
      header: "状态",
      render: (r) => (
        <StatusDot
          tone={!r.listed ? "neutral" : r.stock <= 10 ? "warning" : "success"}
          label={!r.listed ? "已下架" : r.stock <= 10 ? "低库存" : "在售中"}
        />
      ),
    },
  ];

  const lowStockCount = skus.filter((s) => s.stock <= 10).length;

  return (
    <ConsoleShell
      variant="board"
      brand={
        <span className="flex items-center gap-2">
          <Box className="size-4 text-accent" />
          <span>商品与 SKU 库</span>
        </span>
      }
      headerLeft={<span className="text-[13.5px] font-semibold text-fg">支持单元格行内改价与改库存</span>}
      headerRight={
        <div className="flex items-center gap-2">
          {selectedIds.length > 0 && (
            <Button
              variant="secondary"
              size="xs"
              onPress={() => {
                setSkus((prev) =>
                  prev.map((s) => (selectedIds.includes(s.id) ? { ...s, listed: !s.listed } : s))
                );
                setSelectedIds([]);
                toast.success("已切换选中商品上下架状态");
              }}
            >
              批量切换上下架
            </Button>
          )}
          <Button
            variant="primary"
            size="xs"
            onPress={() => {
              const id = `s-${Date.now()}`;
              setSkus((prev) => [
                { id, sku: `SKU-NEW-${prev.length + 1}`, name: "新建标准硬件 SKU", category: "edge-hw", price: 2400, stock: 25, listed: true },
                ...prev,
              ]);
              toast.success("已新增 SKU，可直接点击价格/库存行内修改");
            }}
          >
            <Plus className="size-3.5" />
            <span>新增 SKU</span>
          </Button>
        </div>
      }
    >
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {!isThumb && (
          <aside className="hidden w-[212px] shrink-0 flex-col border-r border-border bg-surface p-3 lg:flex">
            <div className="mb-2 px-1 text-[12px] font-semibold text-fg">商品类目（支持拖拽）</div>
            <TreeView
              nodes={INITIAL_CATS}
              selectedId={catId}
              defaultExpandedIds={["all"]}
              draggable
              onDropNode={(dragId, targetId) => toast.info(`已请求将类目 ${dragId} 移动至 ${targetId}`)}
              onSelect={(id) => setCatId(id)}
            />
          </aside>
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-5 overflow-y-auto p-6">
          <MetricStrip
            compact
            items={[
              { label: "在售 SKU", value: `${skus.filter((s) => s.listed).length}/${skus.length}` },
              { label: "库存总货值", value: `¥${(skus.reduce((a, s) => a + s.price * s.stock, 0) / 10000).toFixed(1)} 万` },
              { label: "低库存预警", value: String(lowStockCount), tone: lowStockCount > 0 ? "danger" : "default" },
            ]}
          />

          <div className="flex items-center justify-between gap-3">
            <div className="w-64">
              <SearchField size="sm" value={query} onChange={setQuery} placeholder="检索 SKU 编码或商品名…" />
            </div>
            <Chip tone="neutral" size="xs">点击「单价 / 库存」单元格即可直接编辑</Chip>
          </div>

          <DataTable
            rows={visibleSkus}
            columns={cols}
            getRowId={(r) => r.id}
            resizable
            selectable
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
            flat
          />
        </div>
      </div>
    </ConsoleShell>
  );
}
