"use client";

import type { NodeProps } from "@xyflow/react";

import { NODE_COLORS, type CanvasNode } from "@/types/canvas";

/**
 * Placeholder canvas node: every shape renders as a bordered rectangle until
 * shape-specific visuals land.
 */
export function CanvasNodeRenderer({ data }: NodeProps<CanvasNode>) {
  const color = NODE_COLORS[data.color];

  return (
    <div
      className="flex h-full w-full items-center justify-center rounded-xl border px-3 text-center text-sm font-medium"
      style={{
        backgroundColor: color.fill,
        borderColor: color.text,
        color: color.text,
      }}
    >
      {data.label}
    </div>
  );
}
