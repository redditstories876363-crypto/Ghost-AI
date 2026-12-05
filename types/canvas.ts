import { MarkerType, type Edge, type Node } from "@xyflow/react";

import {
  CANVAS_EDGE_COLOR,
  CANVAS_EDGE_TYPE,
  type CanvasEdgeData,
  type CanvasNodeData,
} from "@/lib/canvas-schema";

// The palette, shapes, and data contracts live in a framework-free module so
// Trigger.dev tasks can share them without pulling React Flow into the worker.
export * from "@/lib/canvas-schema";

export type CanvasNode = Node<CanvasNodeData, "canvasNode">;

/** Closed arrow marker shared by new edges and imported templates. */
export const CANVAS_EDGE_MARKER = {
  type: MarkerType.ArrowClosed,
  color: CANVAS_EDGE_COLOR,
} as const;

export type CanvasEdge = Edge<CanvasEdgeData, typeof CANVAS_EDGE_TYPE>;
