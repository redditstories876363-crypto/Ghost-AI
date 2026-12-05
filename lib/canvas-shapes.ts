import {
  NODE_SHAPES,
  type CanvasNodeDragPayload,
  type CanvasNodeShape,
  type CanvasNodeSize,
} from "@/lib/canvas-schema";

/** Marks a drag as a canvas shape so external drops can be ignored. */
export const SHAPE_DRAG_MIME_TYPE = "application/x-ghost-ai-shape";

/** Default rendered size for each shape; diamonds get extra room for labels. */
export const SHAPE_DEFAULT_SIZES: Record<CanvasNodeShape, CanvasNodeSize> = {
  rectangle: { width: 160, height: 88 },
  diamond: { width: 144, height: 144 },
  circle: { width: 96, height: 96 },
  pill: { width: 160, height: 64 },
  cylinder: { width: 120, height: 96 },
  hexagon: { width: 148, height: 128 },
};

/** Smallest box a node can be resized to, keeping its label area usable. */
export const MIN_CANVAS_NODE_SIZE: CanvasNodeSize = { width: 80, height: 48 };

export const SHAPE_LABELS: Record<CanvasNodeShape, string> = {
  rectangle: "Rectangle",
  diamond: "Diamond",
  circle: "Circle",
  pill: "Pill",
  cylinder: "Cylinder",
  hexagon: "Hexagon",
};

export function isCanvasNodeShape(value: unknown): value is CanvasNodeShape {
  return (
    typeof value === "string" &&
    (NODE_SHAPES as readonly string[]).includes(value)
  );
}

export function createShapeDragPayload(
  shape: CanvasNodeShape
): CanvasNodeDragPayload {
  return { shape, size: SHAPE_DEFAULT_SIZES[shape] };
}

export function parseShapeDragPayload(
  raw: string
): CanvasNodeDragPayload | null {
  let value: unknown;

  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }

  if (typeof value !== "object" || value === null) {
    return null;
  }

  const { shape, size } = value as { shape?: unknown; size?: unknown };

  if (!isCanvasNodeShape(shape) || typeof size !== "object" || size === null) {
    return null;
  }

  const { width, height } = size as { width?: unknown; height?: unknown };

  if (!isPositiveNumber(width) || !isPositiveNumber(height)) {
    return null;
  }

  return { shape, size: { width, height } };
}

let nodeIdCounter = 0;

/** The counter keeps drops unique when several happen in the same millisecond. */
export function createCanvasNodeId(shape: CanvasNodeShape): string {
  nodeIdCounter += 1;
  return `${shape}-${Date.now()}-${nodeIdCounter}`;
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}
