import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { axe } from "vitest-axe";
import {
  Alert,
  ApprovalCard,
  BarList,
  Button,
  Card,
  CommandMenu,
  CopyButton,
  DataTable,
  FacetedFilter,
  FormField,
  InlineEdit,
  Input,
  KanbanBoard,
  ListFilterBar,
  MultiSelect,
  OtpInput,
  Pagination,
  PasswordInput,
  SkeletonCard,
  SkeletonTable,
  SplitButton,
  Stepper,
  TreeView,
  WashiErrorBoundary,
  WashiProvider,
} from "@washi/web";
import { ActivityRail, WorkbenchTabs } from "@washi/pc";

describe("Automated Accessibility Audits (vitest-axe / WCAG 2.1)", () => {
  it("core controls, forms, data table, kanban, stepper, desktop tabs, and AI approval card pass axe with 0 violations", async () => {
    const { container } = render(
      <WashiProvider locale="zh-CN">
        <main>
          <h1>Washi Accessibility Audit</h1>
          <h2>Controls &amp; Data</h2>
          <Button variant="primary">Submit Action</Button>
          <SplitButton
            label="Publish"
            onPrimaryClick={() => {}}
            options={[{ id: "d1", label: "Save draft", onSelect: () => {} }]}
          />
          <CopyButton value="copy-me" showLabel />
          <InlineEdit value="Editable Title" onSave={() => {}} />
          <FormField label="Workspace Slug" required description="Lowercase identifier">
            {(ctx) => <input id={ctx.id} aria-describedby={ctx.describedBy} />}
          </FormField>
          <FormField label="Auto-Wired Field" description="Bound via FormField context" error="Required value">
            <Input placeholder="Auto-wired input" />
          </FormField>
          <FacetedFilter
            title="Environment"
            selected={["prod"]}
            onChange={() => {}}
            options={[
              { value: "prod", label: "Production", count: 8 },
              { value: "staging", label: "Staging", count: 3 },
            ]}
          />
          <ActivityRail
            activeId="a1"
            onChange={() => {}}
            items={[
              { id: "a1", label: "Explorer", icon: <span aria-hidden="true">E</span> },
              { id: "a2", label: "Settings", icon: <span aria-hidden="true">S</span> },
            ]}
          />
          <WashiErrorBoundary>
            <SkeletonCard lines={2} />
            <SkeletonTable rows={2} columns={2} />
          </WashiErrorBoundary>
          <Input label="Project Name" placeholder="Enter name" />
          <MultiSelect
            label="Target Platforms"
            options={[
              { value: "web", label: "Web" },
              { value: "pc", label: "PC" },
            ]}
          />
          <PasswordInput label="Account Password" defaultValue="Washi@2026" />
          <OtpInput label="Security Code" value="123456" onChange={() => {}} />
          <Alert tone="info" title="System Notice" description="All nodes operational" />
          <Card>
            <Card.Header>
              <Card.Title>Cluster Overview</Card.Title>
            </Card.Header>
            <Card.Body>Healthy</Card.Body>
          </Card>
          <CommandMenu
            items={[
              { id: "c1", group: "Ops", label: "Deploy Production" },
              { id: "c2", group: "Ops", label: "Inspect Logs" },
            ]}
          />
          <DataTable
            rows={[{ id: "r1", name: "Gateway", status: "OK" }]}
            columns={[
              { key: "name", header: "Service", render: (r) => r.name },
              { key: "status", header: "Status", render: (r) => r.status },
            ]}
            getRowId={(r) => r.id}
            searchable
            columnToggle
          />
          <BarList
            title="Traffic Ranking"
            items={[
              { name: "Web", value: 1200 },
              { name: "PC", value: 800 },
            ]}
          />
          <KanbanBoard
            columns={[
              { id: "todo", title: "Todo", tasks: [{ id: "t1", title: "Ship v2.3", assignee: "Lin" }] },
              { id: "done", title: "Done", tasks: [] },
            ]}
            onMoveTask={() => {}}
          />
          <Stepper
            activeIndex={1}
            onStepClick={() => {}}
            steps={[
              { id: "st-1", title: "Configure", description: "Select schema" },
              { id: "st-2", title: "Verify", description: "Run checks" },
            ]}
          />
          <WorkbenchTabs
            tabs={[
              { id: "tab1", title: "main.ts" },
              { id: "tab2", title: "theme.css" },
            ]}
            activeId="tab1"
            onSelect={() => {}}
            onClose={() => {}}
          />
          <ApprovalCard
            request={{
              id: "ax-1",
              title: "Confirm Deployment",
              description: "Apply release v2.1",
              options: [{ id: "ok", label: "Approve", recommended: true }],
            }}
            onDecide={() => {}}
          />
          <ListFilterBar
            onSearch={() => {}}
            onReset={() => {}}
            advancedFilters={<Input label="Owner" placeholder="Owner name" />}
            actions={<Button variant="primary">Create</Button>}
          >
            <Input label="Keyword" placeholder="Search items" />
          </ListFilterBar>
          <TreeView
            checkable
            defaultExpandedIds={["g1"]}
            nodes={[
              {
                id: "g1",
                label: "Governance",
                children: [{ id: "c1", label: "Standards" }],
              },
            ]}
          />
          <Pagination
            page={1}
            totalPages={5}
            totalItems={100}
            pageSize={20}
            onPageSizeChange={() => {}}
            showQuickJumper
            onChange={() => {}}
          />
        </main>
      </WashiProvider>
    );

    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });
});
