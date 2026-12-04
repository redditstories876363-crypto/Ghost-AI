"use client";

import {
  Circle,
  Cylinder,
  Diamond,
  Hexagon,
  Pill,
  RectangleHorizontal,
  type LucideIcon,
} from "lucide-react";
import type { DragEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  createShapeDragPayload,
  SHAPE_DRAG_MIME_TYPE,
  SHAPE_LABELS,
} from "@/lib/canvas-shapes";
import { NODE_SHAPES, type CanvasNodeShape } from "@/types/canvas";

const SHAPE_ICONS: Record<CanvasNodeShape, LucideIcon> = {
  rectangle: RectangleHorizontal,
  diamond: Diamond,
  circle: Circle,
  pill: Pill,
  cylinder: Cylinder,
  hexagon: Hexagon,
};

export function ShapePanel() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center px-4">
      <div
        role="toolbar"
        aria-label="Canvas shapes"
        aria-orientation="horizontal"
        className="pointer-events-auto flex items-center gap-1 rounded-full border border-surface-border bg-surface/95 p-1.5 shadow-2xl backdrop-blur-xl"
      >
        {NODE_SHAPES.map((shape) => {
          const Icon = SHAPE_ICONS[shape];
          const label = SHAPE_LABELS[shape];

          return (
            <Button
              key={shape}
              type="button"
              variant="ghost"
              size="icon"
              draggable
              aria-label={`Drag ${label} onto the canvas`}
              title={`Drag ${label} onto the canvas`}
              onDragStart={(event) => handleDragStart(event, shape)}
              className="cursor-grab rounded-full text-copy-secondary hover:text-copy-primary active:cursor-grabbing"
            >
              <Icon className="size-5" aria-hidden="true" />
            </Button>
          );
        })}
      </div>
    </div>
  );
}

function handleDragStart(
  event: DragEvent<HTMLButtonElement>,
  shape: CanvasNodeShape
) {
  event.dataTransfer.setData(
    SHAPE_DRAG_MIME_TYPE,
    JSON.stringify(createShapeDragPayload(shape))
  );
  event.dataTransfer.effectAllowed = "copy";
}
