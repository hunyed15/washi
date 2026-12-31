import { useMemo, useState } from "react";
import {
  FileText,
  Magnifier,
  Plus,
  Sparkles,
  TrashBin,
} from "@gravity-ui/icons";
import {
  Button,
  Chip,
  DataTable,
  Descriptions,
  Drawer,
  FileDropzone,
  FormField,
  Input,
  MetricStrip,
  MultiSelect,
  ProgressBar,
  SearchField,
  Select,
  StatusDot,
  Textarea,
  toast,
  useWashiForm,
  type DataTableColumn,
  type UploadFileItem,
} from "@washi/web/core";
import { SourcesBar } from "@washi/web/ai";
import { ConsoleShell } from "./TemplateShell";

/* ==========================================================================
 * 7. enterprise-form-wizard · 复杂业务录入与动态明细表单 (useWashiForm)
 * ========================================================================== */

interface BudgetLine {
  id: string;
  item: string;
  qty: number;
  unitPrice: number;
}

export function EnterpriseFormWizardView({ isThumb: _isThumb = false }: { isThumb?: boolean } = {}) {
  const [section, setSection] = useState("basic");
  const [attachments, setAttachments] = useState<UploadFileItem[]>([
    { id: "f1", name: "2027-Q1-智算集群采购技术规格书.pdf", size: "1.8 MB", progress: 100, status: "done" },
  ]);
  const [lines, setLines] = useState<BudgetLine[]>([
    { id: "bl-1", item: "8×H100 推理节点年度算力包", qty: 2, unitPrice: 168000 },
    { id: "bl-2", item: "万兆专网加密隧道服务", qty: 1, unitPrice: 42000 },
  ]);
  const [reviewOpen, setReviewOpen] = useState(false);

  const form = useWashiForm({
    initialValues: {
      title: "2027 Q1 华东智算扩容专项采购",
      costCenter: "CC-INFRA-01",
      departments: ["基础架构部", "信息安全部"],
      vendor: "星澜云算力服务有限公司",
      notes: "需同步完成等保三级国密链路验收。",
    },
    rules: {
      title: { required: "请填写申请单标题", minLength: { value: 4, message: "标题至少 4 个字" } },
      costCenter: { required: "请选择成本中心" },
      vendor: { required: "请填写供应商全称" },
    },
  });

  const totalBudget = useMemo(
    () => lines.reduce((sum, l) => sum + l.qty * l.unitPrice, 0),
    [lines]
  );

  const handleReviewSubmit = async () => {
    const ok = await form.handleSubmit(async () => {
      setReviewOpen(true);
    });
    if (!ok) toast.warning("请先修正标红必填项");
  };

  return (
    <ConsoleShell
      variant="hero"
      brand={
        <span className="flex items-center gap-2">
          <FileText className="size-4 text-accent" />
          <span>采购立项录入</span>
        </span>
      }
      sidebarWidth="w-[196px]"
      sidebarItems={[
        { id: "basic", label: "基础与成本中心", icon: <FileText />, group: "表单目录" },
        { id: "items", label: "动态预算明细", icon: <Plus />, badge: lines.length, group: "表单目录" },
        { id: "files", label: "附件与合规说明", icon: <FileText />, badge: attachments.length, group: "表单目录" },
      ]}
      activeNav={section}
      onNavChange={setSection}
      headerLeft={
        <span className="w-num text-[13px] text-fg-secondary">
          预算总额：<strong className="text-fg">¥{totalBudget.toLocaleString()}</strong>
        </span>
      }
      headerRight={
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="xs" onPress={() => toast.info("草稿已保存至本地")}>
            保存草稿
          </Button>
          <Button
            variant="primary"
            size="xs"
            loading={form.isSubmitting}
            onPress={() => {
              void handleReviewSubmit();
            }}
          >
            核对并提交
          </Button>
        </div>
      }
    >
      <div className="flex min-h-0 flex-1 justify-center overflow-y-auto p-6">
        <div className="flex w-full max-w-[820px] flex-col gap-6">
          {/* Group 1: Core Info */}
          <section className="flex flex-col gap-5 rounded-[var(--w-radius-lg)] border border-border bg-surface p-6">
            <h2 className="text-[15px] font-semibold text-fg">1. 基础与成本归属</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <FormField label="立项申请标题" {...form.getFieldProps("title")}>
                  <Input
                    id="wf-title"
                    value={form.values.title}
                    onValueChange={(v) => form.setValue("title", v)}
                    onBlur={() => form.touch("title")}
                  />
                </FormField>
              </div>
              <FormField label="成本中心" {...form.getFieldProps("costCenter")}>
                <Select
                  value={form.values.costCenter}
                  onChange={(v) => form.setValue("costCenter", v)}
                  options={[
                    { value: "CC-INFRA-01", label: "CC-INFRA-01 · 基础架构部" },
                    { value: "CC-AI-04", label: "CC-AI-04 · 智能体研发中心" },
                    { value: "CC-GOV-08", label: "CC-GOV-08 · 政企交付中心" },
                  ]}
                />
              </FormField>
              <FormField label="主供应商名称" {...form.getFieldProps("vendor")}>
                <Input
                  id="wf-vendor"
                  value={form.values.vendor}
                  onValueChange={(v) => form.setValue("vendor", v)}
                  onBlur={() => form.touch("vendor")}
                />
              </FormField>
              <div className="sm:col-span-2">
                <FormField label="会签部门">
                  <MultiSelect
                    value={form.values.departments}
                    onChange={(v) => form.setValue("departments", v)}
                    options={[
                      { value: "基础架构部", label: "基础架构部" },
                      { value: "信息安全部", label: "信息安全部" },
                      { value: "法务合规部", label: "法务合规部" },
                      { value: "财务部", label: "财务部" },
                    ]}
                  />
                </FormField>
              </div>
            </div>
          </section>

          {/* Group 2: Dynamic Line Items */}
          <section className="flex flex-col gap-4 rounded-[var(--w-radius-lg)] border border-border bg-surface p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-semibold text-fg">2. 预算明细行</h2>
              <Button
                variant="secondary"
                size="xs"
                onPress={() =>
                  setLines((prev) => [
                    ...prev,
                    { id: `bl-${Date.now()}`, item: "新增采购明细项", qty: 1, unitPrice: 12000 },
                  ])
                }
              >
                <Plus className="size-3.5" />
                <span>添加明细行</span>
              </Button>
            </div>

            <div className="overflow-x-auto rounded-[var(--w-radius-md)] border border-border">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-b border-border bg-surface-muted text-[12px] font-semibold text-fg-secondary">
                    <th className="px-3 py-2">项目名称</th>
                    <th className="w-24 px-3 py-2 text-right">数量</th>
                    <th className="w-32 px-3 py-2 text-right">单价（元）</th>
                    <th className="w-32 px-3 py-2 text-right">小计</th>
                    <th className="w-12 px-2 py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-separator">
                  {lines.map((line) => (
                    <tr key={line.id}>
                      <td className="px-3 py-2">
                        <input
                          value={line.item}
                          onChange={(e) =>
                            setLines((prev) =>
                              prev.map((l) => (l.id === line.id ? { ...l, item: e.target.value } : l))
                            )
                          }
                          className="h-8 w-full rounded-[var(--w-radius-sm)] border border-border-strong bg-surface px-2.5 text-[13px] text-fg focus:border-accent focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min={1}
                          value={line.qty}
                          onChange={(e) =>
                            setLines((prev) =>
                              prev.map((l) => (l.id === line.id ? { ...l, qty: Math.max(1, Number(e.target.value) || 1) } : l))
                            )
                          }
                          className="w-num h-8 w-full rounded-[var(--w-radius-sm)] border border-border-strong bg-surface px-2 text-right text-[13px] text-fg focus:border-accent focus:outline-none"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min={0}
                          value={line.unitPrice}
                          onChange={(e) =>
                            setLines((prev) =>
                              prev.map((l) => (l.id === line.id ? { ...l, unitPrice: Math.max(0, Number(e.target.value) || 0) } : l))
                            )
                          }
                          className="w-num h-8 w-full rounded-[var(--w-radius-sm)] border border-border-strong bg-surface px-2 text-right text-[13px] text-fg focus:border-accent focus:outline-none"
                        />
                      </td>
                      <td className="w-num px-3 py-2 text-right font-medium text-fg">
                        ¥{(line.qty * line.unitPrice).toLocaleString()}
                      </td>
                      <td className="px-2 py-2 text-right">
                        <button
                          type="button"
                          aria-label="删除明细行"
                          disabled={lines.length <= 1}
                          onClick={() => setLines((prev) => prev.filter((l) => l.id !== line.id))}
                          className="cursor-pointer rounded-[var(--w-radius-sm)] p-1 text-fg-muted hover:text-danger-fg disabled:opacity-35"
                        >
                          <TrashBin className="size-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Group 3: Attachments & Notes */}
          <section className="flex flex-col gap-4 rounded-[var(--w-radius-lg)] border border-border bg-surface p-6">
            <h2 className="text-[15px] font-semibold text-fg">3. 规格附件与说明</h2>
            <FileDropzone
              files={attachments}
              onFilesAdd={(files) =>
                setAttachments((prev) => [
                  ...prev,
                  ...Array.from(files).map((f, idx) => ({
                    id: `up-${Date.now()}-${idx}`,
                    name: f.name,
                    size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
                    progress: 100,
                    status: "done" as const,
                  })),
                ])
              }
              onRemove={(id) => setAttachments((prev) => prev.filter((f) => f.id !== id))}
            />
            <FormField label="补充合规说明">
              <Textarea
                rows={2}
                value={form.values.notes}
                onChange={(e) => form.setValue("notes", e.target.value)}
              />
            </FormField>
          </section>
        </div>
      </div>

      <Drawer
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title="提交前核对立项单"
        footer={
          <>
            <Button variant="secondary" size="sm" onPress={() => setReviewOpen(false)}>
              返回修改
            </Button>
            <Button
              variant="primary"
              size="sm"
              onPress={() => {
                setReviewOpen(false);
                toast.success(`立项单「${form.values.title}」已提交审批`);
              }}
            >
              确认正式提交
            </Button>
          </>
        }
      >
        <Descriptions
          columns={1}
          items={[
            { label: "立项标题", value: form.values.title },
            { label: "成本中心", value: form.values.costCenter },
            { label: "主供应商", value: form.values.vendor },
            { label: "会签部门", value: form.values.departments.join(" / ") },
            { label: "预算合计", value: <span className="w-num font-semibold text-fg">¥{totalBudget.toLocaleString()}</span> },
            { label: "附件数量", value: `${attachments.length} 份` },
          ]}
        />
      </Drawer>
    </ConsoleShell>
  );
}

/* ==========================================================================
 * 8. ai-knowledge-studio · 智库 RAG · 企业知识库与召回评测台
 * ========================================================================== */

interface KnowledgeDoc {
  id: string;
  name: string;
  chunks: number;
  tokens: string;
  status: "indexed" | "indexing";
  updatedAt: string;
}

const INITIAL_DOCS: KnowledgeDoc[] = [
  { id: "kd-1", name: "电子政务数据共享交换规范-2026.pdf", chunks: 184, tokens: "92.4k", status: "indexed", updatedAt: "今日 08:30" },
  { id: "kd-2", name: "国密 SM4 接口加解密接入指南.md", chunks: 62, tokens: "31.2k", status: "indexed", updatedAt: "昨日 17:15" },
  { id: "kd-3", name: "多云 GPU 集群容灾切换 SOP.docx", chunks: 118, tokens: "58.9k", status: "indexed", updatedAt: "12-28" },
  { id: "kd-4", name: "Q4 客户 SLA 赔付条款与审计基线.pdf", chunks: 45, tokens: "21.8k", status: "indexing", updatedAt: "刚刚" },
];

export function AiKnowledgeStudioView({ isThumb: _isThumb = false }: { isThumb?: boolean } = {}) {
  const [docs, setDocs] = useState<KnowledgeDoc[]>(INITIAL_DOCS);
  const [evalQuery, setEvalQuery] = useState("国密 SM4 隧道在政务外网的密钥轮换周期是多少？");
  const [topK, setTopK] = useState("3");
  const [hits, setHits] = useState([
    {
      id: "h1",
      source: "国密 SM4 接口加解密接入指南.md",
      section: "§3.2 密钥生命周期",
      score: 94,
      excerpt: "政务专网网关默认启用 SM4-GCM 双向加密隧道，会话主密钥每 24 小时自动无感轮换，根密钥每 90 天经 KMS 托管审计更新。",
    },
    {
      id: "h2",
      source: "电子政务数据共享交换规范-2026.pdf",
      section: "第 5 章 安全传输",
      score: 86,
      excerpt: "跨委办局交换含敏感实名字段明细时，须同时满足传输层 SM4 加密与落盘字段级脱敏，所有操作留存 180 天审计日志。",
    },
  ]);

  const docCols: DataTableColumn<KnowledgeDoc>[] = [
    { key: "name", header: "文档名称", render: (r) => <span className="font-medium text-fg">{r.name}</span> },
    { key: "chunks", header: "切片数", align: "right", render: (r) => <span className="w-num text-fg-secondary">{r.chunks}</span> },
    { key: "tokens", header: "Token", align: "right", render: (r) => <span className="w-num font-mono text-[12px] text-fg-secondary">{r.tokens}</span> },
    {
      key: "status",
      header: "索引态",
      render: (r) => (
        <StatusDot
          tone={r.status === "indexed" ? "success" : "accent"}
          label={r.status === "indexed" ? "已向量化" : "解析中"}
          live={r.status === "indexing"}
        />
      ),
    },
    { key: "updatedAt", header: "更新", align: "right", render: (r) => <span className="w-num text-[12px] text-fg-muted">{r.updatedAt}</span> },
  ];

  const handleRunRecall = () => {
    if (!evalQuery.trim()) return;
    setHits((prev) =>
      prev.map((h, i) => ({ ...h, score: Math.min(99, Math.max(78, 95 - i * 7)) }))
    );
    toast.success(`已完成 Top-${topK} 混合检索（向量 + BM25，耗时 34 ms）`);
  };

  return (
    <ConsoleShell
      variant="board"
      brand={
        <span className="flex items-center gap-2">
          <Sparkles className="size-4 text-accent" />
          <span>智库 RAG</span>
        </span>
      }
      headerLeft={<span className="text-[13.5px] font-semibold text-fg">企业知识库与召回评测</span>}
      headerRight={
        <Button
          variant="primary"
          size="xs"
          onPress={() => {
            setDocs((prev) => prev.map((d) => ({ ...d, status: "indexed" })));
            toast.success("全量切片索引同步完成");
          }}
        >
          同步增量索引
        </Button>
      }
    >
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-6 overflow-y-auto p-6 xl:grid-cols-12">
        {/* Left Document Corpus & Ingestion */}
        <div className="flex flex-col gap-5 xl:col-span-7">
          <MetricStrip
            compact
            items={[
              { label: "已入库文档", value: String(docs.length) },
              { label: "有效切片", value: String(docs.reduce((s, d) => s + d.chunks, 0)) },
              { label: "Recall@3 命中", value: "94.2%", delta: { value: "+3.1%", direction: "up" } },
            ]}
          />

          <FileDropzone
            files={[]}
            onFilesAdd={(files) => {
              const added: KnowledgeDoc[] = Array.from(files).map((f, i) => ({
                id: `kd-${Date.now()}-${i}`,
                name: f.name,
                chunks: 36,
                tokens: "18.4k",
                status: "indexing",
                updatedAt: "刚刚",
              }));
              setDocs((prev) => [...added, ...prev]);
              toast.success(`已接收 ${files.length} 份文档，进入切片向量化队列`);
            }}
          />

          <DataTable rows={docs} columns={docCols} getRowId={(r) => r.id} flat />
        </div>

        {/* Right Live Retrieval & Citation Playground */}
        <aside className="flex flex-col gap-4 rounded-[var(--w-radius-lg)] border border-border bg-surface p-5 xl:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-fg">召回命中调试</h2>
            <div className="w-24">
              <Select
                size="sm"
                value={topK}
                onChange={setTopK}
                options={[
                  { value: "3", label: "Top 3" },
                  { value: "5", label: "Top 5" },
                  { value: "8", label: "Top 8" },
                ]}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1">
              <SearchField size="sm" value={evalQuery} onChange={setEvalQuery} placeholder="输入测试问题…" />
            </div>
            <Button variant="secondary" size="sm" onPress={handleRunRecall}>
              <Magnifier className="size-3.5" />
              <span>检索</span>
            </Button>
          </div>

          <div className="flex flex-col gap-3">
            {hits.map((h) => (
              <div
                key={h.id}
                className="flex flex-col gap-2 rounded-[var(--w-radius-md)] border border-border bg-canvas p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[12.5px] font-medium text-fg">
                    {h.source} · {h.section}
                  </span>
                  <Chip tone="neutral" size="xs">
                    <span className="w-num">相似度 {h.score}%</span>
                  </Chip>
                </div>
                <ProgressBar value={h.score} size="sm" showValue={false} tone={h.score >= 90 ? "success" : "accent"} />
                <p className="text-[12.5px] leading-[19px] text-fg-secondary">{h.excerpt}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-separator pt-3">
            <SourcesBar
              sources={hits.map((h, i) => ({
                id: h.id,
                title: h.source,
                domain: h.section,
                badge: String(i + 1),
                url: `#doc-${i + 1}`,
              }))}
            />
          </div>
        </aside>
      </div>
    </ConsoleShell>
  );
}
