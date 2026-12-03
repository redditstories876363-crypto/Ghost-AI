"use client";

import type { ReactNode } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface DialogPatternProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function DialogPattern({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  className,
}: DialogPatternProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        {...(description ? {} : { "aria-describedby": undefined })}
        className={cn(
          "gap-6 rounded-3xl border border-surface-border bg-surface p-6 text-copy-secondary shadow-2xl sm:max-w-md",
          "[&>[data-slot=dialog-close]]:top-4 [&>[data-slot=dialog-close]]:right-4",
          className
        )}
      >
        <DialogHeader className="gap-1.5">
          <DialogTitle className="font-heading text-lg font-medium text-copy-primary">
            {title}
          </DialogTitle>
          {description ? (
            <DialogDescription className="text-copy-muted">
              {description}
            </DialogDescription>
          ) : null}
        </DialogHeader>

        {children ? (
          <div className="text-sm text-copy-secondary">{children}</div>
        ) : null}

        {footer ? (
          <DialogFooter className="-mx-6 -mb-6 rounded-b-3xl border-t border-surface-border bg-subtle/40 p-4">
            {footer}
          </DialogFooter>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
