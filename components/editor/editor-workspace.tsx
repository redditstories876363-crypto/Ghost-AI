"use client";

import { useState, type ReactNode } from "react";

import { AiSidebar } from "@/components/editor/ai-sidebar";
import { EditorNavbar } from "@/components/editor/editor-navbar";
import { ProjectDialogs } from "@/components/editor/project-dialogs";
import { ProjectSidebar } from "@/components/editor/project-sidebar";
import { ShareDialog } from "@/components/editor/share-dialog";
import {
  ProjectDialogsProvider,
  useProjectDialogs,
} from "@/hooks/use-project-dialogs";
import {
  StarterTemplatesProvider,
  useStarterTemplates,
} from "@/hooks/use-starter-templates";
import type { ProjectRole, ProjectSummary } from "@/types/project";

interface ActiveProject {
  id: string;
  name: string;
  viewerRole: ProjectRole;
}

interface EditorWorkspaceProps {
  ownedProjects: ProjectSummary[];
  sharedProjects: ProjectSummary[];
  activeProject?: ActiveProject;
  children: ReactNode;
}

export function EditorWorkspace({
  ownedProjects,
  sharedProjects,
  activeProject,
  children,
}: EditorWorkspaceProps) {
  return (
    <ProjectDialogsProvider
      ownedProjects={ownedProjects}
      sharedProjects={sharedProjects}
    >
      <StarterTemplatesProvider>
        <WorkspaceChrome activeProject={activeProject}>
          {children}
        </WorkspaceChrome>
      </StarterTemplatesProvider>
    </ProjectDialogsProvider>
  );
}

function WorkspaceChrome({
  activeProject,
  children,
}: {
  activeProject?: ActiveProject;
  children: ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAiSidebarOpen, setIsAiSidebarOpen] = useState(false);
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const {
    ownedProjects,
    sharedProjects,
    openCreateDialog,
    openRenameDialog,
    openDeleteDialog,
  } = useProjectDialogs();
  const { openStarterTemplates } = useStarterTemplates();

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-base">
      <EditorNavbar
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
        projectName={activeProject?.name}
        onOpenShare={
          activeProject ? () => setIsShareDialogOpen(true) : undefined
        }
        onOpenStarterTemplates={
          activeProject ? openStarterTemplates : undefined
        }
        isAiSidebarOpen={isAiSidebarOpen}
        onToggleAiSidebar={
          activeProject
            ? () => setIsAiSidebarOpen((open) => !open)
            : undefined
        }
        showUserButton={!activeProject}
      />

      <div className="relative min-h-0 flex-1 overflow-hidden">
        <main className="h-full overflow-hidden">{children}</main>

        <ProjectSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          ownedProjects={ownedProjects}
          sharedProjects={sharedProjects}
          activeProjectId={activeProject?.id}
          onNewProject={openCreateDialog}
          onRenameProject={openRenameDialog}
          onDeleteProject={openDeleteDialog}
        />

        {activeProject ? (
          <AiSidebar
            isOpen={isAiSidebarOpen}
            onClose={() => setIsAiSidebarOpen(false)}
          />
        ) : null}

        {activeProject && isShareDialogOpen ? (
          <ShareDialog
            projectId={activeProject.id}
            viewerRole={activeProject.viewerRole}
            onClose={() => setIsShareDialogOpen(false)}
          />
        ) : null}

        <ProjectDialogs />
      </div>
    </div>
  );
}
