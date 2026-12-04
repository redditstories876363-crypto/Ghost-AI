"use client";

import { Sparkles, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AiSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AiSidebar({ isOpen, onClose }: AiSidebarProps) {
  return (
    <aside
      id="ai-sidebar"
      aria-label="AI assistant"
      inert={!isOpen}
      className={cn(
        "absolute inset-y-0 right-0 z-30 flex w-80 max-w-[calc(100%-3rem)] flex-col overflow-hidden rounded-l-2xl border-l border-surface-border bg-surface/95 shadow-2xl backdrop-blur-xl transition-transform duration-300 ease-out",
        isOpen ? "translate-x-0" : "translate-x-full"
      )}
    >
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-surface-border px-4">
        <div className="flex items-center gap-2">
          <Sparkles className="size-5 text-ai-text" aria-hidden="true" />
          <h2 className="font-heading text-base font-medium text-copy-primary">
            AI Assistant
          </h2>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Close AI sidebar"
        >
          <X className="size-5" />
        </Button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <div className="flex size-12 items-center justify-center rounded-xl border border-surface-border-subtle bg-subtle">
          <Sparkles className="h-8 w-8 text-ai-text" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-copy-secondary">
            AI chat coming soon
          </p>
          <p className="text-xs text-copy-muted">
            Describe a system and the AI will map it onto the canvas.
          </p>
        </div>
      </div>
    </aside>
  );
}
