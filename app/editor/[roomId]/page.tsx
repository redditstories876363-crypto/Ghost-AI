import { AccessDenied } from "@/components/editor/access-denied";
import { EditorWorkspace } from "@/components/editor/editor-workspace";
import { WorkspaceCanvas } from "@/components/editor/workspace-canvas";
import { getEditorProjects } from "@/lib/editor-projects";
import { getProjectAccess } from "@/lib/project-access";

// Access must be verified before any workspace UI renders, so this route is
// allowed to block navigation instead of prerendering an instant shell.
export const instant = false;

export default async function ProjectWorkspacePage({
  params,
}: PageProps<"/editor/[roomId]">) {
  const { roomId } = await params;

  const [project, { ownedProjects, sharedProjects }] = await Promise.all([
    getProjectAccess(roomId),
    getEditorProjects(),
  ]);

  if (!project) {
    return <AccessDenied />;
  }

  return (
    <EditorWorkspace
      ownedProjects={ownedProjects}
      sharedProjects={sharedProjects}
      activeProject={{ id: project.id, name: project.name }}
    >
      <WorkspaceCanvas />
    </EditorWorkspace>
  );
}
