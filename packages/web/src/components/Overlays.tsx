"use client";

import type { ReactNode } from "react";
import { AlertDialog as HeroAlertDialog, Drawer as HeroDrawer, Modal } from "@heroui/react";
import { Button } from "./Button";

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  className,
}: DialogProps) {
  return (
    <Modal.Backdrop
      isOpen={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      variant="blur"
    >
      <Modal.Container size={size} placement="center">
        <Modal.Dialog className={className ?? "rounded-[14px] shadow-overlay"}>
          <Modal.CloseTrigger aria-label="关闭" />
          <Modal.Header>
            <Modal.Heading className="text-[16px] font-semibold tracking-[-0.014em] text-fg">
              {title}
            </Modal.Heading>
            {description && (
              <p className="mt-1 text-[13px] leading-[19px] text-fg-secondary">
                {description}
              </p>
            )}
          </Modal.Header>
          <Modal.Body>{children}</Modal.Body>
          {footer && <Modal.Footer className="gap-2">{footer}</Modal.Footer>}
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  side?: "right" | "left";
  children: ReactNode;
  footer?: ReactNode;
}

export function Drawer({
  open,
  onClose,
  title,
  description,
  side = "right",
  children,
  footer,
}: DrawerProps) {
  return (
    <HeroDrawer.Backdrop
      isOpen={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      variant="blur"
    >
      <HeroDrawer.Content placement={side}>
        <HeroDrawer.Dialog>
          <HeroDrawer.CloseTrigger aria-label="关闭" />
          <HeroDrawer.Header>
            <HeroDrawer.Heading className="text-[15.5px] font-semibold tracking-[-0.012em] text-fg">
              {title}
            </HeroDrawer.Heading>
            {description && (
              <p className="mt-0.5 text-[12.5px] text-fg-secondary">{description}</p>
            )}
          </HeroDrawer.Header>
          <HeroDrawer.Body>{children}</HeroDrawer.Body>
          {footer && <HeroDrawer.Footer className="gap-2">{footer}</HeroDrawer.Footer>}
        </HeroDrawer.Dialog>
      </HeroDrawer.Content>
    </HeroDrawer.Backdrop>
  );
}

export interface AlertDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "danger" | "warning" | "accent";
}

export function AlertDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "确认执行",
  cancelLabel = "取消",
  tone = "danger",
}: AlertDialogProps) {
  return (
    <HeroAlertDialog.Backdrop
      isOpen={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      variant="blur"
    >
      <HeroAlertDialog.Container size="sm" placement="center">
        <HeroAlertDialog.Dialog className="rounded-[14px] shadow-overlay">
          <HeroAlertDialog.Header>
            <HeroAlertDialog.Icon status={tone} />
            <HeroAlertDialog.Heading className="text-[15.5px] font-semibold text-fg">
              {title}
            </HeroAlertDialog.Heading>
          </HeroAlertDialog.Header>
          <HeroAlertDialog.Body className="text-[13px] leading-[20px] text-fg-secondary">
            {description}
          </HeroAlertDialog.Body>
          <HeroAlertDialog.Footer className="gap-2">
            <Button variant="secondary" size="sm" onPress={onClose}>
              {cancelLabel}
            </Button>
            <Button
              variant={tone === "danger" ? "danger" : "primary"}
              size="sm"
              onPress={() => {
                onConfirm();
                onClose();
              }}
            >
              {confirmLabel}
            </Button>
          </HeroAlertDialog.Footer>
        </HeroAlertDialog.Dialog>
      </HeroAlertDialog.Container>
    </HeroAlertDialog.Backdrop>
  );
}
