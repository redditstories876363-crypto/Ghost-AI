import type { Liveblocks } from "@liveblocks/node";
import { logger } from "@trigger.dev/sdk";

import {
  DEFAULT_NODE_COLOR,
  isCanvasNodeColor,
  type CanvasNodeColor,
  type CanvasNodeShape,
} from "../../lib/canvas-schema";
import {
  isCanvasNodeShape,
  SHAPE_DEFAULT_SIZES,
} from "../../lib/canvas-shapes";

import { describeError } from "./design-agent-errors";

export interface CanvasPromptNode {
  id: string;
  label: string;
  shape: CanvasNodeShape;
  color: CanvasNodeColor;
  position: { x: number; y: number };
  size: { width: number; height: number };
}

export interface CanvasPromptEdge {
  id: string;
  source: string;
  target: string;
  label: string;
}

export interface CanvasPromptState {
  nodes: CanvasPromptNode[];
  edges: CanvasPromptEdge[];
}

/** Keeps the prompt bounded even when a room has grown very large. */
const MAX_CONTEXT_NODES = 80;
const MAX_CONTEXT_EDGES = 120;
const MAX_CONTEXT_LABEL_LENGTH = 80;

/**
 * Reads the live canvas out of Liveblocks Storage for the model. A room with
 * no storage yet is a valid empty canvas, so read failures degrade to empty
 * rather than failing the run.
 */
export async function loadCanvasState(
  client: Liveblocks,
  roomId: string
): Promise<CanvasPromptState> {
  try {
    const storage = await client.getStorageDocument(roomId, "json");

    return readCanvasState(storage);
  } catch (error) {
    logger.warn(
      "Could not read the room canvas; generating from an empty state.",
      { roomId, error: describeError(error) }
    );

    return { nodes: [], edges: [] };
  }
}

/** Narrows the untyped Storage document into the fields the agent needs. */
export function readCanvasState(storage: unknown): CanvasPromptState {
  const root = asRecord(storage);
  const flow = asRecord(root?.flow);
  const nodeMap = asRecord(flow?.nodes) ?? {};
  const edgeMap = asRecord(flow?.edges) ?? {};

  const nodes = Object.values(nodeMap)
    .flatMap(readNode)
    .slice(0, MAX_CONTEXT_NODES);
  const edges = Object.values(edgeMap)
    .flatMap(readEdge)
    .slice(0, MAX_CONTEXT_EDGES);

  return { nodes, edges };
}

function readNode(value: unknown): CanvasPromptNode[] {
  const node = asRecord(value);
  const data = asRecord(node?.data);
  const position = asRecord(node?.position);
  const id = readString(node?.id);
  const shape = data?.shape;

  if (
    !id ||
    !isCanvasNodeShape(shape) ||
    !isFiniteNumber(position?.x) ||
    !isFiniteNumber(position?.y)
  ) {
    return [];
  }

  const fallback = SHAPE_DEFAULT_SIZES[shape];
  const style = asRecord(node?.style);
  const color = isCanvasNodeColor(data?.color)
    ? data.color
    : DEFAULT_NODE_COLOR;

  return [
    {
      id,
      label: readLabel(data?.label),
      shape,
      color,
      position: { x: position.x, y: position.y },
      size: {
        width:
          readPositiveNumber(node?.width) ??
          readPositiveNumber(style?.width) ??
          fallback.width,
        height:
          readPositiveNumber(node?.height) ??
          readPositiveNumber(style?.height) ??
          fallback.height,
      },
    },
  ];
}

function readEdge(value: unknown): CanvasPromptEdge[] {
  const edge = asRecord(value);
  const data = asRecord(edge?.data);
  const id = readString(edge?.id);
  const source = readString(edge?.source);
  const target = readString(edge?.target);

  if (!id || !source || !target) {
    return [];
  }

  return [{ id, source, target, label: readLabel(data?.label) }];
}

function readLabel(value: unknown): string {
  return typeof value === "string"
    ? value.slice(0, MAX_CONTEXT_LABEL_LENGTH)
    : "";
}

function readString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function readPositiveNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? value
    : null;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}
