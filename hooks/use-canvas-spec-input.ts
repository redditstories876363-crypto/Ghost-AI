"use client";

import { useLiveblocksFlow } from "@liveblocks/react-flow";
import { useMemo } from "react";

import type { SpecEdge, SpecNode } from "@/lib/spec-input";
import {
  DEFAULT_NODE_COLOR,
  type CanvasEdge,
  type CanvasNode,
} from "@/types/canvas";

const INITIAL_NODES: CanvasNode[] = [];
const INITIAL_EDGES: CanvasEdge[] = [];

export interface CanvasSpecInput {
  /** Canvas nodes reduced to the fields the spec request accepts. */
  nodes: SpecNode[];
  /** Canvas edges reduced to the fields the spec request accepts. */
  edges: SpecEdge[];
  /** True until the room's Storage has loaded. */
  isLoading: boolean;
}

/**
 * Reads the shared canvas graph for spec generation. The sidebar lives inside
 * the workspace-level room provider, so this is the same Storage the canvas
 * renders — no separate copy of the diagram is kept.
 */
export function useCanvasSpecInput(): CanvasSpecInput {
  const { nodes, edges, isLoading } = useLiveblocksFlow<CanvasNode, CanvasEdge>({
    nodes: { initial: INITIAL_NODES },
    edges: { initial: INITIAL_EDGES },
  });

  const specNodes = useMemo(() => (nodes ?? []).map(toSpecNode), [nodes]);
  const specEdges = useMemo(() => (edges ?? []).map(toSpecEdge), [edges]);

  return { nodes: specNodes, edges: specEdges, isLoading };
}

function toSpecNode(node: CanvasNode): SpecNode {
  const x = toFiniteNumber(node.position.x) ?? 0;
  const y = toFiniteNumber(node.position.y) ?? 0;

  return {
    id: node.id,
    position: { x, y },
    data: {
      label: node.data.label ?? "",
      color: node.data.color ?? DEFAULT_NODE_COLOR,
      shape: node.data.shape ?? "rectangle",
    },
    width: toPositiveNumber(node.width),
    height: toPositiveNumber(node.height),
    style: toStyleSize(node.style),
  };
}

function toSpecEdge(edge: CanvasEdge): SpecEdge {
  return {
    id: edge.id,
    source: edge.source,
    target: edge.target,
    data: { label: edge.data?.label ?? "" },
  };
}

function toStyleSize(style: CanvasNode["style"]): SpecNode["style"] {
  if (!style) {
    return undefined;
  }

  const width = toPositiveNumber(style.width);
  const height = toPositiveNumber(style.height);

  if (width === undefined && height === undefined) {
    return undefined;
  }

  return { width, height };
}

function toFiniteNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : undefined;
}

function toPositiveNumber(value: unknown): number | undefined {
  const number = toFiniteNumber(value);

  return number !== undefined && number > 0 ? number : undefined;
}
