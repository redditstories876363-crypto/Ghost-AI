"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useProjectDialogs } from "@/hooks/use-project-dialogs";

export function EditorHome() {
  const { openCreateDialog } = useProjectDialogs();

  return (
    <div className="flex h-full items-center justify-center px-6">
      <div className="flex w-full max-w-md flex-col items-center gap-6 text-center">
        <div className="space-y-2">
          <h1 className="font-heading text-2xl font-medium tracking-tight text-copy-primary sm:text-3xl">
            Create a project or open an existing one
          </h1>
          <p className="text-sm text-copy-muted">
            Start a new architecture workspace, or choose a project from the
            sidebar
          </p>
        </div>

        <Button type="button" size="lg" onClick={openCreateDialog}>
          <Plus data-icon="inline-start" aria-hidden="true" />
          New Project
        </Button>
      </div>
    </div>
  );
}
