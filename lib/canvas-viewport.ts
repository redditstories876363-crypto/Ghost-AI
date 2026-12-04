import type { Edge, Node, ReactFlowInstance } from "@xyflow/react";

/** Animation length shared by every programmatic viewport move. */
export const CANVAS_ZOOM_DURATION = 200;

type ZoomInstance = Pick<ReactFlowInstance, "zoomIn" | "zoomOut">;

type FitViewInstance<N extends Node, E extends Edge> = Pick<
  ReactFlowInstance<N, E>,
  "fitView"
>;

export function zoomCanvasIn(reactFlow: ZoomInstance) {
  void reactFlow.zoomIn({ duration: CANVAS_ZOOM_DURATION });
}

export function zoomCanvasOut(reactFlow: ZoomInstance) {
  void reactFlow.zoomOut({ duration: CANVAS_ZOOM_DURATION });
}

export function fitCanvasView<N extends Node, E extends Edge>(
  reactFlow: FitViewInstance<N, E>
) {
  void reactFlow.fitView({ duration: CANVAS_ZOOM_DURATION });
}
