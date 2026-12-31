import { useMemo, useState } from "react";
import {
  Check,
  Clock,
  FileText,
  Plus,
  ShieldCheck,
  Xmark,
} from "@gravity-ui/icons";
import {
  Alert,
  AlertDialog,
  Button,
  Chip,
  CodeBlock,
  CopyButton,
  DataTable,
  Descriptions,
  Drawer,
  FacetedFilter,
  FormField,
  Input,
  ListFilterBar,
  MultiSelect,
  Pagination,
  PasswordInput,
  SearchField,
  Segment,
  Select,
  Stepper,
  Switch,
  Textarea,
  Timeline,
  TreeView,
  cn,
  toast,
  type DataTableColumn,
  type TreeNodeData,
} from "@washi/web/core";
import { ConsoleShell } from "./TemplateShell";

/* ==========================================================================
 * 3. rbac-iam-console · 鉴权中枢 IAM · 组织权限与安全审计后台
 * ========================================================================== */

interface IamMember {
  id: string;
  empNo: string;
  name: string;
  email: string;
  deptId: string;
  deptName: string;
  roles: string[];
  mfa: boolean;
  active: boolean;
  lastLogin: string;
}

interface AuditRecord {
  id: string;
  time: string;
  actor: string;
  module: string;
  action: string;
  ip: string;
  risk: "low" | "medium" | "high";
  payload: string;
}

const ORG_TREE: TreeNodeData[] = [
  {
    id: "org-root",
    label: "星澜数字科技集团",
    badge: 7,
    locked: true,
    children: [
      { id: "dept-platform", label: "基础架构与数据部", badge: 3 },
      { id: "dept-sec", label: "信息安全合规部", badge: 2 },
      { id: "dept-biz", label: "政企交付中心", badge: 2 },
    ],
  },
];

const PERM_TREE: TreeNodeData[] = [
  {
    id: "perm-data",
    label: "数据资产与研发",
    children: [
      { id: "perm-data-read", label: "元数据目录检索" },
      { id: "perm-data-write", label: "同步作业编辑与发布" },
      { id: "perm-data-export", label: "敏感明细导出审批" },
    ],
  },
  {
    id: "perm-iam",
    label: "组织与权限治理",
    children: [
      { id: "perm-iam-user", label: "成员启停与重置密码" },
      { id: "perm-iam-role", label: "角色权限矩阵变更" },
      { id: "perm-iam-audit", label: "等保审计日志只读" },
    ],
  },
];

const INITIAL_MEMBERS: IamMember[] = [
  { id: "m-1", empNo: "EMP-1008", name: "周予安", email: "zhouya@xinglan.cn", deptId: "dept-platform", deptName: "基础架构与数据部", roles: ["超级管理员"], mfa: true, active: true, lastLogin: "08:42" },
  { id: "m-2", empNo: "EMP-1019", name: "陈知远", email: "chenzy@xinglan.cn", deptId: "dept-platform", deptName: "基础架构与数据部", roles: ["数据开发"], mfa: true, active: true, lastLogin: "08:19" },
  { id: "m-3", empNo: "EMP-1042", name: "许明哲", email: "xumz@xinglan.cn", deptId: "dept-platform", deptName: "基础架构与数据部", roles: ["数据开发", "质量稽核"], mfa: true, active: true, lastLogin: "昨日 19:05" },
  { id: "m-4", empNo: "EMP-1088", name: "苏静怡", email: "sujy@xinglan.cn", deptId: "dept-sec", deptName: "信息安全合规部", roles: ["安全审计"], mfa: true, active: true, lastLogin: "08:05" },
  { id: "m-5", empNo: "EMP-1091", name: "陆景深", email: "lujs@xinglan.cn", deptId: "dept-sec", deptName: "信息安全合规部", roles: ["安全审计"], mfa: false, active: true, lastLogin: "2 天前" },
  { id: "m-6", empNo: "EMP-1103", name: "林书瑶", email: "linsy@xinglan.cn", deptId: "dept-biz", deptName: "政企交付中心", roles: ["业务只读"], mfa: true, active: true, lastLogin: "昨日 17:40" },
  { id: "m-7", empNo: "EMP-1114", name: "何清川", email: "heqc@xinglan.cn", deptId: "dept-biz", deptName: "政企交付中心", roles: ["业务只读"], mfa: false, active: false, lastLogin: "14 天前" },
];

const INITIAL_ROLE_PERMS: Record<string, string[]> = {
  "超级管理员": ["perm-data-read", "perm-data-write", "perm-data-export", "perm-iam-user", "perm-iam-role", "perm-iam-audit"],
  "数据开发": ["perm-data-read", "perm-data-write"],
  "安全审计": ["perm-data-read", "perm-iam-audit"],
  "业务只读": ["perm-data-read"],
};

const AUDIT_LOGS: AuditRecord[] = [
  {
    id: "au-1",
    time: "08:44:10",
    actor: "周予安",
    module: "角色权限",
    action: "授予「数据开发」作业发布权限",
    ip: "10.16.2.18",
    risk: "high",
    payload: `{\n  "role": "数据开发",\n  "added": ["perm-data-write"],\n  "ticket": "SEC-2026-0412"\n}`,
  },
  {
    id: "au-2",
    time: "08:21:05",
    actor: "苏静怡",
    module: "审计导出",
    action: "下载 Q4 等保三级合规审计报告",
    ip: "10.16.5.90",
    risk: "medium",
    payload: `{\n  "report": "MLPS-L3-2026Q4.pdf",\n  "watermark": "sujy@xinglan.cn"\n}`,
  },
  {
    id: "au-3",
    time: "07:55:31",
    actor: "陈知远",
    module: "SSO 认证",
    action: "通过硬件 FIDO2 密钥完成登录",
    ip: "10.16.2.44",
    risk: "low",
    payload: `{\n  "method": "WebAuthn",\n  "device": "YubiKey 5C"\n}`,
  },
];

export function RbacIamConsoleView({ isThumb: _isThumb = false }: { isThumb?: boolean }) {
  const [tab, setTab] = useState<"members" | "roles" | "audit">("members");
  const [deptId, setDeptId] = useState("org-root");
  const [members, setMembers] = useState<IamMember[]>(INITIAL_MEMBERS);
  const [search, setSearch] = useState("");
  const [roleFilters, setRoleFilters] = useState<string[]>([]);
  const [createOpen, setCreateOpen] = useState(false);

  // Role permission matrix state
  const [activeRole, setActiveRole] = useState("数据开发");
  const [savedRolePerms, setSavedRolePerms] = useState<Record<string, string[]>>(INITIAL_ROLE_PERMS);
  const [draftPerms, setDraftPerms] = useState<string[]>(INITIAL_ROLE_PERMS["数据开发"]);
  const [auditRisk, setAuditRisk] = useState("all");
  const [auditInspect, setAuditInspect] = useState<AuditRecord | null>(null);

  // Create member draft
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [newRoles, setNewRoles] = useState<string[]>(["业务只读"]);
  const [formErr, setFormErr] = useState("");

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (deptId !== "org-root" && m.deptId !== deptId) return false;
      if (roleFilters.length > 0 && !m.roles.some((r) => roleFilters.includes(r))) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.empNo.toLowerCase().includes(q)
      );
    });
  }, [members, deptId, roleFilters, search]);

  const roleDirty = useMemo(() => {
    const orig = [...(savedRolePerms[activeRole] ?? [])].sort().join(",");
    const curr = [...draftPerms].sort().join(",");
    return orig !== curr;
  }, [savedRolePerms, activeRole, draftPerms]);

  const switchRole = (role: string) => {
    setActiveRole(role);
    setDraftPerms(savedRolePerms[role] ?? []);
  };

  const handleSaveRolePerms = () => {
    setSavedRolePerms((prev) => ({ ...prev, [activeRole]: draftPerms }));
    toast.success(`已保存角色「${activeRole}」权限矩阵（${draftPerms.length} 项）`);
  };

  const handleAddMember = () => {
    if (!newName.trim() || !newEmail.includes("@") || newPwd.length < 8) {
      setFormErr("请填写姓名、有效企业邮箱，并设置不少于 8 位初始密码");
      return;
    }
    const created: IamMember = {
      id: `m-${Date.now()}`,
      empNo: `EMP-${1120 + members.length}`,
      name: newName.trim(),
      email: newEmail.trim(),
      deptId: deptId === "org-root" ? "dept-platform" : deptId,
      deptName:
        deptId === "dept-sec"
          ? "信息安全合规部"
          : deptId === "dept-biz"
            ? "政企交付中心"
            : "基础架构与数据部",
      roles: newRoles.length > 0 ? newRoles : ["业务只读"],
      mfa: true,
      active: true,
      lastLogin: "尚未登录",
    };
    setMembers((prev) => [created, ...prev]);
    setNewName("");
    setNewEmail("");
    setNewPwd("");
    setFormErr("");
    setCreateOpen(false);
    toast.success(`已添加成员 ${created.name}（${created.empNo}）`);
  };

  const memberCols: DataTableColumn<IamMember>[] = [
    {
      key: "name",
      header: "成员与工号",
      sortValue: (r) => r.name,
      render: (r) => (
        <div className="flex flex-col">
          <span className="font-medium text-fg">{r.name}</span>
          <span className="font-mono text-[11px] text-fg-muted">{r.empNo} · {r.email}</span>
        </div>
      ),
    },
    {
      key: "dept",
      header: "所属部门",
      render: (r) => <span className="text-[12.5px] text-fg-secondary">{r.deptName}</span>,
    },
    {
      key: "roles",
      header: "已授角色",
      render: (r) => (
        <div className="flex flex-wrap gap-1">
          {r.roles.map((role) => (
            <Chip key={role} tone={role === "超级管理员" ? "accent" : "neutral"} size="xs">
              {role}
            </Chip>
          ))}
        </div>
      ),
    },
    {
      key: "mfa",
      header: "MFA",
      render: (r) => (
        <Chip tone={r.mfa ? "success" : "warning"} size="xs">
          {r.mfa ? "已绑定" : "未开启"}
        </Chip>
      ),
    },
    {
      key: "active",
      header: "账号状态",
      render: (r) => (
        <Switch
          size="sm"
          checked={r.active}
          onChange={(v) => {
            setMembers((prev) => prev.map((m) => (m.id === r.id ? { ...m, active: v } : m)));
            toast.info(`${r.name} 账号已${v ? "启用" : "停用"}`);
          }}
        />
      ),
    },
    {
      key: "copy",
      header: "",
      align: "right",
      render: (r) => <CopyButton value={r.email} label="复制邮箱" />,
    },
  ];

  const auditCols: DataTableColumn<AuditRecord>[] = [
    { key: "time", header: "时间", render: (r) => <span className="w-num font-mono text-[12px] text-fg-muted">{r.time}</span> },
    { key: "actor", header: "操作人", render: (r) => <span className="font-medium text-fg">{r.actor}</span> },
    { key: "module", header: "模块", render: (r) => <Chip tone="neutral" size="xs">{r.module}</Chip> },
    {
      key: "action",
      header: "操作内容",
      render: (r) => (
        <button
          type="button"
          onClick={() => setAuditInspect(r)}
          className="cursor-pointer text-left text-fg-secondary hover:text-accent"
        >
          {r.action}
        </button>
      ),
    },
    { key: "ip", header: "来源 IP", render: (r) => <code className="font-mono text-[12px] text-fg-muted">{r.ip}</code> },
    {
      key: "risk",
      header: "敏感等级",
      render: (r) => (
        <Chip tone={r.risk === "high" ? "danger" : r.risk === "medium" ? "warning" : "success"} size="xs">
          {r.risk === "high" ? "高敏" : r.risk === "medium" ? "中敏" : "常规"}
        </Chip>
      ),
    },
  ];

  const visibleAudit = auditRisk === "all" ? AUDIT_LOGS : AUDIT_LOGS.filter((a) => a.risk === auditRisk);

  const mfaPct = Math.round((members.filter((m) => m.mfa).length / members.length) * 100);

  return (
    <ConsoleShell
      variant="board"
      brand={
        <span className="flex items-center gap-2">
          <span className="w-nav-pill-active inline-flex size-6.5 items-center justify-center rounded-[8px]">
            <ShieldCheck className="size-3.5" />
          </span>
          <span className="text-[14px]">鉴权中枢 IAM</span>
        </span>
      }
      brandBadge="等保三级"
      sidebarWidth="w-[208px]"
      sidebarItems={[
        { id: "members", label: "组织与成员", icon: <FileText />, badge: members.length, group: "身份治理" },
        { id: "roles", label: "RBAC 权限矩阵", icon: <ShieldCheck />, badge: Object.keys(savedRolePerms).length, group: "身份治理" },
        { id: "audit", label: "安全审计日志", icon: <Clock />, badge: AUDIT_LOGS.length, group: "合规审计" },
      ]}
      activeNav={tab}
      onNavChange={(id) => setTab(id as typeof tab)}
      sidebarFooter={
        <div className="flex items-center justify-between">
          <span className="font-medium text-fg">MFA 覆盖</span>
          <span className="w-num font-semibold text-success-fg">{mfaPct}%</span>
        </div>
      }
      headerLeft={
        <Segment
          size="sm"
          value={tab}
          onChange={(v) => setTab(v as typeof tab)}
          options={[
            { value: "members", label: "组织与成员", badge: members.length },
            { value: "roles", label: "RBAC 权限矩阵" },
            { value: "audit", label: "安全审计日志" },
          ]}
        />
      }
      headerRight={
        <Button variant="primary" size="xs" onPress={() => setCreateOpen(true)}>
          <Plus className="size-3.5" />
          <span>新建成员</span>
        </Button>
      }
      statusLeft={<span>零信任会话保护已开启 · MFA 覆盖率 {mfaPct}%</span>}
      statusRight={<span className="w-num">审计留存 180 天</span>}
    >
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {tab === "members" && (
          <>
            <aside className="hidden w-[214px] shrink-0 flex-col border-r border-border bg-surface p-3 xl:flex">
              <div className="mb-2 px-1 text-[12px] font-semibold text-fg">组织架构树</div>
              <TreeView
                nodes={ORG_TREE}
                selectedId={deptId}
                defaultExpandedIds={["org-root"]}
                onSelect={(id) => setDeptId(id)}
              />
            </aside>
            <div className="flex min-w-0 flex-1 flex-col gap-3.5 overflow-y-auto p-4">
              {/* BoardUI Soft-Gray Security Posture Cards */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="w-soft-panel flex items-center gap-3 p-3.5">
                  <span className="w-inner-tile flex size-8 shrink-0 items-center justify-center rounded-[10px] text-accent">
                    <FileText className="size-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-fg-secondary">在册成员</div>
                    <div className="w-num text-[20px] font-semibold text-fg">{members.length}</div>
                  </div>
                </div>
                <div className="w-soft-panel flex items-center gap-3 p-3.5">
                  <span className="w-inner-tile flex size-8 shrink-0 items-center justify-center rounded-[10px] text-success-fg">
                    <ShieldCheck className="size-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-fg-secondary">MFA 覆盖率</div>
                    <div className="w-num text-[20px] font-semibold text-fg">{mfaPct}%</div>
                  </div>
                </div>
                <div className="w-soft-panel flex items-center gap-3 p-3.5">
                  <span className="w-inner-tile flex size-8 shrink-0 items-center justify-center rounded-[10px] text-warning-fg">
                    <Clock className="size-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-fg-secondary">待绑定 MFA</div>
                    <div className="w-num text-[20px] font-semibold text-warning-fg">
                      {members.filter((m) => !m.mfa).length}
                    </div>
                  </div>
                </div>
                <div className="w-soft-panel flex items-center gap-3 p-3.5">
                  <span className="w-inner-tile flex size-8 shrink-0 items-center justify-center rounded-[10px] text-danger-fg">
                    <ShieldCheck className="size-4" />
                  </span>
                  <div>
                    <div className="text-[11.5px] text-fg-secondary">高敏审计事件</div>
                    <div className="w-num text-[20px] font-semibold text-danger-fg">
                      {AUDIT_LOGS.filter((a) => a.risk === "high").length}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="w-56">
                    <SearchField
                      size="sm"
                      value={search}
                      onChange={setSearch}
                      placeholder="按姓名、工号或邮箱检索…"
                    />
                  </div>
                  <FacetedFilter
                    title="角色筛选"
                    selected={roleFilters}
                    onChange={setRoleFilters}
                    options={[
                      { value: "超级管理员", label: "超级管理员", count: 1 },
                      { value: "数据开发", label: "数据开发", count: 2 },
                      { value: "安全审计", label: "安全审计", count: 2 },
                      { value: "业务只读", label: "业务只读", count: 2 },
                    ]}
                  />
                </div>
                <span className="w-num text-[12px] text-fg-muted">
                  显示 {filteredMembers.length} / {members.length} 位成员
                </span>
              </div>

              <DataTable rows={filteredMembers} columns={memberCols} getRowId={(r) => r.id} />
            </div>
          </>
        )}

        {tab === "roles" && (
          <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden md:grid-cols-[232px_minmax(0,1fr)]">
            <aside className="flex flex-col gap-1 border-r border-border bg-surface p-3">
              <div className="mb-1.5 px-2 text-[12px] font-medium text-fg">系统角色</div>
              {Object.keys(savedRolePerms).map((role) => {
                const selected = role === activeRole;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => switchRole(role)}
                    className={cn(
                      "flex cursor-pointer items-center justify-between rounded-[7px] px-2.5 py-2 text-left text-[13px] transition-colors",
                      selected
                        ? "bg-accent-soft font-medium text-accent-soft-fg"
                        : "text-fg-secondary hover:bg-fill hover:text-fg"
                    )}
                  >
                    <span>{role}</span>
                    <span className="w-num text-[11px] text-fg-muted">
                      {savedRolePerms[role].length} 项
                    </span>
                  </button>
                );
              })}
            </aside>

            <div className="flex min-w-0 flex-col gap-4 overflow-y-auto p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-semibold text-fg">{activeRole} · 功能与数据权限</h2>
                  <p className="text-[12.5px] text-fg-muted">
                    勾选父级节点将同步联动子权限，变更需显式保存并写入审计日志。
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    isDisabled={!roleDirty}
                    onPress={() => setDraftPerms(savedRolePerms[activeRole] ?? [])}
                  >
                    撤销修改
                  </Button>
                  <Button variant="primary" size="sm" isDisabled={!roleDirty} onPress={handleSaveRolePerms}>
                    保存权限配置
                  </Button>
                </div>
              </div>

              {roleDirty && (
                <Alert
                  tone="warning"
                  title="存在未保存的权限矩阵变更"
                  description={`当前已选 ${draftPerms.length} 项权限，点击右上角「保存权限配置」后立即生效。`}
                />
              )}

              <div className="w-paper rounded-[12px] p-4">
                <TreeView
                  checkable
                  nodes={PERM_TREE}
                  defaultExpandedIds={["perm-data", "perm-iam"]}
                  checkedIds={draftPerms}
                  onCheckedChange={(checked) => setDraftPerms(checked)}
                />
              </div>
            </div>
          </div>
        )}

        {tab === "audit" && (
          <div className="flex min-w-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
            <ListFilterBar
              onReset={() => setAuditRisk("all")}
              onSearch={() => toast.info(`检索到 ${visibleAudit.length} 条审计记录`)}
            >
              <div className="w-40">
                <Select
                  size="sm"
                  value={auditRisk}
                  onChange={setAuditRisk}
                  options={[
                    { value: "all", label: "全部敏感等级" },
                    { value: "high", label: "高敏变更" },
                    { value: "medium", label: "中敏导出" },
                    { value: "low", label: "常规认证" },
                  ]}
                />
              </div>
            </ListFilterBar>
            <DataTable
              rows={visibleAudit}
              columns={auditCols}
              getRowId={(r) => r.id}
            />
          </div>
        )}
      </div>

      {/* Create Member Drawer */}
      <Drawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="新建组织成员"
        description="初始密码须满足至少 8 位且包含大小写字母与数字"
        footer={
          <>
            <Button variant="secondary" size="sm" onPress={() => setCreateOpen(false)}>
              取消
            </Button>
            <Button variant="primary" size="sm" onPress={handleAddMember}>
              确认添加
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          {formErr && <Alert tone="danger" title="表单校验未通过" description={formErr} />}
          <FormField label="成员姓名" required>
            <Input value={newName} onValueChange={setNewName} placeholder="例如：顾闻溪" />
          </FormField>
          <FormField label="企业邮箱" required>
            <Input value={newEmail} onValueChange={setNewEmail} placeholder="guwx@xinglan.cn" />
          </FormField>
          <MultiSelect
            label="分配角色"
            value={newRoles}
            onChange={setNewRoles}
            options={[
              { value: "数据开发", label: "数据开发" },
              { value: "质量稽核", label: "质量稽核" },
              { value: "安全审计", label: "安全审计" },
              { value: "业务只读", label: "业务只读" },
            ]}
          />
          <PasswordInput
            label="初始登录密码"
            value={newPwd}
            onChange={setNewPwd}
            description="首次登录后将强制要求更换并绑定 MFA"
            showStrengthMeter
          />
        </div>
      </Drawer>

      {/* Audit Detail Drawer */}
      <Drawer
        open={Boolean(auditInspect)}
        onClose={() => setAuditInspect(null)}
        title="审计事件快照"
        description={auditInspect ? `${auditInspect.time} · ${auditInspect.actor}` : undefined}
      >
        {auditInspect && (
          <div className="flex flex-col gap-4">
            <Descriptions
              columns={2}
              items={[
                { label: "操作人", value: auditInspect.actor },
                { label: "所属模块", value: auditInspect.module },
                { label: "来源 IP", value: <code className="font-mono text-[12px]">{auditInspect.ip}</code> },
                { label: "动作描述", value: auditInspect.action },
              ]}
            />
            <CodeBlock filename="payload.json" language="json" code={auditInspect.payload} />
          </div>
        )}
      </Drawer>
    </ConsoleShell>
  );
}

/* ==========================================================================
 * 4. gov-affairs-workbench · 政通协同 · 政务办件与公文审批后台
 * ========================================================================== */

interface GovCase {
  id: string;
  docNo: string;
  title: string;
  agency: string;
  submitter: string;
  deadline: string;
  urgency: "urgent" | "normal";
  stepIndex: number;
  status: "pending" | "approved" | "returned";
  summary: string;
  history: Array<{ id: string; title: string; time: string; description: string; tone: "success" | "accent" | "danger" }>;
}

const GOV_STEPS = [
  { id: "s1", title: "受理登记", description: "窗口核验要件" },
  { id: "s2", title: "处室初审", description: "口径与法制复核" },
  { id: "s3", title: "分管签批", description: "领导签发意见" },
  { id: "s4", title: "归档印发", description: "电子印章生效" },
];

const INITIAL_GOV_CASES: GovCase[] = [
  {
    id: "gc-1",
    docNo: "政数批〔2026〕0418 号",
    title: "关于市级医疗影像共享目录接入政务云的请示",
    agency: "市卫生健康委",
    submitter: "王志明",
    deadline: "剩余 1 个工作日",
    urgency: "urgent",
    stepIndex: 2,
    status: "pending",
    summary: "申请将全市 18 家三级医院影像索引目录接入政务数据共享交换平台，已完成等保三级备案与国密通道联调。",
    history: [
      { id: "h1", title: "窗口受理完成", time: "12-27 09:20", description: "要件齐全，分配流水号 202612270418", tone: "success" },
      { id: "h2", title: "数据资源处初审通过", time: "12-28 14:15", description: "目录编目符合 DB32 地方标准", tone: "success" },
      { id: "h3", title: "法制与安全处核验通过", time: "12-29 11:08", description: "个人隐私字段已完成 SM4 脱敏方案确认", tone: "accent" },
    ],
  },
  {
    id: "gc-2",
    docNo: "政数批〔2026〕0421 号",
    title: "高新区智慧交通信号配时接口调用权限申请",
    agency: "市交通运输局",
    submitter: "李建国",
    deadline: "剩余 3 个工作日",
    urgency: "normal",
    stepIndex: 1,
    status: "pending",
    summary: "申请调用实时路况与公交优先信号接口，日均频次预计 12 万次，用于早晚高峰主干道绿波协同。",
    history: [
      { id: "h4", title: "窗口受理完成", time: "12-28 10:05", description: "材料完备，转交业务处室", tone: "success" },
      { id: "h5", title: "处室初审通过", time: "12-29 16:30", description: "配额 15 万次/日已预核", tone: "accent" },
    ],
  },
  {
    id: "gc-3",
    docNo: "政数批〔2026〕0399 号",
    title: "住房公积金异地转移接续电子证照核验备案",
    agency: "市公积金中心",
    submitter: "赵雪梅",
    deadline: "已办结",
    urgency: "normal",
    stepIndex: 3,
    status: "approved",
    summary: "跨省通办电子证照核验链路完成签批并加盖电子公章，已同步省政务中台生效。",
    history: [
      { id: "h6", title: "分管领导签批同意", time: "12-26 15:40", description: "准予接入并归档", tone: "success" },
    ],
  },
];

export function GovAffairsWorkbenchView({ isThumb = false }: { isThumb?: boolean }) {
  const [nav, setNav] = useState("todo");
  const [cases, setCases] = useState<GovCase[]>(INITIAL_GOV_CASES);
  const [selectedId, setSelectedId] = useState("gc-1");
  const [opinion, setOpinion] = useState("要件完备、安全合规，同意按程序签发。");
  const [returnOpen, setReturnOpen] = useState(false);
  const [ledgerQuery, setLedgerQuery] = useState("");
  const [agencyFilter, setAgencyFilter] = useState("all");
  const [page, setPage] = useState(1);

  const pendingCases = useMemo(() => cases.filter((c) => c.status === "pending"), [cases]);
  const activeCase = useMemo(
    () => cases.find((c) => c.id === selectedId) ?? cases[0],
    [cases, selectedId]
  );

  const handleApprove = () => {
    if (!activeCase || activeCase.status !== "pending") return;
    const nextStep = Math.min(GOV_STEPS.length - 1, activeCase.stepIndex + 1);
    const finished = nextStep >= GOV_STEPS.length - 1;
    setCases((prev) =>
      prev.map((c) =>
        c.id === activeCase.id
          ? {
              ...c,
              stepIndex: nextStep,
              status: finished ? "approved" : "pending",
              deadline: finished ? "已办结" : c.deadline,
              history: [
                ...c.history,
                {
                  id: `ap-${Date.now()}`,
                  title: finished ? "分管签批同意 · 归档印发" : `节点「${GOV_STEPS[activeCase.stepIndex].title}」审核通过`,
                  time: "刚刚",
                  description: opinion.trim() || "同意",
                  tone: "success",
                },
              ],
            }
          : c
      )
    );
    toast.success(`已签批 ${activeCase.docNo}`);
  };

  const handleReturn = async () => {
    if (!activeCase) return;
    setCases((prev) =>
      prev.map((c) =>
        c.id === activeCase.id
          ? {
              ...c,
              status: "returned",
              deadline: "待补正",
              history: [
                ...c.history,
                {
                  id: `ret-${Date.now()}`,
                  title: "退回申报单位补正材料",
                  time: "刚刚",
                  description: opinion.trim() || "请补充安全评估附件后重新报送",
                  tone: "danger",
                },
              ],
            }
          : c
      )
    );
    toast.warning(`已退回补正：${activeCase.docNo}`);
  };

  const ledgerRows = useMemo(() => {
    const q = ledgerQuery.trim().toLowerCase();
    return cases.filter((c) => {
      if (agencyFilter !== "all" && c.agency !== agencyFilter) return false;
      if (!q) return true;
      return c.title.toLowerCase().includes(q) || c.docNo.toLowerCase().includes(q);
    });
  }, [cases, agencyFilter, ledgerQuery]);

  const ledgerCols: DataTableColumn<GovCase>[] = [
    { key: "docNo", header: "办件文号", render: (r) => <span className="font-mono text-[12px] text-fg">{r.docNo}</span> },
    {
      key: "title",
      header: "事项标题",
      render: (r) => (
        <button
          type="button"
          onClick={() => {
            setSelectedId(r.id);
            setNav("todo");
          }}
          className="cursor-pointer text-left font-medium text-fg hover:text-accent"
        >
          {r.title}
        </button>
      ),
    },
    { key: "agency", header: "申报委办局", render: (r) => <span className="text-fg-secondary">{r.agency}</span> },
    { key: "step", header: "当前环节", render: (r) => <span className="text-fg-secondary">{GOV_STEPS[r.stepIndex]?.title}</span> },
    {
      key: "status",
      header: "办件状态",
      render: (r) => (
        <Chip
          tone={r.status === "approved" ? "success" : r.status === "returned" ? "danger" : "accent"}
          size="xs"
        >
          {r.status === "approved" ? "已办结" : r.status === "returned" ? "退回补正" : "办理中"}
        </Chip>
      ),
    },
    { key: "deadline", header: "时限督办", align: "right", render: (r) => <span className="w-num text-[12px] text-fg-muted">{r.deadline}</span> },
  ];

  return (
    <ConsoleShell
      variant="gov-blue"
      brand={
        <span className="flex items-center gap-2">
          <FileText className="size-4" />
          <span>政通协同审批平台</span>
        </span>
      }
      brandBadge="政务专网"
      sidebarItems={[
        { id: "todo", label: "待我签批", icon: <Clock />, badge: pendingCases.length, group: "审批办理" },
        { id: "ledger", label: "全量办件台账", icon: <FileText />, badge: cases.length, group: "审批办理" },
      ]}
      activeNav={nav}
      onNavChange={setNav}
      notificationCount={pendingCases.length}
      userName="张明远"
      statusLeft={<span>涉密不上网 · 电子政务外网安全域</span>}
      statusRight={<span className="w-num">待办 {pendingCases.length} 件 · 按时办结率 100%</span>}
    >
      {nav === "todo" ? (
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[300px_minmax(0,1fr)]">
          {/* Left Case Queue */}
          <aside className="flex flex-col border-r border-border bg-surface">
            <div className="flex items-center justify-between border-b border-separator px-3.5 py-2.5">
              <span className="text-[12.5px] font-semibold text-fg">审批队列</span>
              <span className="w-num text-[11.5px] text-fg-muted">共 {cases.length} 件</span>
            </div>
            <div className="flex flex-1 flex-col divide-y divide-separator overflow-y-auto">
              {cases.map((item) => {
                const active = item.id === activeCase?.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={cn(
                      "flex w-full cursor-pointer flex-col gap-1.5 px-3.5 py-3 text-left transition-colors",
                      active ? "bg-accent-soft" : "hover:bg-fill/60"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-fg-muted">{item.docNo}</span>
                      <Chip
                        tone={
                          item.status === "approved"
                            ? "success"
                            : item.status === "returned"
                              ? "danger"
                              : item.urgency === "urgent"
                                ? "warning"
                                : "accent"
                        }
                        size="xs"
                      >
                        {item.status === "approved"
                          ? "已办结"
                          : item.status === "returned"
                            ? "已退回"
                            : item.urgency === "urgent"
                              ? "加急"
                              : "在办"}
                      </Chip>
                    </div>
                    <div className="line-clamp-2 text-[13px] font-medium leading-[18px] text-fg">
                      {item.title}
                    </div>
                    <div className="flex items-center justify-between text-[11.5px] text-fg-muted">
                      <span>{item.agency}</span>
                      <span className="w-num">{item.deadline}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Approval Detail Workspace */}
          {activeCase && (
            <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
              <div className="flex-1 space-y-3.5 overflow-y-auto p-4">
                {/* Official Red-Accent Document Header */}
                <div className="w-gov-red-banner flex flex-wrap items-start justify-between gap-3 rounded-[10px] px-4 py-3.5">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="w-gov-red-badge rounded-[4px] px-1.5 py-0.5 text-[10.5px] font-semibold">
                        正式签呈
                      </span>
                      <span className="font-mono text-[12px] font-medium text-fg-secondary">{activeCase.docNo}</span>
                      <Chip tone={activeCase.status === "approved" ? "success" : activeCase.status === "returned" ? "danger" : "accent"} size="xs">
                        {activeCase.status === "approved" ? "已办结归档" : activeCase.status === "returned" ? "退回补正中" : GOV_STEPS[activeCase.stepIndex]?.title}
                      </Chip>
                    </div>
                    <h1 className="text-[17px] font-bold tracking-[-0.015em] text-fg">
                      {activeCase.title}
                    </h1>
                  </div>
                  <CopyButton value={activeCase.docNo} showLabel label="复制文号" />
                </div>

                <div className="w-paper rounded-[12px] p-4">
                  <Stepper activeIndex={activeCase.stepIndex} steps={GOV_STEPS} />
                </div>

                <Descriptions
                  columns={2}
                  items={[
                    { label: "申报单位", value: activeCase.agency },
                    { label: "经办联系人", value: activeCase.submitter },
                    { label: "法定时限", value: activeCase.deadline },
                    { label: "安全密级", value: "内部公开 · 电子政务外网" },
                    { label: "请示事项摘要", value: activeCase.summary, span: 2 },
                  ]}
                />

                <div className="w-paper rounded-[12px] p-4">
                  <div className="mb-3 text-[13px] font-semibold text-fg">流转审批留痕</div>
                  <Timeline items={activeCase.history} />
                </div>
              </div>

              {/* Sticky Statutory Sign-off Bar */}
              <div className="flex flex-col gap-2.5 border-t border-border bg-surface px-5 py-3">
                <Textarea
                  rows={isThumb ? 1 : 2}
                  value={opinion}
                  onChange={(e) => setOpinion(e.target.value)}
                  placeholder="请输入签批意见或补正要求…"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11.5px] text-fg-muted">
                    签批动作将同步记录国密时间戳并加盖个人电子签名
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      isDisabled={activeCase.status !== "pending"}
                      onPress={() => setReturnOpen(true)}
                    >
                      <Xmark className="size-3.5" />
                      <span>退回补正</span>
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      isDisabled={activeCase.status !== "pending"}
                      onPress={handleApprove}
                    >
                      <Check className="size-3.5" />
                      <span>签批通过</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
          <ListFilterBar
            onReset={() => {
              setLedgerQuery("");
              setAgencyFilter("all");
            }}
            onSearch={() => toast.info(`查询到 ${ledgerRows.length} 件政务办件`)}
          >
            <div className="min-w-[200px] flex-1">
              <SearchField
                size="sm"
                value={ledgerQuery}
                onChange={setLedgerQuery}
                placeholder="检索办件文号或标题关键词…"
              />
            </div>
            <div className="w-44">
              <Select
                size="sm"
                value={agencyFilter}
                onChange={setAgencyFilter}
                options={[
                  { value: "all", label: "全部委办局" },
                  { value: "市卫生健康委", label: "市卫生健康委" },
                  { value: "市交通运输局", label: "市交通运输局" },
                  { value: "市公积金中心", label: "市公积金中心" },
                ]}
              />
            </div>
          </ListFilterBar>

          <DataTable
            rows={ledgerRows}
            columns={ledgerCols}
            getRowId={(r) => r.id}
          />

          <Pagination
            page={page}
            totalPages={1}
            totalItems={ledgerRows.length}
            pageSize={10}
            showQuickJumper
            onChange={setPage}
          />
        </div>
      )}

      <AlertDialog
        open={returnOpen}
        onClose={() => setReturnOpen(false)}
        title="确认退回申报单位补正"
        description={`将退回「${activeCase?.docNo ?? ""}」并通知经办人按意见补充材料。`}
        confirmLabel="确认退回"
        tone="danger"
        onConfirm={handleReturn}
      />
    </ConsoleShell>
  );
}
