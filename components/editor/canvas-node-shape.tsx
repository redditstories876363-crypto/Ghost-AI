"use client";

import { cn } from "@/lib/utils";
import type { CanvasNodeShape, NodeColor } from "@/types/canvas";

interface CanvasNodeShapeVisualProps {
  shape: CanvasNodeShape;
  color: NodeColor;
  selected?: boolean;
}

type CssShape = "rectangle" | "pill" | "circle";

const CSS_SHAPE_CLASSES: Record<CssShape, string> = {
  rectangle: "rounded-lg",
  pill: "rounded-full",
  circle: "rounded-full",
};

/** Outline points in a 0-100 viewBox; the stroke is inset so it is not clipped. */
const SVG_POLYGON_POINTS: Record<"diamond" | "hexagon", string> = {
  diamond: "50,1 99,50 50,99 1,50",
  hexagon: "1,50 26,1 74,1 99,50 74,99 26,99",
};

/**
 * Shape layer for canvas nodes. CSS shapes paint their own border, while
 * diamond/hexagon/cylinder are stretched SVGs so the outline follows the node
 * size stored by React Flow. The layer fills its parent in both cases.
 */
export function CanvasNodeShapeVisual({
  shape,
  color,
  selected = false,
}: CanvasNodeShapeVisualProps) {
  const strokeColor = selected
    ? color.text
    : `color-mix(in srgb, ${color.text} 40%, transparent)`;

  if (isCssShape(shape)) {
    return (
      <div
        className={cn("h-full w-full border", CSS_SHAPE_CLASSES[shape])}
        style={{ backgroundColor: color.fill, borderColor: strokeColor }}
      />
    );
  }

  const outline = {
    fill: color.fill,
    stroke: strokeColor,
    strokeWidth: 1,
    strokeLinejoin: "round" as const,
    // Keeps the outline 1px while the path stretches with the node box.
    vectorEffect: "non-scaling-stroke" as const,
  };

  return (
    <svg
      className="h-full w-full"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      {shape === "cylinder" ? (
        <>
          <path d="M1 15V85a49 14 0 0 0 98 0V15Z" {...outline} />
          <ellipse cx="50" cy="15" rx="49" ry="14" {...outline} />
        </>
      ) : (
        <polygon points={SVG_POLYGON_POINTS[shape]} {...outline} />
      )}
    </svg>
  );
}

function isCssShape(shape: CanvasNodeShape): shape is CssShape {
  return shape === "rectangle" || shape === "pill" || shape === "circle";
}
