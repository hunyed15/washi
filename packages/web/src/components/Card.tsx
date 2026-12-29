"use client";

import type { HTMLAttributes, ReactNode, Ref } from "react";
import { Card as HeroCard } from "@heroui/react";
import { cn } from "../utils";

export type CardElevation = "paper" | "raised" | "muted";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
  elevation?: CardElevation;
  padding?: "none" | "sm" | "md" | "lg";
}

const padMap = {
  none: "p-0",
  sm: "p-3.5",
  md: "p-4",
  lg: "p-5",
};

function CardRoot({ ref, elevation = "paper", padding = "md", className, children, ...props }: CardProps) {
  return (
    <HeroCard
      ref={ref}
      {...props}
      variant={elevation === "muted" ? "secondary" : "default"}
      className={cn(
        "rounded-[14px] border-0 gap-3 text-fg transition-[box-shadow,background-color] duration-[var(--w-dur-fast)]",
        elevation === "muted"
          ? "bg-surface-muted shadow-[0_0_0_1px_var(--w-border)]"
          : "w-paper",
        elevation === "raised" && "shadow-raised",
        padMap[padding],
        className
      )}
    >
      {children}
    </HeroCard>
  );
}

function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <HeroCard.Header
      {...props}
      className={cn("flex-row items-start justify-between gap-3", className)}
    />
  );
}

function CardTitle({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLHeadingElement> & { children?: ReactNode }) {
  return (
    <HeroCard.Title
      {...props}
      className={cn("text-[14px] font-semibold leading-[20px] text-fg", className)}
    >
      {children}
    </HeroCard.Title>
  );
}

function CardDescription({ className, children, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <HeroCard.Description
      {...props}
      className={cn("mt-0.5 text-[12.5px] leading-[18px] text-fg-secondary", className)}
    >
      {children}
    </HeroCard.Description>
  );
}

function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <HeroCard.Content {...props} className={cn("gap-1.5", className)} />;
}

function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <HeroCard.Footer
      {...props}
      className={cn("mt-1 justify-between gap-2 border-t border-separator pt-3", className)}
    />
  );
}

export const Card = Object.assign(CardRoot, {
  Header: CardHeader,
  Title: CardTitle,
  Description: CardDescription,
  Body: CardBody,
  Content: CardBody,
  Footer: CardFooter,
});
