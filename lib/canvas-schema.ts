/**
 * Framework-free canvas schema shared by the UI and the Trigger.dev worker.
 * Keeping these values out of `types/canvas.ts` means server-side AI code
 * never has to import React Flow (which is browser-oriented) at runtime.
 */

export interface NodeColor {
  /** Palette name used to label the swatch in the node color toolbar. */
  label: string;
  fill: string;
  text: string;
}

/** Node fill and text pairs tuned for the dark canvas. */
export const NODE_COLORS = {
  neutral: { label: "Neutral", fill: "#1F1F1F", text: "#EDEDED" },
  blue: { label: "Blue", fill: "#10233D", text: "#52A8FF" },
  purple: { label: "Purple", fill: "#2E1938", text: "#BF7AF0" },
  orange: { label: "Orange", fill: "#331B00", text: "#FF990A" },
  red: { label: "Red", fill: "#3C1618", text: "#FF6166" },
  pink: { label: "Pink", fill: "#3A1726", text: "#F75F8F" },
  green: { label: "Green", fill: "#0F2E18", text: "#62C073" },
  teal: { label: "Teal", fill: "#062822", text: "#0AC7B4" },
} as const satisfies Record<string, NodeColor>;

export type CanvasNodeColor = keyof typeof NODE_COLORS;

/** Neutral dark fill, matching the default node style in the UI context. */
export const DEFAULT_NODE_COLOR: CanvasNodeColor = "neutral";

export const NODE_SHAPES = [
  "rectangle",
  "diamond",
  "circle",
  "pill",
  "cylinder",
  "hexagon",
] as const;

export type CanvasNodeShape = (typeof NODE_SHAPES)[number];

export interface CanvasNodeData extends Record<string, unknown> {
  label: string;
  color: CanvasNodeColor;
  shape: CanvasNodeShape;
}

export interface CanvasNodeSize {
  width: number;
  height: number;
}

/** Data attached to the drag event when a shape leaves the shape panel. */
export interface CanvasNodeDragPayload {
  shape: CanvasNodeShape;
  size: CanvasNodeSize;
}

export const CANVAS_EDGE_TYPE = "canvasEdge";

/** Edge stroke and arrowhead color, matching the edge style in the UI context. */
export const CANVAS_EDGE_COLOR = "#f8fafc";

/** React Flow serializes this closed-arrow marker into stored edges. */
export const CANVAS_EDGE_MARKER_TYPE = "arrowclosed";

export interface CanvasEdgeData extends Record<string, unknown> {
  label: string;
}

export function isCanvasNodeColor(value: unknown): value is CanvasNodeColor {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(NODE_COLORS, value)
  );
}
