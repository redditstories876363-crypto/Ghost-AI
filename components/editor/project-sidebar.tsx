"use client";

import { FolderOpen, Pencil, Plus, Trash2, Users, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import type { ProjectSummary } from "@/types/project";

interface ProjectSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  ownedProjects: ProjectSummary[];
  sharedProjects: ProjectSummary[];
  activeProjectId?: string | null;
  onNewProject?: () => void;
  onRenameProject?: (project: ProjectSummary) => void;
  onDeleteProject?: (project: ProjectSummary) => void;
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

interface ProjectItemProps {
  project: ProjectSummary;
  isActive?: boolean;
  onRenameProject?: (project: ProjectSummary) => void;
  onDeleteProject?: (project: ProjectSummary) => void;
}

function ProjectItem({
  project,
  isActive = false,
  onRenameProject,
  onDeleteProject,
}: ProjectItemProps) {
  const canManage = Boolean(onRenameProject || onDeleteProject);

  return (
    <li
      className={cn(
        "flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors",
        isActive ? "bg-accent-dim" : "hover:bg-subtle/60"
      )}
    >
      <Link
        href={`/editor/${project.id}`}
        aria-current={isActive ? "page" : undefined}
        className="min-w-0 flex-1 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <p
          className={cn(
            "truncate text-sm font-medium transition-colors",
            isActive
              ? "text-copy-primary"
              : "text-copy-secondary hover:text-copy-primary"
          )}
        >
          {project.name}
        </p>
        <p
          className={cn(
            "truncate font-mono text-xs",
            isActive ? "text-brand" : "text-copy-faint"
          )}
        >
          {project.id}
        </p>
      </Link>

      {canManage ? (
        <div className="flex shrink-0 items-center">
          {onRenameProject ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="text-copy-muted hover:text-copy-primary"
              onClick={() => onRenameProject(project)}
              aria-label={`Rename ${project.name}`}
            >
              <Pencil aria-hidden="true" />
            </Button>
          ) : null}
          {onDeleteProject ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="text-copy-muted hover:text-state-error"
              onClick={() => onDeleteProject(project)}
              aria-label={`Delete ${project.name}`}
            >
              <Trash2 aria-hidden="true" />
            </Button>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

export function ProjectSidebar({
  isOpen,
  onClose,
  ownedProjects,
  sharedProjects,
  activeProjectId,
  onNewProject,
  onRenameProject,
  onDeleteProject,
}: ProjectSidebarProps) {
  return (
    <>
      {isOpen ? (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="absolute inset-0 z-30 bg-background/60 backdrop-blur-sm md:hidden"
        />
      ) : null}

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
            {ownedProjects.length > 0 ? (
              <ul className="flex flex-col gap-1">
                {ownedProjects.map((project) => (
                  <ProjectItem
                    key={project.id}
                    project={project}
                    isActive={project.id === activeProjectId}
                    onRenameProject={onRenameProject}
                    onDeleteProject={onDeleteProject}
                  />
                ))}
              </ul>
            ) : (
              <EmptyProjects
                icon={FolderOpen}
                title="No projects yet"
                description="Create a project to start designing."
              />
            )}
          </TabsContent>

          <TabsContent
            value="shared"
            className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-4"
          >
            {sharedProjects.length > 0 ? (
              <ul className="flex flex-col gap-1">
                {sharedProjects.map((project) => (
                  <ProjectItem
                    key={project.id}
                    project={project}
                    isActive={project.id === activeProjectId}
                  />
                ))}
              </ul>
            ) : (
              <EmptyProjects
                icon={Users}
                title="No shared projects"
                description="Projects shared with you will appear here."
              />
            )}
          </TabsContent>
        </Tabs>

        <div className="shrink-0 border-t border-surface-border p-4">
          <Button
            type="button"
            size="lg"
            className="w-full"
            onClick={onNewProject}
          >
            <Plus data-icon="inline-start" aria-hidden="true" />
            New project
          </Button>
        </div>
      </aside>
    </>
  );
}
