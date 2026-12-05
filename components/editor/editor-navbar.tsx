"use client";

import { UserButton } from "@clerk/nextjs";
import {
  Check,
  LayoutTemplate,
  Loader2,
  PanelLeftClose,
  PanelLeftOpen,
  Share2,
  Sparkles,
  TriangleAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import type { CanvasSaveStatus } from "@/hooks/use-canvas-autosave";
import { cn } from "@/lib/utils";

interface EditorNavbarProps {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
  projectName?: string;
  onOpenShare?: () => void;
  onOpenStarterTemplates?: () => void;
  saveStatus?: CanvasSaveStatus;
  isAiSidebarOpen?: boolean;
  onToggleAiSidebar?: () => void;
  /** Canvas views render the current user in the presence group instead. */
  showUserButton?: boolean;
}

export function EditorNavbar({
  isSidebarOpen,
  onToggleSidebar,
  projectName,
  onOpenShare,
  onOpenStarterTemplates,
  saveStatus,
  isAiSidebarOpen = false,
  onToggleAiSidebar,
  showUserButton = true,
}: EditorNavbarProps) {
  return (
    <header className="relative z-50 grid h-14 shrink-0 grid-cols-3 items-center border-b border-surface-border bg-surface px-3 text-copy-secondary">
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onToggleSidebar}
          aria-label={
            isSidebarOpen ? "Close projects sidebar" : "Open projects sidebar"
          }
          aria-expanded={isSidebarOpen}
          aria-controls="project-sidebar"
        >
          {isSidebarOpen ? (
            <PanelLeftClose className="size-5" />
          ) : (
            <PanelLeftOpen className="size-5" />
          )}
        </Button>
      </div>

      <div className="flex min-w-0 items-center justify-center px-2">
        {projectName ? (
          <p
            className="max-w-full truncate font-heading text-sm font-medium text-copy-primary"
            title={projectName}
          >
            {projectName}
          </p>
        ) : null}
      </div>

      <div className="flex items-center justify-end gap-1">
        {onOpenStarterTemplates ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenStarterTemplates}
            aria-label="Open starter templates"
          >
            <LayoutTemplate aria-hidden="true" />
            <span className="hidden sm:inline">Templates</span>
          </Button>
        ) : null}

        {projectName ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenShare}
            disabled={!onOpenShare}
            aria-label="Share project"
          >
            <Share2 aria-hidden="true" />
            <span className="hidden sm:inline">Share</span>
          </Button>
        ) : null}

        {saveStatus ? <CanvasSaveIndicator status={saveStatus} /> : null}

        {onToggleAiSidebar ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onToggleAiSidebar}
            aria-label={
              isAiSidebarOpen ? "Close AI sidebar" : "Open AI sidebar"
            }
            aria-expanded={isAiSidebarOpen}
            aria-controls="ai-sidebar"
            className={cn(isAiSidebarOpen && "text-ai-text")}
          >
            <Sparkles className="size-5" />
          </Button>
        ) : null}

        {showUserButton ? <UserButton /> : null}
      </div>
    </header>
  );
}

const SAVE_STATUS_LABELS: Record<CanvasSaveStatus, string> = {
  idle: "Saved",
  saving: "Saving…",
  saved: "Saved",
  error: "Save failed",
};

const SAVE_STATUS_ARIA: Record<CanvasSaveStatus, string> = {
  idle: "Canvas saved",
  saving: "Saving canvas",
  saved: "Canvas saved",
  error: "Canvas save failed",
};

/** Read-only counterpart to the old manual Save action: autosave drives it. */
function CanvasSaveIndicator({ status }: { status: CanvasSaveStatus }) {
  return (
    <span
      role="status"
      aria-live="polite"
      aria-label={SAVE_STATUS_ARIA[status]}
      title="Canvas changes are saved automatically"
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-xl border border-surface-border bg-surface px-2.5 text-xs font-medium",
        status === "error"
          ? "text-state-error"
          : status === "saving"
            ? "text-copy-muted"
            : "text-state-success"
      )}
    >
      {status === "saving" ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : status === "error" ? (
        <TriangleAlert className="size-4" aria-hidden="true" />
      ) : (
        <Check className="size-4" aria-hidden="true" />
      )}
      <span className="hidden sm:inline">{SAVE_STATUS_LABELS[status]}</span>
    </span>
  );
}
