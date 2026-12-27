import { useState } from "react";
import { Key, Plus, ShieldCheck } from "@gravity-ui/icons";
import {
  Alert,
  Avatar,
  Button,
  Card,
  Chip,
  DataTable,
  Dialog,
  Input,
  Segment,
  Select,
  Switch,
  toast,
} from "@washi/web";

interface MemberRow {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "active" | "invited";
  twoFa: boolean;
}

const MEMBERS: MemberRow[] = [
  { id: "m1", name: "陈思远", email: "siyuan@beiyu.shop", role: "所有者", status: "active", twoFa: true },
  { id: "m2", name: "林可欣", email: "kexin@beiyu.shop", role: "商品运营", status: "active", twoFa: true },
  { id: "m3", name: "王浩然", email: "haoran@beiyu.shop", role: "工程师", status: "active", twoFa: false },
  { id: "m4", name: "周雨桐", email: "yutong@beiyu.shop", role: "财务", status: "invited", twoFa: false },
];

export function SettingsTemplateView() {
  const [section, setSection] = useState<"general" | "members" | "keys">("general");
  const [storeName, setStoreName] = useState("北屿家居");
  const [domain, setDomain] = useState("shop.beiyu.cn");
  const [timezone, setTimezone] = useState("Asia/Shanghai");
  const [orderAlert, setOrderAlert] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [refundSms, setRefundSms] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("editor");

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-5 pb-8 md:px-6">
      <div className="mx-auto flex w-full max-w-[900px] flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-medium tracking-[-0.015em] text-fg">团队设置</h2>
            <p className="mt-0.5 text-[13px] text-fg-secondary">
              管理店铺基本信息、通知偏好、成员和接口密钥。
            </p>
          </div>
          <Segment
            ariaLabel="设置分区"
            value={section}
            onChange={setSection}
            options={[
              { value: "general", label: "常规" },
              { value: "members", label: "成员", badge: MEMBERS.length },
              { value: "keys", label: "API 密钥" },
            ]}
          />
        </div>

        {savedNotice && (
          <Alert
            tone="success"
            title="已保存"
            description="新的设置已经生效。"
            action={
              <Button variant="ghost" size="xs" onPress={() => setSavedNotice(false)}>
                关闭
              </Button>
            }
          />
        )}

        {section === "general" && (
          <div className="flex flex-col gap-4">
            <Card>
              <Card.Header>
                <div>
                  <Card.Title>基本资料</Card.Title>
                  <Card.Description>会显示在订单邮件、发货单和后台左上角。</Card.Description>
                </div>
              </Card.Header>
              <Card.Body className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  variant="secondary"
                  label="团队名称"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                />
                <Input
                  variant="secondary"
                  label="绑定域名"
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                />
                <Select
                  variant="secondary"
                  label="默认时区"
                  value={timezone}
                  onChange={setTimezone}
                  options={[
                    { value: "Asia/Shanghai", label: "北京时间 (UTC+8)", description: "按自然日统计订单报表" },
                    { value: "Asia/Tokyo", label: "东京时间 (UTC+9)", description: "日本站同步时间" },
                    { value: "UTC", label: "协调世界时 (UTC)", description: "用于对账与接口日志" },
                  ]}
                />
              </Card.Body>
              <Card.Footer>
                <span className="text-[12px] text-fg-muted">上次保存：今天 18:40</span>
                <Button
                  variant="primary"
                  size="sm"
                  onPress={() => {
                    setSavedNotice(true);
                    toast.success("团队设置已保存");
                  }}
                >
                  保存
                </Button>
              </Card.Footer>
            </Card>

            <Card>
              <Card.Header>
                <div>
                  <Card.Title>通知</Card.Title>
                  <Card.Description>决定哪些业务变动会发邮件或短信提醒。</Card.Description>
                </div>
              </Card.Header>
              <Card.Body className="flex flex-col gap-4">
                <Switch
                  checked={orderAlert}
                  onChange={setOrderAlert}
                  label="大额订单提醒"
                  description="单笔订单超过 ¥5,000 时发邮件给运营负责人"
                />
                <Switch
                  checked={weeklyDigest}
                  onChange={setWeeklyDigest}
                  label="每周一发送经营周报"
                  description="汇总上周收入、客单价、退款率和热销商品"
                />
                <Switch
                  checked={refundSms}
                  onChange={setRefundSms}
                  label="异常退款短信通知"
                  description="1 小时内退款超过 10 笔时短信通知值班人"
                />
              </Card.Body>
            </Card>
          </div>
        )}

        {section === "members" && (
          <DataTable
            rows={MEMBERS}
            getRowId={(r) => r.id}
            searchable
            searchPlaceholder="搜索姓名或邮箱"
            searchFilter={(r, q) =>
              r.name.includes(q) || r.email.toLowerCase().includes(q)
            }
            toolbar={
              <Button variant="primary" size="sm" onPress={() => setInviteOpen(true)}>
                <Plus className="size-3.5" />
                <span>邀请成员</span>
              </Button>
            }
            columns={[
              {
                key: "member",
                header: "成员",
                sortValue: (r) => r.name,
                render: (r) => (
                  <div className="flex items-center gap-2.5">
                    <Avatar name={r.name.slice(1)} size="sm" tone="neutral" status={r.status === "active" ? "online" : "offline"} />
                    <div className="leading-tight">
                      <div className="font-medium text-fg">{r.name}</div>
                      <div className="text-[12px] text-fg-muted">{r.email}</div>
                    </div>
                  </div>
                ),
              },
              {
                key: "role",
                header: "角色",
                render: (r) => <span className="text-fg-secondary">{r.role}</span>,
              },
              {
                key: "twoFa",
                header: "两步验证",
                render: (r) =>
                  r.twoFa ? (
                    <Chip tone="success" size="xs" icon={<ShieldCheck className="size-3" />}>
                      已开启
                    </Chip>
                  ) : (
                    <Chip tone="neutral" size="xs">
                      未开启
                    </Chip>
                  ),
              },
              {
                key: "status",
                header: "状态",
                align: "right",
                render: (r) => (
                  <Chip tone={r.status === "active" ? "accent" : "warning"} size="xs">
                    {r.status === "active" ? "正常" : "待接受"}
                  </Chip>
                ),
              },
            ]}
          />
        )}

        {section === "keys" && (
          <Card>
            <Card.Header>
              <div>
                <Card.Title>API 密钥</Card.Title>
                <Card.Description>给 ERP 同步、仓储发货和外部 Webhook 使用。</Card.Description>
              </div>
              <Button variant="primary" size="sm" onPress={() => setSavedNotice(true)}>
                <Key className="size-3.5" />
                <span>新建密钥</span>
              </Button>
            </Card.Header>
            <Card.Body className="flex flex-col gap-2">
              {[
                { name: "仓储 ERP 同步", prefix: "sk_live_94a2••••••7f", scope: "订单读写", used: "12 分钟前" },
                { name: "财务对账导出", prefix: "sk_live_31c8••••••e0", scope: "只读", used: "昨天" },
              ].map((k) => (
                <div
                  key={k.name}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-fill px-4 py-3"
                >
                  <div>
                    <div className="text-[13px] font-medium text-fg">{k.name}</div>
                    <div className="mt-0.5 font-mono text-[12px] text-fg-muted">{k.prefix}</div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Chip tone="neutral" size="xs">
                      {k.scope}
                    </Chip>
                    <span className="w-num text-[12px] text-fg-muted">{k.used}</span>
                  </div>
                </div>
              ))}
            </Card.Body>
          </Card>
        )}

        <Dialog
          open={inviteOpen}
          onClose={() => setInviteOpen(false)}
          title="邀请新成员"
          description="对方会收到一封包含加入链接的邮件，链接 7 天内有效。"
          footer={
            <>
              <Button variant="ghost" size="sm" onPress={() => setInviteOpen(false)}>
                取消
              </Button>
              <Button
                variant="primary"
                size="sm"
                onPress={() => {
                  setInviteOpen(false);
                  setInviteEmail("");
                  setSavedNotice(true);
                  toast.success("已发送成员邀请");
                }}
              >
                发送邀请
              </Button>
            </>
          }
        >
          <div className="flex flex-col gap-3.5">
            <Input
              variant="secondary"
              label="工作邮箱"
              placeholder="name@beiyu.shop"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
            />
            <Select
              variant="secondary"
              label="角色"
              value={inviteRole}
              onChange={setInviteRole}
              options={[
                { value: "admin", label: "管理员", description: "可管理成员、结算和接口密钥" },
                { value: "editor", label: "运营", description: "可处理订单、商品和退款" },
                { value: "viewer", label: "只读", description: "只能查看报表和订单记录" },
              ]}
            />
          </div>
        </Dialog>
      </div>
    </div>
  );
}
