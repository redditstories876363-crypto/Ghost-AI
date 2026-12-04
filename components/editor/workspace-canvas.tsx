import { CanvasRoom } from "@/components/editor/canvas-room";

interface WorkspaceCanvasProps {
  roomId: string;
}

export function WorkspaceCanvas({ roomId }: WorkspaceCanvasProps) {
  return <CanvasRoom key={roomId} roomId={roomId} />;
}
