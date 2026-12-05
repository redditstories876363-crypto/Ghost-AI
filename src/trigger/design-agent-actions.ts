import type { Liveblocks } from "@liveblocks/node";
import { mutateFlow } from "@liveblocks/react-flow/node";

import {
  CANVAS_EDGE_COLOR,
  CANVAS_EDGE_MARKER_TYPE,
  CANVAS_EDGE_TYPE,
  isCanvasNodeColor,
  type CanvasNodeColor,
  type CanvasNodeData,
  type CanvasNodeShape,
  type CanvasNodeSize,
} from "../../lib/canvas-schema";
import {
  isCanvasNodeShape,
  MIN_CANVAS_NODE_SIZE,
  SHAPE_DEFAULT_SIZES,
} from "../../lib/canvas-shapes";
import type { CanvasEdge, CanvasNode } from "../../types/canvas";

export const CANVAS_HANDLES = ["top", "right", "bottom", "left"] as const;

export type CanvasHandle = (typeof CANVAS_HANDLES)[number];

interface Point {
  x: number;
  y: number;
}

export interface AddNodeAction {
  action: "add_node";
  id: string;
  label: string;
  shape: CanvasNodeShape;
  color: CanvasNodeColor;
  position: Point;
  size?: CanvasNodeSize;
}

export interface MoveNodeAction {
  action: "move_node";
  id: string;
  position: Point;
}

export interface ResizeNodeAction {
  action: "resize_node";
  id: string;
  size: CanvasNodeSize;
}

export interface UpdateNodeDataAction {
  action: "update_node_data";
  id: string;
  label?: string;
  color?: CanvasNodeColor;
  shape?: CanvasNodeShape;
}

export interface DeleteNodeAction {
  action: "delete_node";
  id: string;
}

export interface AddEdgeAction {
  action: "add_edge";
  id: string;
  source: string;
  target: string;
  sourceHandle?: CanvasHandle;
  targetHandle?: CanvasHandle;
  label: string;
}

export interface DeleteEdgeAction {
  action: "delete_edge";
  id: string;
}

export type NodeDesignAction =
  | AddNodeAction
  | MoveNodeAction
  | ResizeNodeAction
  | UpdateNodeDataAction
  | DeleteNodeAction;

export type EdgeDesignAction = AddEdgeAction | DeleteEdgeAction;

export type DesignAction = NodeDesignAction | EdgeDesignAction;

export interface DesignPlan {
  summary: string;
  actions: DesignAction[];
}

export interface ParseDesignPlanResult {
  plan: DesignPlan;
  /** Actions the model proposed that failed validation and were ignored. */
  dropped: number;
}

export interface DesignStats {
  addedNodes: number;
  updatedNodes: number;
  removedNodes: number;
  addedEdges: number;
  removedEdges: number;
}

export interface ApplyDesignPlanOptions {
  client: Liveblocks;
  roomId: string;
  actions: DesignAction[];
}

const MAX_ACTIONS = 80;
const MAX_ID_LENGTH = 64;
const MAX_EXISTING_ID_LENGTH = 200;
const MAX_LABEL_LENGTH = 80;
const MAX_SUMMARY_LENGTH = 400;
const MAX_POSITION = 10_000;
const MAX_NODE_SIZE: CanvasNodeSize = { width: 400, height: 400 };
const NEW_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/;
const AI_EDGE_MARKER = {
  type: CANVAS_EDGE_MARKER_TYPE,
  color: CANVAS_EDGE_COLOR,
} as CanvasEdge["markerEnd"];

/**
 * Validates the model's output at the trust boundary. Invalid actions are
 * dropped instead of failing the whole plan, but if every proposed action is
 * invalid the caller receives zero actions and can report a real failure.
 */
export function parseDesignPlan(value: unknown): ParseDesignPlanResult {
  const record = asRecord(value);
  const rawActions = Array.isArray(record?.actions) ? record.actions : [];

  const actions = rawActions
    .slice(0, MAX_ACTIONS)
    .map(parseAction)
    .filter((action): action is DesignAction => action !== null);

  const summary = readText(record?.summary, MAX_SUMMARY_LENGTH);

  return {
    plan: {
      summary: summary ?? "Ghost AI finished updating the canvas.",
      actions,
    },
    dropped: rawActions.length - actions.length,
  };
}

/** Applies the validated plan through Liveblocks' existing flow utilities. */
export async function applyDesignPlan({
  client,
  roomId,
  actions,
}: ApplyDesignPlanOptions): Promise<DesignStats> {
  const stats: DesignStats = {
    addedNodes: 0,
    updatedNodes: 0,
    removedNodes: 0,
    addedEdges: 0,
    removedEdges: 0,
  };

  await mutateFlow<CanvasNode, CanvasEdge>({ client, roomId }, (flow) => {
    // Nodes are applied before edges, and node additions before mutations, so
    // a plan can reference a new node in any action order.
    const nodeActions = actions.filter(isNodeAction);
    const orderedNodeActions = [
      ...nodeActions.filter((action) => action.action === "add_node"),
      ...nodeActions.filter((action) => action.action !== "add_node"),
    ];

    for (const action of orderedNodeActions) {
      switch (action.action) {
        case "add_node": {
          if (flow.getNode(action.id)) {
            break;
          }

          flow.addNode(toCanvasNode(action));
          stats.addedNodes += 1;
          break;
        }
        case "move_node": {
          if (!flow.getNode(action.id)) {
            break;
          }

          flow.updateNode(action.id, { position: { ...action.position } });
          stats.updatedNodes += 1;
          break;
        }
        case "resize_node": {
          if (!flow.getNode(action.id)) {
            break;
          }

          const size = clampNodeSize(action.size);
          flow.updateNode(action.id, {
            width: size.width,
            height: size.height,
          });
          stats.updatedNodes += 1;
          break;
        }
        case "update_node_data": {
          if (!flow.getNode(action.id)) {
            break;
          }

          const data: Partial<CanvasNodeData> = {};

          if (action.label !== undefined) {
            data.label = action.label;
          }
          if (action.color !== undefined) {
            data.color = action.color;
          }
          if (action.shape !== undefined) {
            data.shape = action.shape;
          }

          flow.updateNodeData(action.id, data);
          stats.updatedNodes += 1;
          break;
        }
        case "delete_node": {
          if (!flow.getNode(action.id)) {
            break;
          }

          flow.removeNode(action.id);
          stats.removedNodes += 1;
          break;
        }
      }
    }

    for (const action of actions) {
      if (!isEdgeAction(action)) {
        continue;
      }

      switch (action.action) {
        case "add_edge": {
          const source = flow.getNode(action.source);
          const target = flow.getNode(action.target);

          if (!source || !target || flow.getEdge(action.id)) {
            break;
          }

          flow.addEdge(toCanvasEdge(action, pickHandles(source, target)));
          stats.addedEdges += 1;
          break;
        }
        case "delete_edge": {
          if (!flow.getEdge(action.id)) {
            break;
          }

          flow.removeEdge(action.id);
          stats.removedEdges += 1;
          break;
        }
      }
    }

    // A deleted node must not leave dangling edges behind.
    for (const edge of flow.edges) {
      if (!flow.getNode(edge.source) || !flow.getNode(edge.target)) {
        flow.removeEdge(edge.id);
        stats.removedEdges += 1;
      }
    }
  });

  return stats;
}

function isNodeAction(action: DesignAction): action is NodeDesignAction {
  return action.action !== "add_edge" && action.action !== "delete_edge";
}

function isEdgeAction(action: DesignAction): action is EdgeDesignAction {
  return action.action === "add_edge" || action.action === "delete_edge";
}

function parseAction(value: unknown): DesignAction | null {
  const action = asRecord(value);
  const actionType = action?.action;

  if (!action || typeof actionType !== "string") {
    return null;
  }

  switch (actionType) {
    case "add_node":
      return parseAddNode(action);
    case "move_node":
      return parseMoveNode(action);
    case "resize_node":
      return parseResizeNode(action);
    case "update_node_data":
      return parseUpdateNodeData(action);
    case "delete_node":
      return parseDeleteNode(action);
    case "add_edge":
      return parseAddEdge(action);
    case "delete_edge":
      return parseDeleteEdge(action);
    default:
      return null;
  }
}

function parseAddNode(action: Record<string, unknown>): AddNodeAction | null {
  const id = readNewId(action.id);
  const label = readRequiredLabel(action.label);
  const shape = action.shape;
  const color = action.color;
  const position = readPosition(action.position);

  if (
    !id ||
    !label ||
    !isCanvasNodeShape(shape) ||
    !isCanvasNodeColor(color) ||
    !position
  ) {
    return null;
  }

  const size =
    action.size === undefined ? undefined : readSize(action.size);

  if (action.size !== undefined && !size) {
    return null;
  }

  return {
    action: "add_node",
    id,
    label,
    shape,
    color,
    position,
    ...(size ? { size } : {}),
  };
}

function parseMoveNode(
  action: Record<string, unknown>
): MoveNodeAction | null {
  const id = readExistingId(action.id);
  const position = readPosition(action.position);

  if (!id || !position) {
    return null;
  }

  return { action: "move_node", id, position };
}

function parseResizeNode(
  action: Record<string, unknown>
): ResizeNodeAction | null {
  const id = readExistingId(action.id);
  const size = readSize(action.size);

  if (!id || !size) {
    return null;
  }

  return { action: "resize_node", id, size };
}

function parseUpdateNodeData(
  action: Record<string, unknown>
): UpdateNodeDataAction | null {
  const id = readExistingId(action.id);

  if (!id) {
    return null;
  }

  const label = readText(action.label, MAX_LABEL_LENGTH);
  const color = isCanvasNodeColor(action.color) ? action.color : undefined;
  const shape = isCanvasNodeShape(action.shape) ? action.shape : undefined;

  if (label === null && color === undefined && shape === undefined) {
    return null;
  }

  return {
    action: "update_node_data",
    id,
    ...(label !== null ? { label } : {}),
    ...(color !== undefined ? { color } : {}),
    ...(shape !== undefined ? { shape } : {}),
  };
}

function parseDeleteNode(
  action: Record<string, unknown>
): DeleteNodeAction | null {
  const id = readExistingId(action.id);

  return id ? { action: "delete_node", id } : null;
}

function parseAddEdge(action: Record<string, unknown>): AddEdgeAction | null {
  const id = readNewId(action.id);
  const source = readExistingId(action.source);
  const target = readExistingId(action.target);
  const sourceHandle = readHandle(action.sourceHandle);
  const targetHandle = readHandle(action.targetHandle);

  if (!id || !source || !target || sourceHandle === null || targetHandle === null) {
    return null;
  }

  return {
    action: "add_edge",
    id,
    source,
    target,
    label: readText(action.label, MAX_LABEL_LENGTH) ?? "",
    ...(sourceHandle ? { sourceHandle } : {}),
    ...(targetHandle ? { targetHandle } : {}),
  };
}

function parseDeleteEdge(
  action: Record<string, unknown>
): DeleteEdgeAction | null {
  const id = readExistingId(action.id);

  return id ? { action: "delete_edge", id } : null;
}

function toCanvasNode(action: AddNodeAction): CanvasNode {
  const size = clampNodeSize(
    action.size ?? SHAPE_DEFAULT_SIZES[action.shape]
  );

  return {
    id: action.id,
    type: "canvasNode",
    position: { ...action.position },
    width: size.width,
    height: size.height,
    data: {
      label: action.label,
      color: action.color,
      shape: action.shape,
    },
  };
}

function toCanvasEdge(
  action: AddEdgeAction,
  handles: { sourceHandle: CanvasHandle; targetHandle: CanvasHandle }
): CanvasEdge {
  return {
    id: action.id,
    type: CANVAS_EDGE_TYPE,
    source: action.source,
    target: action.target,
    sourceHandle: handles.sourceHandle,
    targetHandle: handles.targetHandle,
    markerEnd: AI_EDGE_MARKER,
    data: { label: action.label },
  };
}

/** Picks the handle pair that gives short, readable edge routes. */
function pickHandles(
  source: CanvasNode,
  target: CanvasNode
): { sourceHandle: CanvasHandle; targetHandle: CanvasHandle } {
  const sourceBox = nodeBox(source);
  const targetBox = nodeBox(target);
  const dx =
    targetBox.x + targetBox.width / 2 - (sourceBox.x + sourceBox.width / 2);
  const dy =
    targetBox.y + targetBox.height / 2 - (sourceBox.y + sourceBox.height / 2);

  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0
      ? { sourceHandle: "right", targetHandle: "left" }
      : { sourceHandle: "left", targetHandle: "right" };
  }

  return dy >= 0
    ? { sourceHandle: "bottom", targetHandle: "top" }
    : { sourceHandle: "top", targetHandle: "bottom" };
}

function nodeBox(node: CanvasNode) {
  const fallback = SHAPE_DEFAULT_SIZES[node.data.shape];

  return {
    x: node.position.x,
    y: node.position.y,
    width: readNumber(node.width) ?? fallback.width,
    height: readNumber(node.height) ?? fallback.height,
  };
}

function clampNodeSize(size: CanvasNodeSize): CanvasNodeSize {
  return {
    width: clamp(
      Math.round(size.width),
      MIN_CANVAS_NODE_SIZE.width,
      MAX_NODE_SIZE.width
    ),
    height: clamp(
      Math.round(size.height),
      MIN_CANVAS_NODE_SIZE.height,
      MAX_NODE_SIZE.height
    ),
  };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function readNewId(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const id = value.trim();

  return id.length <= MAX_ID_LENGTH && NEW_ID_PATTERN.test(id) ? id : null;
}

function readExistingId(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const id = value.trim();

  return id.length > 0 && id.length <= MAX_EXISTING_ID_LENGTH ? id : null;
}

function readRequiredLabel(value: unknown): string | null {
  const label = readText(value, MAX_LABEL_LENGTH);

  return label && label.length > 0 ? label : null;
}

function readText(value: unknown, maxLength: number): string | null {
  if (typeof value !== "string") {
    return null;
  }

  return value.trim().slice(0, maxLength);
}

function readPosition(value: unknown): Point | null {
  const position = asRecord(value);

  if (
    !position ||
    typeof position.x !== "number" ||
    !Number.isFinite(position.x) ||
    typeof position.y !== "number" ||
    !Number.isFinite(position.y)
  ) {
    return null;
  }

  return {
    x: clamp(Math.round(position.x), -MAX_POSITION, MAX_POSITION),
    y: clamp(Math.round(position.y), -MAX_POSITION, MAX_POSITION),
  };
}

function readSize(value: unknown): CanvasNodeSize | null {
  const size = asRecord(value);

  if (
    !size ||
    typeof size.width !== "number" ||
    !Number.isFinite(size.width) ||
    typeof size.height !== "number" ||
    !Number.isFinite(size.height) ||
    size.width <= 0 ||
    size.height <= 0
  ) {
    return null;
  }

  return clampNodeSize({ width: size.width, height: size.height });
}

function readHandle(value: unknown): CanvasHandle | undefined | null {
  if (value === undefined || value === null) {
    return undefined;
  }

  return typeof value === "string" &&
    (CANVAS_HANDLES as readonly string[]).includes(value)
    ? (value as CanvasHandle)
    : null;
}

function readNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : null;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}
