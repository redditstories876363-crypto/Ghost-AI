import { CanvasRoom } from "@/components/editor/canvas-room";

interface WorkspaceCanvasProps {
  projectId: string;
}

export function WorkspaceCanvas({ projectId }: WorkspaceCanvasProps) {
  return <CanvasRoom key={projectId} projectId={projectId} />;
}
