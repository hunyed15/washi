"use client";

import type { ReactNode } from "react";
import { ChevronDown } from "@gravity-ui/icons";
import { Accordion as HeroAccordion } from "@heroui/react";
import { cn } from "../utils";

export interface AccordionItemData {
  id: string;
  title: string;
  subtitle?: string;
  content: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps {
  items: AccordionItemData[];
  allowsMultipleExpanded?: boolean;
  defaultExpandedKeys?: string[];
  variant?: "default" | "surface";
  hideSeparator?: boolean;
  className?: string;
}

export function Accordion({
  items,
  allowsMultipleExpanded = false,
  defaultExpandedKeys,
  variant = "surface",
  hideSeparator = false,
  className,
}: AccordionProps) {
  return (
    <HeroAccordion
      allowsMultipleExpanded={allowsMultipleExpanded}
      defaultExpandedKeys={defaultExpandedKeys}
      variant={variant}
      hideSeparator={hideSeparator}
      className={cn(
        variant === "surface" && "w-paper overflow-hidden rounded-[var(--w-radius-lg)]",
        className
      )}
    >
      {items.map((item) => (
        <HeroAccordion.Item key={item.id} id={item.id} isDisabled={item.disabled}>
          <HeroAccordion.Heading>
            <HeroAccordion.Trigger className="px-4 py-3.5 text-[13.5px] font-medium text-fg">
              <span className="flex min-w-0 flex-col items-start text-left">
                <span>{item.title}</span>
                {item.subtitle && (
                  <span className="mt-0.5 text-[12px] font-normal text-fg-muted">
                    {item.subtitle}
                  </span>
                )}
              </span>
              <HeroAccordion.Indicator>
                <ChevronDown className="size-4" />
              </HeroAccordion.Indicator>
            </HeroAccordion.Trigger>
          </HeroAccordion.Heading>
          <HeroAccordion.Panel>
            <HeroAccordion.Body className="px-4 pt-0 pb-4 text-[13px] leading-[20px] text-fg-secondary">
              {item.content}
            </HeroAccordion.Body>
          </HeroAccordion.Panel>
        </HeroAccordion.Item>
      ))}
    </HeroAccordion>
  );
}
