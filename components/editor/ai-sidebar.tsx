"use client";

import { Bot, X } from "lucide-react";

import { AiArchitectTab } from "@/components/editor/ai-architect-tab";
import { AiSpecsTab } from "@/components/editor/ai-specs-tab";
import { Button } from "@/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useAiIsWorking } from "@/hooks/use-ai-status";
import { cn } from "@/lib/utils";

interface AiSidebarProps {
  roomId: string;
  isOpen: boolean;
  onClose: () => void;
}

const TAB_TRIGGER_CLASS =
  "text-copy-muted data-[state=active]:border-transparent! data-[state=active]:bg-accent-dim! data-[state=active]:text-brand!";

export function AiSidebar({ roomId, isOpen, onClose }: AiSidebarProps) {
  const isAiWorking = useAiIsWorking();

  return (
    <aside
      id="ai-sidebar"
      aria-label="AI workspace"
      inert={!isOpen}
      className={cn(
        "absolute inset-y-0 right-0 z-30 flex w-80 max-w-[calc(100%-3rem)] flex-col overflow-hidden rounded-l-2xl border-l border-surface-border bg-surface/95 shadow-2xl backdrop-blur-xl transition-transform duration-300 ease-out",
        isOpen ? "translate-x-0" : "translate-x-full"
      )}
    >
      <div className="flex shrink-0 items-center gap-3 border-b border-surface-border px-4 py-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-surface-border-subtle bg-subtle">
          <Bot className="size-4 text-ai-text" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="truncate font-heading text-sm font-medium text-copy-primary">
            AI Workspace
          </h2>
          <p className="truncate text-xs text-copy-muted">
            Collaborate with Ghost AI
          </p>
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

      <Tabs defaultValue="architect" className="min-h-0 flex-1">
        <div className="shrink-0 px-4 pt-3">
          <TabsList className="w-full">
            <TabsTrigger value="architect" className={TAB_TRIGGER_CLASS}>
              AI Architect
            </TabsTrigger>
            <TabsTrigger value="specs" className={TAB_TRIGGER_CLASS}>
              Specs
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent
          value="architect"
          forceMount
          className="flex min-h-0 flex-1 flex-col data-[state=inactive]:hidden"
        >
          <AiArchitectTab roomId={roomId} isAiWorking={isAiWorking} />
        </TabsContent>

        <TabsContent
          value="specs"
          forceMount
          className="flex min-h-0 flex-1 flex-col data-[state=inactive]:hidden"
        >
          <AiSpecsTab projectId={roomId} />
        </TabsContent>
      </Tabs>
    </aside>
  );
}
