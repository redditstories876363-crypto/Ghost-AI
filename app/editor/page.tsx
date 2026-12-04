import { EditorHome } from "@/components/editor/editor-home";
import { EditorWorkspace } from "@/components/editor/editor-workspace";
import { getEditorProjects } from "@/lib/editor-projects";

// The sidebar lists are loaded per viewer, so this route intentionally blocks
// navigation instead of prerendering an instant shell.
export const instant = false;

export default async function EditorPage() {
  const { ownedProjects, sharedProjects } = await getEditorProjects();

  return (
    <EditorWorkspace
      ownedProjects={ownedProjects}
      sharedProjects={sharedProjects}
    >
      <EditorHome />
    </EditorWorkspace>
  );
}
