"use client";

import { FolderOpen, Plus, Users, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface ProjectSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onNewProject?: () => void;
}

interface EmptyProjectsProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

function EmptyProjects({ icon: Icon, title, description }: EmptyProjectsProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-10 text-center">
      <div className="flex size-12 items-center justify-center rounded-xl border border-surface-border-subtle bg-subtle">
        <Icon className="h-8 w-8 text-copy-faint" aria-hidden="true" />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-copy-secondary">{title}</p>
        <p className="text-xs text-copy-muted">{description}</p>
      </div>
    </div>
  );
}

export function ProjectSidebar({
  isOpen,
  onClose,
  onNewProject,
}: ProjectSidebarProps) {
  return (
    <aside
      id="project-sidebar"
      aria-label="Projects"
      inert={!isOpen}
      className={cn(
        "absolute inset-y-0 left-0 z-40 flex w-72 flex-col overflow-hidden rounded-r-2xl border-r border-surface-border bg-surface/95 shadow-2xl backdrop-blur-xl transition-transform duration-300 ease-out",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-surface-border px-4">
        <h2 className="font-heading text-base font-medium text-copy-primary">
          Projects
        </h2>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={onClose}
          aria-label="Close projects sidebar"
        >
          <X className="size-5" />
        </Button>
      </div>

      <Tabs defaultValue="my-projects" className="min-h-0 flex-1 gap-3">
        <div className="px-4 pt-4">
          <TabsList className="w-full">
            <TabsTrigger value="my-projects">My projects</TabsTrigger>
            <TabsTrigger value="shared">Shared</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent
          value="my-projects"
          className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-4"
        >
          <EmptyProjects
            icon={FolderOpen}
            title="No projects yet"
            description="Create a project to start designing."
          />
        </TabsContent>

        <TabsContent
          value="shared"
          className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-4"
        >
          <EmptyProjects
            icon={Users}
            title="No shared projects"
            description="Projects shared with you will appear here."
          />
        </TabsContent>
      </Tabs>

      <div className="shrink-0 border-t border-surface-border p-4">
        <Button type="button" size="lg" className="w-full" onClick={onNewProject}>
          <Plus data-icon="inline-start" aria-hidden="true" />
          New project
        </Button>
      </div>
    </aside>
  );
}
