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
import { useCallback, useEffect, useRef, useState } from "react";

import { CanvasNodeShapeVisual } from "@/components/editor/canvas-node-shape";
import { Button } from "@/components/ui/button";
import {
  createShapeDragPayload,
  SHAPE_DEFAULT_SIZES,
  SHAPE_DRAG_MIME_TYPE,
  SHAPE_LABELS,
} from "@/lib/canvas-shapes";
import {
  DEFAULT_NODE_COLOR,
  NODE_COLORS,
  NODE_SHAPES,
  type CanvasNodeShape,
} from "@/types/canvas";

const SHAPE_ICONS: Record<CanvasNodeShape, LucideIcon> = {
  rectangle: RectangleHorizontal,
  diamond: Diamond,
  circle: Circle,
  pill: Pill,
  cylinder: Cylinder,
  hexagon: Hexagon,
};

/** 1x1 transparent GIF that replaces the browser's default drag image. */
const TRANSPARENT_DRAG_IMAGE =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

const PREVIEW_COLOR = NODE_COLORS[DEFAULT_NODE_COLOR];

interface PreviewPosition {
  x: number;
  y: number;
}

interface ShapeDragPreviewState {
  shape: CanvasNodeShape;
  position: PreviewPosition;
}

export function ShapePanel() {
  const [dragPreview, setDragPreview] = useState<ShapeDragPreviewState | null>(
    null
  );
  const previewRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!dragPreview) {
      return;
    }

    // Moving the mounted ghost directly avoids re-rendering the toolbar on
    // every drag event.
    const movePreview = (event: globalThis.DragEvent) => {
      if (previewRef.current) {
        previewRef.current.style.transform = previewTransform({
          x: event.clientX,
          y: event.clientY,
        });
      }
    };
    const hidePreview = () => setDragPreview(null);

    // `drag` follows the pointer; drop and dragend cover both outcomes.
    document.addEventListener("drag", movePreview);
    document.addEventListener("drop", hidePreview);
    document.addEventListener("dragend", hidePreview);

    return () => {
      document.removeEventListener("drag", movePreview);
      document.removeEventListener("drop", hidePreview);
      document.removeEventListener("dragend", hidePreview);
    };
  }, [dragPreview]);

  const handleDragStart = useCallback(
    (event: DragEvent<HTMLButtonElement>, shape: CanvasNodeShape) => {
      event.dataTransfer.setData(
        SHAPE_DRAG_MIME_TYPE,
        JSON.stringify(createShapeDragPayload(shape))
      );
      event.dataTransfer.effectAllowed = "copy";
      event.dataTransfer.setDragImage(createTransparentDragImage(), 0, 0);

      setDragPreview({
        shape,
        position: { x: event.clientX, y: event.clientY },
      });
    },
    []
  );

  return (
    <>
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

      {dragPreview ? (
        <div
          ref={previewRef}
          aria-hidden="true"
          data-shape-drag-preview={dragPreview.shape}
          className="pointer-events-none fixed top-0 left-0 z-50 opacity-70"
          style={{
            width: SHAPE_DEFAULT_SIZES[dragPreview.shape].width,
            height: SHAPE_DEFAULT_SIZES[dragPreview.shape].height,
            transform: previewTransform(dragPreview.position),
          }}
        >
          <CanvasNodeShapeVisual
            shape={dragPreview.shape}
            color={PREVIEW_COLOR}
          />
        </div>
      ) : null}
    </>
  );
}

function previewTransform({ x, y }: PreviewPosition) {
  return `translate3d(${x}px, ${y}px, 0)`;
}

function createTransparentDragImage() {
  const image = new Image();
  image.src = TRANSPARENT_DRAG_IMAGE;
  return image;
}
