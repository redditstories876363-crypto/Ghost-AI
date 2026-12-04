"use client";

import { NodeToolbar, Position, useReactFlow } from "@xyflow/react";
import { Check } from "lucide-react";
import { useCallback, useState } from "react";

import {
  NODE_COLORS,
  type CanvasEdge,
  type CanvasNode,
  type CanvasNodeColor,
  type NodeColor,
} from "@/types/canvas";

/** Keeps the toolbar just clear of the node's top edge. */
const TOOLBAR_OFFSET = 12;

const COLOR_OPTIONS = Object.entries(NODE_COLORS) as [
  CanvasNodeColor,
  NodeColor,
][];

interface CanvasNodeColorToolbarProps {
  nodeId: string;
  color: CanvasNodeColor;
}

export function CanvasNodeColorToolbar({
  nodeId,
  color,
}: CanvasNodeColorToolbarProps) {
  const { updateNodeData } = useReactFlow<CanvasNode, CanvasEdge>();
  const [hoveredColor, setHoveredColor] = useState<CanvasNodeColor | null>(null);

  const handleSelect = useCallback(
    (nextColor: CanvasNodeColor) => {
      if (nextColor === color) {
        return;
      }

      // Both fill and text resolve from this key, so one update restyles the node.
      updateNodeData(nodeId, { color: nextColor });
    },
    [color, nodeId, updateNodeData]
  );

  return (
    <NodeToolbar
      nodeId={nodeId}
      position={Position.Top}
      offset={TOOLBAR_OFFSET}
      className="nodrag nopan"
    >
      <div
        role="toolbar"
        aria-label="Node color"
        aria-orientation="horizontal"
        data-node-color-toolbar
        className="flex items-center gap-1.5 rounded-xl border border-surface-border bg-surface/95 px-1.5 py-1 shadow-xl backdrop-blur-xl"
        onPointerDown={(event) => event.stopPropagation()}
      >
        {COLOR_OPTIONS.map(([key, palette]) => {
          const isActive = key === color;
          const isHovered = key === hoveredColor;
          const textMix = `color-mix(in srgb, ${palette.text} 55%, transparent)`;
          const shadows: string[] = [];

          if (isHovered) {
            // Tight glow from the paired text color, not a broad halo.
            shadows.push(`0 0 5px ${textMix}`);
          }
          if (isActive) {
            shadows.push(
              "0 0 0 2px var(--bg-surface)",
              `0 0 0 3px ${palette.text}`
            );
          }

          return (
            <button
              key={key}
              type="button"
              title={palette.label}
              aria-label={`Set node color to ${palette.label}`}
              aria-pressed={isActive}
              onClick={() => handleSelect(key)}
              onPointerEnter={() => setHoveredColor(key)}
              onPointerLeave={() =>
                setHoveredColor((current) => (current === key ? null : current))
              }
              className="flex size-5 cursor-pointer items-center justify-center rounded-full border transition duration-150 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand data-[active=true]:scale-110"
              data-active={isActive}
              style={{
                backgroundColor: palette.fill,
                borderColor: isActive
                  ? palette.text
                  : `color-mix(in srgb, ${palette.text} 35%, transparent)`,
                boxShadow: shadows.length > 0 ? shadows.join(", ") : undefined,
              }}
            >
              {isActive ? (
                <Check
                  className="size-3"
                  strokeWidth={3}
                  aria-hidden="true"
                  style={{ color: palette.text }}
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: textMix }}
                />
              )}
            </button>
          );
        })}
      </div>
    </NodeToolbar>
  );
}
