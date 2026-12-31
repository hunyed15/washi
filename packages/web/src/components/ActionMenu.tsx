"use client";

import type { ReactNode } from "react";
import { Description, Dropdown, Header, Kbd, Label } from "@heroui/react";
import { cn } from "../utils";

export interface ActionMenuItem {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  shortcut?: string;
  tone?: "default" | "danger";
  disabled?: boolean;
  onAction?: () => void;
}

export interface ActionMenuSection {
  id: string;
  title?: string;
  items: ActionMenuItem[];
}

export interface ActionMenuProps {
  trigger: ReactNode;
  sections: ActionMenuSection[];
  placement?: "bottom start" | "bottom end" | "top start" | "top end";
  onAction?: (id: string) => void;
  className?: string;
}

export function ActionMenu({
  trigger,
  sections,
  placement = "bottom end",
  onAction,
  className,
}: ActionMenuProps) {
  const flatItems = sections.flatMap((s) => s.items);

  return (
    <Dropdown>
      <Dropdown.Trigger className={cn("inline-flex", className)}>
        {trigger}
      </Dropdown.Trigger>

      <Dropdown.Popover placement={placement} className="min-w-[216px]">
        <Dropdown.Menu
          onAction={(key) => {
            const id = String(key);
            flatItems.find((i) => i.id === id)?.onAction?.();
            onAction?.(id);
          }}
        >
          {sections.map((sec) => (
            <Dropdown.Section key={sec.id}>
              {sec.title && (
                <Header className="px-2.5 pt-1.5 pb-1 text-[11px] font-medium text-fg-muted">
                  {sec.title}
                </Header>
              )}
              {sec.items.map((item) => (
                <Dropdown.Item
                  key={item.id}
                  id={item.id}
                  textValue={item.label}
                  variant={item.tone === "danger" ? "danger" : "default"}
                  isDisabled={item.disabled}
                  className="rounded-[var(--w-radius-md)]"
                >
                  {item.icon && (
                    <span className="inline-flex shrink-0 items-center text-fg-muted [&_svg]:size-3.5">
                      {item.icon}
                    </span>
                  )}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Label className="text-[13px] font-medium">{item.label}</Label>
                    {item.description && (
                      <Description className="text-[11.5px] text-fg-muted">
                        {item.description}
                      </Description>
                    )}
                  </div>
                  {item.shortcut && (
                    <Kbd className="ml-auto rounded-[var(--w-radius-sm)] bg-fill px-1.5 py-0.5 text-[11px] text-fg-muted">
                      {item.shortcut}
                    </Kbd>
                  )}
                </Dropdown.Item>
              ))}
            </Dropdown.Section>
          ))}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}
