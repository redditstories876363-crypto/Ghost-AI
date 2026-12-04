import type { Edge, Node } from "@xyflow/react";

export interface NodeColor {
  fill: string;
  text: string;
}

/** Node fill and text pairs tuned for the dark canvas. */
export const NODE_COLORS = {
  neutral: { fill: "#1F1F1F", text: "#EDEDED" },
  blue: { fill: "#10233D", text: "#52A8FF" },
  purple: { fill: "#2E1938", text: "#BF7AF0" },
  orange: { fill: "#331B00", text: "#FF990A" },
  red: { fill: "#3C1618", text: "#FF6166" },
  pink: { fill: "#3A1726", text: "#F75F8F" },
  green: { fill: "#0F2E18", text: "#62C073" },
  teal: { fill: "#062822", text: "#0AC7B4" },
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

export type CanvasNode = Node<CanvasNodeData, "canvasNode">;

export type CanvasEdge = Edge<Record<string, unknown>, "canvasEdge">;
