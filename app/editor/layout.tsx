import { EditorWorkspace } from "@/components/editor/editor-workspace";
import { ProjectDialogsProvider } from "@/hooks/use-project-dialogs";

export default function EditorLayout({ children }: LayoutProps<"/editor">) {
  return (
    <ProjectDialogsProvider>
      <EditorWorkspace>{children}</EditorWorkspace>
    </ProjectDialogsProvider>
  );
}
