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
  DataTable,
  Input,
  ListFilterBar,
  Pagination,
  TreeView,
  WashiProvider,
} from "@washi/web";

describe("Automated Accessibility Audits (vitest-axe / WCAG 2.1)", () => {
  it("core controls, forms, data table, bar list, and AI approval card pass axe with 0 violations", async () => {
    const { container } = render(
      <WashiProvider locale="zh-CN">
        <main>
          <h1>Washi Accessibility Audit</h1>
          <h2>Controls &amp; Data</h2>
          <Button variant="primary">Submit Action</Button>
          <Input label="Project Name" placeholder="Enter name" />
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
