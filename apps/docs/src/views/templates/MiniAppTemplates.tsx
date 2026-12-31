import { useState } from "react";
import {
  Calendar,
  Clock,
  Compass,
  FileText,
  House,
  MapPin,
  Person,
  QrCode,
  ShieldCheck,
  ShoppingCart,
  Star,
  Ticket,
} from "@gravity-ui/icons";
import { QRCodeCard, toast, useIsDarkMode } from "@washi/web/core";
import {
  CapsuleNavbar,
  CascaderPicker,
  GridMenu,
  MiniButton,
  MiniCellGroup,
  MiniPopup,
  MiniTabBar,
  NoticeBar,
  PickupCodeCard,
  SkuActionBar,
  WashiMiniProvider,
  type CascaderOption,
} from "@washi/mini-app";
import { MobileDeviceStage } from "./TemplateShell";

/* ==========================================================================
 * 15. mini-retail-order · 山野制茶 · 新零售点单与核销小程序 (@washi/mini-app)
 * ========================================================================== */

interface DrinkItem {
  id: string;
  category: "signature" | "fruit" | "latte";
  name: string;
  desc: string;
  sales: string;
  price: number;
  tag?: string;
  tileClass: string;
  monogram: string;
}

const DRINK_CATS = [
  { id: "signature", label: "当季招牌" },
  { id: "fruit", label: "鲜果冷萃" },
  { id: "latte", label: "燕麦拿铁" },
] as const;

const DRINKS: DrinkItem[] = [
  { id: "d1", category: "signature", name: "岚山焙茶鲜乳", desc: "宇治一段焙茶 · 低温鲜奶", sales: "月售 1.8k", price: 18, tag: "招牌", tileClass: "w-icon-tile-amber", monogram: "焙" },
  { id: "d2", category: "fruit", name: "青提冷萃毛尖", desc: "阳光玫瑰 · 现萃明前绿茶", sales: "月售 1.2k", price: 21, tag: "当季", tileClass: "w-icon-tile-green", monogram: "提" },
  { id: "d3", category: "latte", name: "桂花酒酿燕麦拿铁", desc: "金桂蜜酿 · 0 乳糖燕麦", sales: "月售 960", price: 22, tag: "热销", tileClass: "w-icon-tile-blue", monogram: "桂" },
  { id: "d4", category: "fruit", name: "冰摇白桃乌龙", desc: "蜜桃果肉 · 高山清香乌龙", sales: "月售 840", price: 16, tileClass: "w-icon-tile-red", monogram: "桃" },
];

export function MiniRetailOrderView({ isThumb = false }: { isThumb?: boolean }) {
  const isDark = useIsDarkMode();
  const [tab, setTab] = useState("order");
  const [activeCat, setActiveCat] = useState<"all" | DrinkItem["category"]>("all");
  const [specDrink, setSpecDrink] = useState<DrinkItem | null>(null);
  const [ice, setIce] = useState("少冰");
  const [sugar, setSugar] = useState("三分糖");
  const [cart, setCart] = useState<Array<{ name: string; spec: string; price: number }>>([
    { name: "岚山焙茶鲜乳", spec: "少冰 · 三分糖", price: 18 },
  ]);
  const [pickupCode, setPickupCode] = useState("A042");
  const [qrOpen, setQrOpen] = useState(false);

  const totalPrice = cart.reduce((sum, item) => sum + item.price, 0);

  const handleAddSpecToCart = () => {
    if (!specDrink) return;
    setCart((prev) => [...prev, { name: specDrink.name, spec: `${ice} · ${sugar}`, price: specDrink.price }]);
    toast.success(`已加入：${specDrink.name}（${ice}/${sugar}）`);
    setSpecDrink(null);
  };

  const handleCheckout = () => {
    if (cart.length === 0) {
      toast.info("请先选购饮品");
      return;
    }
    const nextNum = 43 + cart.length;
    setPickupCode(`A0${nextNum}`);
    setCart([]);
    setTab("pickup");
    toast.success(`下单成功，取餐号 A0${nextNum}`);
  };

  return (
    <MobileDeviceStage
      platformLabel="Taro 4 / 微信小程序 · Route B"
      packageName="@washi/mini-app"
      title="山野制茶 · 新零售点单与核销小程序"
      summary="100% 基于 @washi/mini-app 零 DOM 原语与 WXSS 规范，直接替换注入 @tarojs/components 即可编译至微信/支付宝/抖音小程序。"
      capabilities={[
        "原生 CapsuleNavbar 胶囊避让顶栏与 NoticeBar 门店公告",
        "MiniPopup 规格选配（冰度/甜度）实时联动吸底 SkuActionBar 计价",
        "结算自动生成新取餐号，PickupCodeCard 支持唤起真实 ISO QR 核销码",
      ]}
      isThumb={isThumb}
    >
      <WashiMiniProvider theme={isDark ? "dark" : "light"} locale="zh-CN">
        <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
          <CapsuleNavbar title="山野制茶" subtitle="静安嘉里中心店 · 距您 180m" />
          <NoticeBar text="早间现萃直减 ¥3 · 下单后约 4 分钟可取" tone="accent" />

          <div style={{ flex: 1, overflowY: "auto", padding: 12, display: "flex", flexDirection: "column", gap: 10 }}>
            {tab === "order" && (
              <div className="flex flex-col gap-2.5">
                {/* Fresh Botanical Daylight Tea Promo Card */}
                <div className="w-soft-botanical-card flex items-center justify-between rounded-[14px] px-3.5 py-3">
                  <div>
                    <div className="text-[11px] font-medium text-success-fg">当季限定 · 现萃直减</div>
                    <div className="mt-0.5 text-[14px] font-bold text-fg">岚山焙茶系列领券立减 ¥3</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toast.success("已领取 ¥3 早间现萃立减券")}
                    className="cursor-pointer rounded-full bg-accent px-3 py-1.5 text-[11.5px] font-semibold text-accent-fg"
                  >
                    立即领取
                  </button>
                </div>

                {/* Category Filter Strip */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveCat("all")}
                    className={`cursor-pointer rounded-full px-2.5 py-1 text-[11.5px] font-medium ${
                      activeCat === "all"
                        ? "w-nav-pill-active"
                        : "w-inner-tile text-fg-secondary"
                    }`}
                  >
                    全部现萃
                  </button>
                  {DRINK_CATS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setActiveCat(c.id)}
                      className={`cursor-pointer rounded-full px-2.5 py-1 text-[11.5px] font-medium ${
                        activeCat === c.id
                          ? "w-nav-pill-active"
                          : "w-inner-tile text-fg-secondary"
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>

                {/* Visual Drink Cards */}
                <div className="flex flex-col gap-2">
                  {DRINKS.filter((d) => activeCat === "all" || d.category === activeCat).map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center gap-3 rounded-[12px] border border-border bg-surface p-2.5"
                    >
                      <div
                        className={`${d.tileClass} flex size-14 shrink-0 flex-col items-center justify-center rounded-[10px]`}
                      >
                        <span className="text-[18px] font-bold leading-none">{d.monogram}</span>
                        <span className="mt-1 text-[9.5px] opacity-80">现萃</span>
                      </div>
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-[13.5px] font-semibold text-fg">{d.name}</span>
                          {d.tag && (
                            <span className="rounded-[4px] bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent-soft-fg">
                              {d.tag}
                            </span>
                          )}
                        </div>
                        <span className="truncate text-[11px] text-fg-secondary">{d.desc}</span>
                        <div className="mt-1 flex items-center justify-between">
                          <div className="flex items-baseline gap-1.5">
                            <span className="w-num text-[15px] font-bold text-fg">¥{d.price}</span>
                            <span className="text-[10.5px] text-fg-muted">{d.sales}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSpecDrink(d)}
                            className="cursor-pointer rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold text-accent-fg"
                          >
                            选规格
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === "pickup" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <PickupCodeCard
                  code={pickupCode}
                  storeName="山野制茶 · 静安嘉里中心店"
                  statusLabel="制作中"
                  etaText="前方 2 杯 · 预计 3 分钟"
                  onShowQr={() => setQrOpen(true)}
                />
                <MiniCellGroup
                  title="门店自提指引"
                  items={[
                    { id: "g1", label: "取餐台位置", value: "B1 层东区扶梯旁" },
                    { id: "g2", label: "联系电话", value: "021-6288-4012" },
                  ]}
                />
              </div>
            )}

            {tab === "me" && (
              <MiniCellGroup
                title="山野茶客会员"
                items={[
                  { id: "m1", label: "可用饮品券", value: "2 张", badge: 2 },
                  { id: "m2", label: "茶芽积分", value: "480 分" },
                  { id: "m3", label: "开具电子发票", value: "查看可开订单", onPress: () => toast.info("当前有 3 笔订单可开具数电发票") },
                ]}
              />
            )}
          </div>

          {tab === "order" && (
            <SkuActionBar
              cartCount={cart.length}
              priceLabel={`¥${totalPrice}`}
              secondaryLabel="清空"
              primaryLabel="立即结算"
              onSecondaryPress={() => setCart([])}
              onPrimaryPress={handleCheckout}
            />
          )}

          <MiniTabBar
            activeId={tab}
            onChange={setTab}
            items={[
              { id: "order", label: "点单", icon: <ShoppingCart className="size-4" />, badge: cart.length || undefined },
              { id: "pickup", label: "取餐", icon: <QrCode className="size-4" /> },
              { id: "me", label: "我的", icon: <Person className="size-4" /> },
            ]}
          />

          {/* Drink Spec Selector Popup */}
          <MiniPopup
            open={Boolean(specDrink)}
            onClose={() => setSpecDrink(null)}
            title={specDrink ? `${specDrink.name} · ¥${specDrink.price}` : "选配规格"}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <div style={{ fontSize: 12, marginBottom: 6, opacity: 0.7 }}>冰度</div>
                <div style={{ display: "flex", gap: 8 }}>
                  {["正常冰", "少冰", "去冰", "热饮"].map((opt) => (
                    <MiniButton
                      key={opt}
                      label={opt}
                      size="sm"
                      variant={ice === opt ? "primary" : "secondary"}
                      onClick={() => setIce(opt)}
                    />
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize: 12, marginBottom: 6, opacity: 0.7 }}>甜度</div>
                <div style={{ display: "flex", gap: 8 }}>
                  {["标准糖", "五分糖", "三分糖", "不另外加糖"].map((opt) => (
                    <MiniButton
                      key={opt}
                      label={opt}
                      size="sm"
                      variant={sugar === opt ? "primary" : "secondary"}
                      onClick={() => setSugar(opt)}
                    />
                  ))}
                </div>
              </div>
              <MiniButton label="加入购物袋" variant="primary" block onClick={handleAddSpecToCart} />
            </div>
          </MiniPopup>

          {/* Real ISO QR Code Pickup Modal */}
          <MiniPopup open={qrOpen} onClose={() => setQrOpen(false)} title={`核销取餐码 · ${pickupCode}`}>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <QRCodeCard
                title={`取餐号 ${pickupCode}`}
                subtitle="请向门店核销机出示此二维码"
                value={`washi://pickup/shanye/${pickupCode}`}
                sizePx={156}
              />
            </div>
          </MiniPopup>
        </div>
      </WashiMiniProvider>
    </MobileDeviceStage>
  );
}

/* ==========================================================================
 * 16. mini-service-booking · 城事通预约 · 本地生活与便民预约小程序 (@washi/mini-app)
 * ========================================================================== */

const BRANCH_OPTIONS: CascaderOption[] = [
  {
    value: "sh",
    label: "上海市",
    children: [
      {
        value: "pd",
        label: "浦东新区",
        children: [
          { value: "pd-hall", label: "浦东市民中心 · 合欢路大厅" },
          { value: "pd-zjk", label: "张江科学城分中心" },
        ],
      },
      {
        value: "ja",
        label: "静安区",
        children: [{ value: "ja-hall", label: "静安区政务服务中心" }],
      },
    ],
  },
  {
    value: "hz",
    label: "杭州市",
    children: [
      {
        value: "xh",
        label: "西湖区",
        children: [{ value: "xh-hall", label: "西湖区行政服务中心" }],
      },
    ],
  },
];

const TIME_SLOTS = [
  { id: "ts1", label: "09:00 - 10:00", remain: 4 },
  { id: "ts2", label: "10:00 - 11:00", remain: 2 },
  { id: "ts3", label: "14:00 - 15:00", remain: 7 },
  { id: "ts4", label: "15:00 - 16:00", remain: 5 },
];

interface BookingVoucher {
  id: string;
  code: string;
  service: string;
  branch: string;
  slot: string;
  status: "active" | "cancelled";
}

export function MiniServiceBookingView({ isThumb = false }: { isThumb?: boolean }) {
  const isDark = useIsDarkMode();
  const [tab, setTab] = useState("book");
  const [serviceName, setServiceName] = useState("不动产登记办理");
  const [branchLabel, setBranchLabel] = useState("上海市 / 浦东新区 / 浦东市民中心 · 合欢路大厅");
  const [slotId, setSlotId] = useState("ts1");
  const [voucherPopup, setVoucherPopup] = useState<BookingVoucher | null>(null);
  const [bookings, setBookings] = useState<BookingVoucher[]>([
    {
      id: "bk-1",
      code: "YY-20261230-081",
      service: "出入境证照换发",
      branch: "上海市 / 静安区 / 静安区政务服务中心",
      slot: "明日 10:00 - 11:00",
      status: "active",
    },
  ]);

  const handleConfirmBooking = () => {
    const slot = TIME_SLOTS.find((s) => s.id === slotId)?.label ?? "09:00 - 10:00";
    const created: BookingVoucher = {
      id: `bk-${Date.now()}`,
      code: `YY-20261230-0${82 + bookings.length}`,
      service: serviceName,
      branch: branchLabel,
      slot: `明日 ${slot}`,
      status: "active",
    };
    setBookings((prev) => [created, ...prev]);
    setVoucherPopup(created);
    toast.success(`预约成功：${created.code}`);
  };

  const activeBookingsCount = bookings.filter((b) => b.status === "active").length;

  return (
    <MobileDeviceStage
      platformLabel="Taro 4 / 微信小程序 · Route B"
      packageName="@washi/mini-app"
      title="城事通预约 · 本地生活与政务便民小程序"
      summary="覆盖医院挂号、政务窗口预约与售后上门的高频国内小程序范式，使用 8 宫格入口、省市网点三级级联选择与预约凭证管理。"
      capabilities={[
        "GridMenu 8 宫格切换业务主题（自动过滤 0 角标）",
        "CascaderPicker 真实三级省/市/网点级联选择",
        "分时段余号选择提交后弹出凭证并写入「我的预约」支持在线取消",
      ]}
      isThumb={isThumb}
    >
      <WashiMiniProvider theme={isDark ? "dark" : "light"} locale="zh-CN">
        <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
          <CapsuleNavbar title="城事通预约" subtitle="全市 42 个便民大厅在线排号" />

          <div style={{ flex: 1, overflowY: "auto", padding: 12, display: "flex", flexDirection: "column", gap: 12 }}>
            {tab === "book" ? (
              <>
                {/* Citizen Digital Pass Gov-Blue Banner */}
                <div className="w-gov-blue-card flex items-center justify-between rounded-[12px] px-3.5 py-3">
                  <div>
                    <div className="text-[11px] opacity-85">实名认证已核验 · 一网通办</div>
                    <div className="mt-0.5 text-[14.5px] font-bold">电子亮证与大厅预约</div>
                  </div>
                  <span className="w-num rounded-full bg-accent-fg/20 px-2.5 py-1 text-[11.5px] font-semibold">
                    {activeBookingsCount} 笔预约
                  </span>
                </div>

                <GridMenu
                  columns={4}
                  items={[
                    { id: "s1", label: "不动产", icon: <House className="size-4" />, onPress: () => setServiceName("不动产登记办理") },
                    { id: "s2", label: "出入境", icon: <Compass className="size-4" />, onPress: () => setServiceName("出入境证照换发") },
                    { id: "s3", label: "医保结算", icon: <ShieldCheck className="size-4" />, onPress: () => setServiceName("医保异地备案") },
                    { id: "s4", label: "社保卡", icon: <Ticket className="size-4" />, onPress: () => setServiceName("三代社保卡补换") },
                    { id: "s5", label: "税务发票", icon: <FileText className="size-4" />, onPress: () => setServiceName("税务专票核定") },
                    { id: "s6", label: "场馆预约", icon: <Calendar className="size-4" />, onPress: () => setServiceName("公共体育场馆预约") },
                    { id: "s7", label: "网点导航", icon: <MapPin className="size-4" />, onPress: () => toast.info("已按当前位置推荐最近大厅") },
                    { id: "s8", label: "收藏事项", icon: <Star className="size-4" />, onPress: () => setServiceName("高频个人高频事项") },
                  ]}
                />

                <CascaderPicker
                  title={`已选事项：${serviceName} · 切换网点`}
                  options={BRANCH_OPTIONS}
                  onComplete={(path) => {
                    const label = path.join(" / ");
                    setBranchLabel(label);
                    toast.info(`已切换网点：${path[path.length - 1]}`);
                  }}
                />

                <MiniCellGroup
                  title="选择明日可约时段"
                  items={TIME_SLOTS.map((s) => ({
                    id: s.id,
                    label: s.label,
                    description: `余号 ${s.remain} 个`,
                    value: slotId === s.id ? "已选中" : "选择",
                    onPress: () => setSlotId(s.id),
                  }))}
                />

                <MiniButton label="提交实名预约" variant="primary" block onClick={handleConfirmBooking} />
              </>
            ) : (
              <MiniCellGroup
                title={`我的预约记录（有效 ${activeBookingsCount} 笔）`}
                items={bookings.map((b) => ({
                  id: b.id,
                  label: `${b.service} · ${b.code}`,
                  description: `${b.branch} · ${b.slot}`,
                  value: b.status === "active" ? "取消" : "已取消",
                  onPress:
                    b.status === "active"
                      ? () => {
                          setBookings((prev) =>
                            prev.map((item) =>
                              item.id === b.id ? { ...item, status: "cancelled" } : item
                            )
                          );
                          toast.warning(`已取消预约 ${b.code}`);
                        }
                      : undefined,
                }))}
              />
            )}
          </div>

          <MiniTabBar
            activeId={tab}
            onChange={setTab}
            items={[
              { id: "book", label: "在线预约", icon: <Calendar className="size-4" /> },
              { id: "mine", label: "我的预约", icon: <Clock className="size-4" />, badge: activeBookingsCount || undefined },
            ]}
          />

          <MiniPopup
            open={Boolean(voucherPopup)}
            onClose={() => setVoucherPopup(null)}
            title="预约凭证已生成"
          >
            {voucherPopup && (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <MiniCellGroup
                  items={[
                    { id: "v1", label: "预约流水号", value: voucherPopup.code },
                    { id: "v2", label: "办理事项", value: voucherPopup.service },
                    { id: "v3", label: "预约时段", value: voucherPopup.slot },
                  ]}
                />
                <MiniButton
                  label="前往「我的预约」管理"
                  variant="primary"
                  block
                  onClick={() => {
                    setVoucherPopup(null);
                    setTab("mine");
                  }}
                />
              </div>
            )}
          </MiniPopup>
        </div>
      </WashiMiniProvider>
    </MobileDeviceStage>
  );
}

/* ==========================================================================
 * mini-commerce-shop · 简物严选 · 品牌电商与商城小程序 (@washi/mini-app)
 * ========================================================================== */

interface ShopProduct {
  id: string;
  cat: "keyboard" | "audio" | "desk" | "travel";
  name: string;
  brief: string;
  price: number;
  sales: string;
  specs: string[];
  monogram: string;
}

const SHOP_PRODUCTS: ShopProduct[] = [
  { id: "sp-1", cat: "keyboard", name: "铝坨坨 75% 机械键盘", brief: "CNC 阳极银 · 无线三模", price: 599, sales: "已售 2.4k", specs: ["阳极银 / 静音轴", "深空灰 / 段落轴"], monogram: "K75" },
  { id: "sp-2", cat: "audio", name: "主动降噪头戴耳机 Pro", brief: "48dB 降噪 · 60h 续航", price: 899, sales: "已售 1.9k", specs: ["雾白标准版", "曜石黑礼盒"], monogram: "ANC" },
  { id: "sp-3", cat: "desk", name: "双屏气动悬臂支架", brief: "承重 12kg · 隐藏理线", price: 329, sales: "已售 3.1k", specs: ["桌面夹持款", "穿孔安装款"], monogram: "ARM" },
  { id: "sp-4", cat: "travel", name: "氮化镓 140W 桌面充", brief: "3C1A · PD3.1 快充", price: 249, sales: "已售 5.6k", specs: ["瓷白单充", "含 240W 编织线"], monogram: "GaN" },
];

export function MiniCommerceShopView({ isThumb = false }: { isThumb?: boolean }) {
  const isDark = useIsDarkMode();
  const [tab, setTab] = useState("home");
  const [cat, setCat] = useState<"all" | ShopProduct["cat"]>("all");
  const [inspectProduct, setInspectProduct] = useState<ShopProduct | null>(null);
  const [chosenSpec, setChosenSpec] = useState("");
  const [cart, setCart] = useState<Array<{ id: string; name: string; spec: string; price: number }>>([
    { id: "sp-4", name: "氮化镓 140W 桌面充", spec: "瓷白单充", price: 249 },
  ]);
  const [orders, setOrders] = useState<Array<{ id: string; summary: string; amount: number; status: string }>>([
    { id: "ORD-8821", summary: "双屏气动悬臂支架 ×1", amount: 329, status: "已签收" },
  ]);

  const visibleProducts = cat === "all" ? SHOP_PRODUCTS : SHOP_PRODUCTS.filter((p) => p.cat === cat);
  const cartTotal = cart.reduce((acc, item) => acc + item.price, 0);

  const openSpec = (p: ShopProduct) => {
    setInspectProduct(p);
    setChosenSpec(p.specs[0]);
  };

  const addCart = () => {
    if (!inspectProduct) return;
    setCart((prev) => [
      ...prev,
      { id: `${inspectProduct.id}-${Date.now()}`, name: inspectProduct.name, spec: chosenSpec || inspectProduct.specs[0], price: inspectProduct.price },
    ]);
    setInspectProduct(null);
    toast.success(`已加入购物袋：${inspectProduct.name}`);
  };

  const checkout = () => {
    if (cart.length === 0) {
      toast.info("购物袋为空，请先选购商品");
      return;
    }
    const summary = `${cart[0].name}${cart.length > 1 ? ` 等 ${cart.length} 件` : ""}`;
    setOrders((prev) => [
      { id: `ORD-${8822 + prev.length}`, summary, amount: cartTotal, status: "待发货" },
      ...prev,
    ]);
    setCart([]);
    setTab("orders");
    toast.success(`下单成功，合计 ¥${cartTotal}`);
  };

  return (
    <MobileDeviceStage
      platformLabel="Taro 4 / 微信小程序 · Route B"
      packageName="@washi/mini-app"
      title="简物严选 · 品牌电商与商城小程序"
      summary="100% 基于 @washi/mini-app 零 DOM 原语，涵盖类目金刚区、双列商品瀑布流、SKU 规格弹窗选配与吸底购物车闭环结算。"
      capabilities={[
        "GridMenu 类目入口一键筛选双列商品网格",
        "MiniPopup 规格选择 + SkuActionBar 实时算价",
        "结算自动生成订单并写入「订单」子页跟踪履约状态",
      ]}
      isThumb={isThumb}
    >
      <WashiMiniProvider theme={isDark ? "dark" : "light"} locale="zh-CN">
        <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
          <CapsuleNavbar title="简物严选" subtitle="官方自营 · 顺丰包邮" />
          <NoticeBar text="满 ¥500 立减 ¥50 · 7 天无理由退换" tone="accent" />

          <div style={{ flex: 1, overflowY: "auto", padding: 12, display: "flex", flexDirection: "column", gap: 10 }}>
            {tab === "home" && (
              <>
                <GridMenu
                  columns={4}
                  items={[
                    { id: "c-all", label: "全部好物", icon: <House className="size-4" />, onPress: () => setCat("all") },
                    { id: "c-kb", label: "外设键盘", icon: <Star className="size-4" />, onPress: () => setCat("keyboard") },
                    { id: "c-au", label: "声学耳机", icon: <Compass className="size-4" />, onPress: () => setCat("audio") },
                    { id: "c-dk", label: "桌面效率", icon: <Ticket className="size-4" />, onPress: () => setCat("desk") },
                  ]}
                />

                <div className="grid grid-cols-2 gap-2.5">
                  {visibleProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-col justify-between gap-2 rounded-[10px] border border-border bg-surface p-2.5"
                    >
                      <div className="flex h-20 items-center justify-center rounded-[8px] border border-separator bg-surface-muted font-mono text-[15px] font-semibold text-fg-secondary">
                        {p.monogram}
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <div className="line-clamp-1 text-[12.5px] font-semibold text-fg">{p.name}</div>
                        <div className="line-clamp-1 text-[11px] text-fg-muted">{p.brief}</div>
                      </div>
                      <div className="flex items-center justify-between pt-0.5">
                        <div>
                          <div className="w-num text-[14px] font-bold text-fg">¥{p.price}</div>
                          <div className="text-[10px] text-fg-muted">{p.sales}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => openSpec(p)}
                          className="cursor-pointer rounded-[6px] bg-accent px-2 py-1 text-[11px] font-medium text-accent-fg"
                        >
                          选购
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {tab === "cart" && (
              <MiniCellGroup
                title={`购物袋（${cart.length} 件）`}
                items={
                  cart.length > 0
                    ? cart.map((item) => ({
                        id: item.id,
                        label: item.name,
                        description: item.spec,
                        value: `¥${item.price}`,
                      }))
                    : [{ id: "empty", label: "购物袋空空如也", description: "前往首页挑选商品", value: "去逛逛", onPress: () => setTab("home") }]
                }
              />
            )}

            {tab === "orders" && (
              <MiniCellGroup
                title={`我的订单（${orders.length} 笔）`}
                items={orders.map((o) => ({
                  id: o.id,
                  label: `${o.id} · ¥${o.amount}`,
                  description: o.summary,
                  value: o.status,
                }))}
              />
            )}
          </div>

          {(tab === "home" || tab === "cart") && (
            <SkuActionBar
              cartCount={cart.length}
              priceLabel={`¥${cartTotal}`}
              secondaryLabel="清空"
              primaryLabel="提交订单"
              onSecondaryPress={() => setCart([])}
              onPrimaryPress={checkout}
            />
          )}

          <MiniTabBar
            activeId={tab}
            onChange={setTab}
            items={[
              { id: "home", label: "商城", icon: <House className="size-4" /> },
              { id: "cart", label: "购物袋", icon: <ShoppingCart className="size-4" />, badge: cart.length || undefined },
              { id: "orders", label: "订单", icon: <FileText className="size-4" />, badge: orders.length || undefined },
            ]}
          />

          <MiniPopup
            open={Boolean(inspectProduct)}
            onClose={() => setInspectProduct(null)}
            title={inspectProduct ? `${inspectProduct.name} · ¥${inspectProduct.price}` : "选择规格"}
          >
            {inspectProduct && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ fontSize: 12, opacity: 0.7 }}>{inspectProduct.brief}</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {inspectProduct.specs.map((sp) => (
                    <MiniButton
                      key={sp}
                      label={sp}
                      size="sm"
                      variant={chosenSpec === sp ? "primary" : "secondary"}
                      onClick={() => setChosenSpec(sp)}
                    />
                  ))}
                </div>
                <MiniButton label="加入购物袋" variant="primary" block onClick={addCart} />
              </div>
            )}
          </MiniPopup>
        </div>
      </WashiMiniProvider>
    </MobileDeviceStage>
  );
}
