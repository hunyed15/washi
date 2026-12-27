import { useState } from "react";
import { Check, Copy } from "@gravity-ui/icons";
import { tokens } from "@washi/tokens";
import { Button, DataTable, Segment } from "@washi/web";

const COLOR_ROWS: Array<{
  token: keyof typeof tokens.color.light;
  cssVar: string;
  usage: string;
}> = [
  { token: "canvas", cssVar: "--w-canvas", usage: "页面背景与侧栏底色" },
  { token: "surface", cssVar: "--w-surface", usage: "卡片、面板、输入框与数据行" },
  { token: "surfaceMuted", cssVar: "--w-surface-muted", usage: "次级按钮、分段轨道、表头托盘" },
  { token: "surfaceHover", cssVar: "--w-surface-hover", usage: "次级控件悬停与当前导航底" },
  { token: "border", cssVar: "--w-border", usage: "常规 1px 描边" },
  { token: "fg", cssVar: "--w-fg", usage: "主要文字与标题" },
  { token: "fgSecondary", cssVar: "--w-fg-secondary", usage: "副标题与次要内容" },
  { token: "fgMuted", cssVar: "--w-fg-muted", usage: "时间戳、占位符、弱信息" },
  { token: "accent", cssVar: "--w-accent", usage: "主按钮、链接、焦点与图表主色" },
  { token: "accentSoft", cssVar: "--w-accent-soft", usage: "选中态底色与信息提示底" },
  { token: "success", cssVar: "--w-success", usage: "成功状态与正向涨跌" },
  { token: "warning", cssVar: "--w-warning", usage: "提醒与待确认状态" },
  { token: "danger", cssVar: "--w-danger", usage: "错误与危险操作" },
];

const RADIUS_LIST = [
  { name: "xs", px: tokens.radius.xs, usage: "键盘按键、行内代码" },
  { name: "sm", px: tokens.radius.sm, usage: "小图标底块" },
  { name: "md", px: tokens.radius.md, usage: "输入框、下拉选项、工具卡" },
  { name: "lg", px: tokens.radius.lg, usage: "常规卡片" },
  { name: "xl", px: tokens.radius.xl, usage: "侧面板、表格托盘" },
  { name: "2xl", px: tokens.radius["2xl"], usage: "弹窗、浮动输入面板" },
  { name: "full", px: tokens.radius.full, usage: "按钮、分段、标签、头像" },
];

const TYPE_ORDER = ["3xl", "2xl", "xl", "lg", "base", "sm", "xs", "2xs"] as const;

const CSS_SNIPPET = `:root, [data-theme="light"] {
  --w-canvas: ${tokens.color.light.canvas};
  --w-surface: ${tokens.color.light.surface};
  --w-surface-muted: ${tokens.color.light.surfaceMuted};
  --w-fg: ${tokens.color.light.fg};
  --w-accent: ${tokens.color.light.accent};
}

[data-theme="dark"] {
  --w-canvas: ${tokens.color.dark.canvas};
  --w-surface: ${tokens.color.dark.surface};
  --w-fg: ${tokens.color.dark.fg};
  --w-accent: ${tokens.color.dark.accent};
}`;

const JSON_SNIPPET = `{
  "color": {
    "light": {
      "canvas": "${tokens.color.light.canvas}",
      "surface": "${tokens.color.light.surface}",
      "fg": "${tokens.color.light.fg}",
      "accent": "${tokens.color.light.accent}"
    },
    "dark": {
      "canvas": "${tokens.color.dark.canvas}",
      "surface": "${tokens.color.dark.surface}",
      "fg": "${tokens.color.dark.fg}",
      "accent": "${tokens.color.dark.accent}"
    }
  },
  "radius": { "md": 12, "lg": 16, "xl": 20, "2xl": 24, "full": 9999 }
}`;

export function FoundationsView() {
  const [exportFmt, setExportFmt] = useState<"css" | "json">("css");
  const [copied, setCopied] = useState(false);

  const snippet = exportFmt === "css" ? CSS_SNIPPET : JSON_SNIPPET;

  const handleCopy = () => {
    navigator.clipboard?.writeText(snippet).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-6 pb-16 md:px-8">
      <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-10">
        <div>
          <h1 className="text-[26px] font-semibold tracking-[-0.022em] text-fg">设计规范</h1>
          <p className="mt-1.5 text-[14.5px] text-fg-secondary">
            所有数值由 packages/tokens/src/tokens.ts 统一定义，自动生成 Web CSS 变量与多端 JSON。
          </p>
        </div>

        {/* 1. Colors */}
        <section className="flex flex-col gap-3">
          <div>
            <h2 className="text-[16px] font-semibold text-fg">颜色</h2>
            <p className="mt-0.5 text-[13.5px] text-fg-secondary">
              组件只读语义变量，不写死色值；切换右上角明暗主题可实时核对两套配色。
            </p>
          </div>

          <DataTable
            rows={COLOR_ROWS}
            getRowId={(r) => r.token}
            columns={[
              {
                key: "swatch",
                header: "变量",
                render: (r) => (
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-5 w-5 shrink-0 rounded-[6px] shadow-[0_0_0_1px_var(--w-border)]"
                      style={{ backgroundColor: `var(${r.cssVar})` }}
                    />
                    <span className="font-mono text-[13px] font-medium text-fg">{r.cssVar}</span>
                  </div>
                ),
              },
              {
                key: "light",
                header: "浅色",
                render: (r) => (
                  <span className="font-mono text-[12px] text-fg-secondary">
                    {tokens.color.light[r.token]}
                  </span>
                ),
              },
              {
                key: "dark",
                header: "暗色",
                render: (r) => (
                  <span className="font-mono text-[12px] text-fg-secondary">
                    {tokens.color.dark[r.token]}
                  </span>
                ),
              },
              {
                key: "usage",
                header: "用途",
                render: (r) => <span className="text-[13px] text-fg-secondary">{r.usage}</span>,
              },
            ]}
          />
        </section>

        {/* 2. Typography */}
        <section className="flex flex-col gap-3">
          <div>
            <h2 className="text-[16px] font-semibold text-fg">字阶</h2>
            <p className="mt-0.5 text-[13.5px] text-fg-secondary">
              西文 Inter Variable、中文 PingFang SC / Noto Sans SC Variable、代码 Geist Mono，数值统一启用等宽数字（tabular-nums）。
            </p>
          </div>

          <div className="w-bezel-lg">
            <div className="divide-y divide-separator bg-surface">
            {TYPE_ORDER.map((k) => {
              const [fs, lh, ls, fw] = tokens.font.scale[k];
              return (
                <div
                  key={k}
                  className="flex flex-wrap items-baseline justify-between gap-4 px-5 py-3.5"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="w-10 shrink-0 font-mono text-[12px] text-fg-muted">{k}</span>
                    <span
                      className="text-fg"
                      style={{
                        fontSize: `${fs}px`,
                        lineHeight: `${lh}px`,
                        letterSpacing: `${ls}em`,
                        fontWeight: fw,
                      }}
                    >
                      北屿家居 · ¥128,430
                    </span>
                  </div>
                  <span className="w-num font-mono text-[12px] text-fg-muted">
                    {fs}px / {lh}px · {fw}
                  </span>
                </div>
              );
            })}
            </div>
          </div>
        </section>

        {/* 3. Radius & Elevation */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-3">
            <h2 className="text-[16px] font-semibold text-fg">圆角</h2>
            <div className="w-bezel-lg">
            <div className="divide-y divide-separator bg-surface">
              {RADIUS_LIST.map((r) => (
                <div key={r.name} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="h-7 w-7 shrink-0 border border-border-strong bg-surface-muted"
                      style={{ borderRadius: Math.min(r.px, 12) }}
                    />
                    <div>
                      <div className="font-mono text-[13px] font-medium text-fg">radius-{r.name}</div>
                      <div className="text-[12px] text-fg-secondary">{r.usage}</div>
                    </div>
                  </div>
                  <span className="w-num font-mono text-[12px] text-fg-muted">
                    {r.px === 9999 ? "9999px" : `${r.px}px`}
                  </span>
                </div>
              ))}
            </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="text-[16px] font-semibold text-fg">阴影与密度</h2>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  { key: "paper", label: "paper", desc: "静止卡片" },
                  { key: "raised", label: "raised", desc: "浮起面板" },
                  { key: "overlay", label: "overlay", desc: "菜单与弹窗" },
                  { key: "thumb", label: "thumb", desc: "滑块与圆钮" },
                ] as const
              ).map((s) => (
                <div
                  key={s.key}
                  className="flex flex-col justify-between rounded-[10px] border border-border bg-surface p-4"
                  style={{ boxShadow: `var(--w-shadow-${s.key})` }}
                >
                  <span className="font-mono text-[13px] font-medium text-fg">{s.label}</span>
                  <span className="mt-4 text-[12px] text-fg-secondary">{s.desc}</span>
                </div>
              ))}
            </div>

            <div className="w-paper mt-1 rounded-[10px] p-4">
              <div className="mb-2.5 text-[13px] font-medium text-fg">控件高度（舒适 / 紧凑）</div>
              <div className="grid grid-cols-4 gap-2 text-center">
                {(["xs", "sm", "md", "lg"] as const).map((sz) => (
                  <div key={sz} className="rounded-[6px] border border-border bg-canvas p-2.5">
                    <div className="font-mono text-[12px] text-fg-muted">{sz}</div>
                    <div className="w-num mt-1 text-[13px] font-medium text-fg">
                      {tokens.size.comfortable[sz]} / {tokens.size.compact[sz]}px
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Multi-platform export */}
        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-fg">多端导出</h2>
              <p className="mt-0.5 text-[13.5px] text-fg-secondary">
                运行 pnpm tokens 生成 Web CSS 和供 React Native / Flutter / uni-app 使用的 tokens.json。
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <Segment
                size="xs"
                layoutId="spec-export"
                ariaLabel="导出格式"
                value={exportFmt}
                onChange={setExportFmt}
                options={[
                  { value: "css", label: "theme.css" },
                  { value: "json", label: "tokens.json" },
                ]}
              />
              <Button variant="ghost" size="xs" iconOnly aria-label="复制令牌" onPress={handleCopy}>
                {copied ? <Check className="h-3.5 w-3.5 text-success-fg" /> : <Copy className="h-3.5 w-3.5" />}
              </Button>
            </div>
          </div>

          <div className="w-bezel-lg">
            <pre className="overflow-x-auto bg-surface p-5 font-mono text-[12.5px] leading-[20px] text-fg">
              {snippet}
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
}
