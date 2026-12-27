import { useState } from "react";
import {
  ArrowDownToLine,
  Ellipsis,
  FilePlus,
  Gear,
  Plus,
  TrashBin,
} from "@gravity-ui/icons";
import {
  ActionMenu,
  ActivityRings,
  Breadcrumbs,
  Button,
  Card,
  Dialog,
  Input,
  KanbanBoard,
  ProgressBar,
  RadioGroup,
  ScheduleCard,
  SearchField,
  TagList,
  toast,
  type KanbanColumn,
} from "@washi/web";

const INITIAL_COLUMNS: KanbanColumn[] = [
  {
    id: "todo",
    title: "待处理",
    tasks: [
      {
        id: "t1",
        title: "重构移动端结账流程",
        description: "将三步结算合并为单页，降低 Safari 跳出率",
        comments: 5,
        attachments: 2,
        assignee: "陈思远",
        assigneeTone: "accent",
      },
      {
        id: "t2",
        title: "接入支付异常告警",
        description: "对接企业微信群机器人与值班轮换",
        comments: 2,
        assignee: "林可欣",
        assigneeTone: "success",
      },
    ],
  },
  {
    id: "doing",
    title: "进行中",
    tasks: [
      {
        id: "t3",
        title: "升级 OAuth 登录回调",
        description: "替换旧版回调中间件并补充单测",
        comments: 4,
        attachments: 1,
        assignee: "王浩然",
        assigneeTone: "warning",
      },
      {
        id: "t4",
        title: "优化图片懒加载占位",
        description: "首屏 LCP 控制在 1.2s 内",
        comments: 1,
        assignee: "陈思远",
        assigneeTone: "accent",
      },
    ],
  },
  {
    id: "done",
    title: "已完成",
    tasks: [
      {
        id: "t5",
        title: "导出 12 月对账报表",
        tag: "财务",
        assignee: "周雨桐",
        assigneeTone: "neutral",
      },
      {
        id: "t6",
        title: "更新隐私条款页面",
        tag: "合规",
        assignee: "林可欣",
        assigneeTone: "success",
      },
    ],
  },
];

export function WorkspaceBoardView() {
  const [columns, setColumns] = useState<KanbanColumn[]>(INITIAL_COLUMNS);
  const [query, setQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>(["all"]);
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [targetColumn, setTargetColumn] = useState("todo");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskPriority, setTaskPriority] = useState("normal");

  const filteredColumns = columns.map((col) => ({
    ...col,
    tasks: col.tasks.filter((t) => {
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return (
        t.title.toLowerCase().includes(q) ||
        (t.description?.toLowerCase().includes(q) ?? false) ||
        t.assignee.includes(q)
      );
    }),
  }));

  const handleAddTask = () => {
    const title = taskTitle.trim();
    if (!title) return;
    setColumns((prev) =>
      prev.map((col) =>
        col.id === targetColumn
          ? {
              ...col,
              tasks: [
                {
                  id: `task-${Date.now()}`,
                  title,
                  description: taskPriority === "urgent" ? "高优先级迭代事项" : "常规排期任务",
                  tag: taskPriority === "urgent" ? "加急" : undefined,
                  assignee: "陈思远",
                  assigneeTone: "accent",
                },
                ...col.tasks,
              ],
            }
          : col
      )
    );
    setTaskTitle("");
    setNewTaskOpen(false);
    toast.success("已添加新任务", { description: title });
  };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-5 pb-8 md:px-6">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5">
        <div className="flex flex-col gap-3">
          <Breadcrumbs
            items={[
              { id: "home", label: "工作区" },
              { id: "proj", label: "北屿商城 2.4" },
              { id: "board", label: "迭代看板" },
            ]}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[20px] font-medium tracking-[-0.015em] text-fg">
                版本交付工作台
              </h2>
              <p className="mt-0.5 text-[13px] text-fg-secondary">
                追踪当前迭代任务、今日评审日程与发布门禁指标。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="w-52">
                <SearchField
                  size="sm"
                  value={query}
                  onChange={setQuery}
                  placeholder="筛选任务或负责人…"
                />
              </div>

              <ActionMenu
                trigger={
                  <Button variant="secondary" size="sm" iconOnly aria-label="更多操作">
                    <Ellipsis className="size-4" />
                  </Button>
                }
                sections={[
                  {
                    id: "view",
                    title: "看板操作",
                    items: [
                      {
                        id: "export",
                        label: "导出本周周报",
                        icon: <ArrowDownToLine />,
                        shortcut: "⌘E",
                        onAction: () => toast.info("已开始导出周报"),
                      },
                      {
                        id: "settings",
                        label: "工作流规则设置",
                        icon: <Gear />,
                        onAction: () => toast.info("当前规则：合并前需 1 位评审通过"),
                      },
                    ],
                  },
                  {
                    id: "danger",
                    items: [
                      {
                        id: "reset",
                        label: "重置演示数据",
                        icon: <TrashBin />,
                        tone: "danger",
                        onAction: () => {
                          setColumns(INITIAL_COLUMNS);
                          setQuery("");
                          toast.success("已恢复默认任务列表");
                        },
                      },
                    ],
                  },
                ]}
              />

              <Button
                variant="primary"
                size="sm"
                onPress={() => {
                  setTargetColumn("todo");
                  setNewTaskOpen(true);
                }}
              >
                <Plus className="size-3.5" />
                <span>新建任务</span>
              </Button>
            </div>
          </div>

          <TagList
            selectedIds={selectedTags}
            onSelectionChange={setSelectedTags}
            items={[
              { id: "all", label: "全部模块" },
              { id: "checkout", label: "结账体验" },
              { id: "auth", label: "账号安全" },
              { id: "perf", label: "性能优化" },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <KanbanBoard
              columns={filteredColumns}
              onAddClick={(colId) => {
                setTargetColumn(colId);
                setNewTaskOpen(true);
              }}
              onTaskClick={(taskId) => {
                const found = columns.flatMap((c) => c.tasks).find((t) => t.id === taskId);
                if (found) {
                  toast.info(found.title, { description: `负责人：${found.assignee}` });
                }
              }}
            />
          </div>

          <div className="flex flex-col gap-4 xl:col-span-4">
            <ActivityRings
              title="本周交付指标"
              score="94"
              subtitle="综合分"
              rings={[
                { label: "按期上线", value: "18", target: "20", percent: 90, color: "var(--w-chart-1)" },
                { label: "单测覆盖", value: "92%", target: "95%", percent: 94, color: "var(--w-chart-2)" },
                { label: "问题清零", value: "14", target: "16", percent: 84, color: "var(--w-chart-3)" },
              ]}
            />

            <ScheduleCard
              weekday="周日"
              day="27"
              events={[
                { id: "e1", title: "每日站会", time: "09:30 – 10:00", tone: "stone" },
                { id: "e2", title: "设计评审 1:1", time: "14:00 – 15:00", tone: "teal", joinable: true, liveNow: true },
                { id: "e3", title: "版本发布同步", time: "16:30 – 17:00", tone: "accent" },
              ]}
              onJoin={() => toast.success("已进入设计评审 1:1 会议室")}
            />

            <Card>
              <Card.Header>
                <Card.Title>发布门禁检查</Card.Title>
                <span className="w-num text-[12px] text-fg-muted">4 / 5 项通过</span>
              </Card.Header>
              <Card.Body className="flex flex-col gap-3">
                <ProgressBar label="自动化回归测试" value={88} tone="accent" size="sm" />
                <ProgressBar label="包体积预算" value={72} tone="success" size="sm" />
              </Card.Body>
            </Card>
          </div>
        </div>

        <Dialog
          open={newTaskOpen}
          onClose={() => setNewTaskOpen(false)}
          title="新建迭代任务"
          description="创建后会立即放入对应看板列顶部。"
          footer={
            <>
              <Button variant="ghost" size="sm" onPress={() => setNewTaskOpen(false)}>
                取消
              </Button>
              <Button variant="primary" size="sm" onPress={handleAddTask}>
                <FilePlus className="size-3.5" />
                <span>创建任务</span>
              </Button>
            </>
          }
        >
          <div className="flex flex-col gap-4">
            <Input
              variant="secondary"
              label="任务标题"
              placeholder="例如：补充平板端导航断点"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
            />
            <RadioGroup
              label="优先级"
              layout="card"
              orientation="horizontal"
              value={taskPriority}
              onChange={setTaskPriority}
              options={[
                { value: "normal", label: "常规排期" },
                { value: "urgent", label: "加急处理" },
              ]}
            />
          </div>
        </Dialog>
      </div>
    </div>
  );
}
