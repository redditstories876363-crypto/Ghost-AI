import {
  CANVAS_EDGE_TYPE,
  NODE_COLORS,
  NODE_SHAPES,
  type CanvasEdge,
  type CanvasEdgeData,
  type CanvasNode,
  type CanvasNodeColor,
  type CanvasNodeData,
  type CanvasNodeShape,
} from "@/types/canvas";

/** Upper bounds keep a malformed client payload from filling blob storage. */
export const MAX_CANVAS_NODES = 5000;
export const MAX_CANVAS_EDGES = 5000;

/**
 * The persisted canvas document. Only stable, meaningful fields are kept;
 * transient React Flow state (selection, dragging, hover, measurements) is
 * dropped so autosave writes happen only when the diagram actually changes.
 */
export interface CanvasSnapshot {
  nodes: CanvasNode[];
  edges: CanvasEdge[];
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isNodeColor(value: unknown): value is CanvasNodeColor {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(NODE_COLORS, value)
  );
}

function isNodeShape(value: unknown): value is CanvasNodeShape {
  return (
    typeof value === "string" &&
    (NODE_SHAPES as readonly string[]).includes(value)
  );
}

function parseNode(value: unknown): CanvasNode | null {
  if (!isRecord(value)) {
    return null;
  }

  const { id, position, data } = value;

  if (typeof id !== "string" || id.length === 0) {
    return null;
  }

  if (
    !isRecord(position) ||
    !isFiniteNumber(position.x) ||
    !isFiniteNumber(position.y)
  ) {
    return null;
  }

  if (!isRecord(data)) {
    return null;
  }

  const { label, color, shape } = data;

  if (
    typeof label !== "string" ||
    !isNodeColor(color) ||
    !isNodeShape(shape)
  ) {
    return null;
  }

  const nodeData: CanvasNodeData = { label, color, shape };
  const node: CanvasNode = {
    id,
    type: "canvasNode",
    position: { x: position.x, y: position.y },
    data: nodeData,
  };

  if (isFiniteNumber(value.width)) {
    node.width = value.width;
  }

  if (isFiniteNumber(value.height)) {
    node.height = value.height;
  }

  if (isRecord(value.style)) {
    const style: { width?: number; height?: number } = {};

    if (isFiniteNumber(value.style.width)) {
      style.width = value.style.width;
    }

    if (isFiniteNumber(value.style.height)) {
      style.height = value.style.height;
    }

    if (Object.keys(style).length > 0) {
      node.style = style;
    }
  }

  return node;
}

function parseEdge(value: unknown): CanvasEdge | null {
  if (!isRecord(value)) {
    return null;
  }

  const { id, source, target } = value;

  if (
    typeof id !== "string" ||
    id.length === 0 ||
    typeof source !== "string" ||
    source.length === 0 ||
    typeof target !== "string" ||
    target.length === 0
  ) {
    return null;
  }

  const edge: CanvasEdge = {
    id,
    source,
    target,
    type: CANVAS_EDGE_TYPE,
  };

  if (typeof value.sourceHandle === "string") {
    edge.sourceHandle = value.sourceHandle;
  } else if (value.sourceHandle === null) {
    edge.sourceHandle = null;
  }

  if (typeof value.targetHandle === "string") {
    edge.targetHandle = value.targetHandle;
  } else if (value.targetHandle === null) {
    edge.targetHandle = null;
  }

  if (isRecord(value.data) && typeof value.data.label === "string") {
    const data: CanvasEdgeData = { label: value.data.label };
    edge.data = data;
  }

  if (typeof value.markerEnd === "string" || isRecord(value.markerEnd)) {
    edge.markerEnd = value.markerEnd as CanvasEdge["markerEnd"];
  }

  return edge;
}

/**
 * Validates a canvas document at a trust boundary (request body or stored
 * blob). Returns `null` when any node or edge is malformed.
 */
export function parseCanvasSnapshot(value: unknown): CanvasSnapshot | null {
  if (!isRecord(value)) {
    return null;
  }

  const { nodes, edges } = value;

  if (!Array.isArray(nodes) || !Array.isArray(edges)) {
    return null;
  }

  if (nodes.length > MAX_CANVAS_NODES || edges.length > MAX_CANVAS_EDGES) {
    return null;
  }

  const parsedNodes: CanvasNode[] = [];

  for (const rawNode of nodes) {
    const node = parseNode(rawNode);

    if (!node) {
      return null;
    }

    parsedNodes.push(node);
  }

  const parsedEdges: CanvasEdge[] = [];

  for (const rawEdge of edges) {
    const edge = parseEdge(rawEdge);

    if (!edge) {
      return null;
    }

    parsedEdges.push(edge);
  }

  return { nodes: parsedNodes, edges: parsedEdges };
}

/** Produces the stable JSON-ready document written to blob storage. */
export function serializeCanvasSnapshot(
  nodes: CanvasNode[],
  edges: CanvasEdge[]
): CanvasSnapshot {
  return {
    nodes: nodes.map((node) => {
      const snapshot: CanvasNode = {
        id: node.id,
        type: "canvasNode",
        position: { x: node.position.x, y: node.position.y },
        data: {
          label: node.data.label,
          color: node.data.color,
          shape: node.data.shape,
        },
      };

      if (typeof node.width === "number") {
        snapshot.width = node.width;
      }

      if (typeof node.height === "number") {
        snapshot.height = node.height;
      }

      if (isRecord(node.style)) {
        const style: { width?: number; height?: number } = {};

        if (isFiniteNumber(node.style.width)) {
          style.width = node.style.width;
        }

        if (isFiniteNumber(node.style.height)) {
          style.height = node.style.height;
        }

        if (Object.keys(style).length > 0) {
          snapshot.style = style;
        }
      }

      return snapshot;
    }),
    edges: edges.map((edge) => {
      const snapshot: CanvasEdge = {
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: CANVAS_EDGE_TYPE,
      };

      if (typeof edge.sourceHandle === "string") {
        snapshot.sourceHandle = edge.sourceHandle;
      }

      if (typeof edge.targetHandle === "string") {
        snapshot.targetHandle = edge.targetHandle;
      }

      if (edge.data && typeof edge.data.label === "string") {
        snapshot.data = { label: edge.data.label };
      }

      if (edge.markerEnd !== undefined) {
        snapshot.markerEnd = edge.markerEnd;
      }

      return snapshot;
    }),
  };
}
