"use client";

import { Import } from "lucide-react";

import { DialogPattern } from "@/components/dialog-pattern";
import {
  CANVAS_TEMPLATES,
  type CanvasTemplate,
} from "@/components/editor/starter-templates";
import { Button } from "@/components/ui/button";
import { SHAPE_DEFAULT_SIZES } from "@/lib/canvas-shapes";
import {
  CANVAS_EDGE_COLOR,
  NODE_COLORS,
  type CanvasNode,
} from "@/types/canvas";

interface StarterTemplatesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (template: CanvasTemplate) => void;
}

/** Breathing room around the diagram so node outlines never touch the edge. */
const PREVIEW_PADDING = 28;

const PREVIEW_SHAPE_STROKE = 1;

export function StarterTemplatesModal({
  open,
  onOpenChange,
  onImport,
}: StarterTemplatesModalProps) {
  function handleImport(template: CanvasTemplate) {
    onImport(template);
    onOpenChange(false);
  }

  return (
    <DialogPattern
      open={open}
      onOpenChange={onOpenChange}
      title="Starter templates"
      description="Start from a prebuilt system design. Importing a template replaces the current canvas."
      className="sm:max-w-3xl"
      footer={
        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
          Close
        </Button>
      }
    >
      <div className="-mx-1 grid max-h-[56vh] gap-3 overflow-y-auto px-1 py-1 sm:grid-cols-2">
        {CANVAS_TEMPLATES.map((template) => (
          <article
            key={template.id}
            className="flex flex-col rounded-2xl border border-surface-border bg-elevated p-3"
          >
            <TemplatePreview template={template} />

            <div className="mt-3 flex flex-1 flex-col">
              <h3 className="text-sm font-medium text-copy-primary">
                {template.name}
              </h3>
              <p className="mt-1 flex-1 text-xs leading-relaxed text-copy-muted">
                {template.description}
              </p>
              <Button
                type="button"
                size="sm"
                className="mt-3 self-start"
                onClick={() => handleImport(template)}
                aria-label={`Import ${template.name}`}
              >
                <Import aria-hidden="true" />
                Import
              </Button>
            </div>
          </article>
        ))}
      </div>
    </DialogPattern>
  );
}

function TemplatePreview({ template }: { template: CanvasTemplate }) {
  const bounds = previewBounds(template.nodes);
  const nodesById = new Map(template.nodes.map((node) => [node.id, node]));

  return (
    <div className="h-36 w-full overflow-hidden rounded-xl border border-surface-border bg-base">
      <svg
        aria-hidden="true"
        focusable="false"
        className="h-full w-full"
        viewBox={`${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`}
        preserveAspectRatio="xMidYMid meet"
      >
        <g stroke={CANVAS_EDGE_COLOR} strokeWidth={1} opacity={0.45}>
          {template.edges.map((edge) => {
            const source = nodesById.get(edge.source);
            const target = nodesById.get(edge.target);

            if (!source || !target) {
              return null;
            }

            const from = nodeCenter(source);
            const to = nodeCenter(target);

            return (
              <line
                key={edge.id}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </g>

        {template.nodes.map((node) => (
          <PreviewNode key={node.id} node={node} />
        ))}
      </svg>
    </div>
  );
}

function PreviewNode({ node }: { node: CanvasNode }) {
  const { width, height } = nodeSize(node);
  const { x, y } = node.position;
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  const color = NODE_COLORS[node.data.color];

  const outline = {
    fill: color.fill,
    stroke: color.text,
    strokeOpacity: 0.55,
    strokeWidth: PREVIEW_SHAPE_STROKE,
    vectorEffect: "non-scaling-stroke" as const,
  };

  switch (node.data.shape) {
    case "circle":
      return (
        <ellipse
          cx={centerX}
          cy={centerY}
          rx={width / 2}
          ry={height / 2}
          {...outline}
        />
      );
    case "pill":
      return (
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          rx={height / 2}
          ry={height / 2}
          {...outline}
        />
      );
    case "diamond":
      return (
        <polygon
          points={`${centerX},${y} ${x + width},${centerY} ${centerX},${y + height} ${x},${centerY}`}
          {...outline}
        />
      );
    case "hexagon":
      return (
        <polygon
          points={`${x},${centerY} ${x + width * 0.25},${y} ${x + width * 0.75},${y} ${x + width},${centerY} ${x + width * 0.75},${y + height} ${x + width * 0.25},${y + height}`}
          {...outline}
        />
      );
    case "cylinder": {
      const capHeight = height * 0.14;

      return (
        <g>
          <path
            d={`M ${x} ${y + capHeight} V ${y + height - capHeight} A ${width / 2} ${capHeight} 0 0 0 ${x + width} ${y + height - capHeight} V ${y + capHeight} Z`}
            {...outline}
          />
          <ellipse
            cx={centerX}
            cy={y + capHeight}
            rx={width / 2}
            ry={capHeight}
            {...outline}
          />
        </g>
      );
    }
    default:
      return (
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          rx={8}
          ry={8}
          {...outline}
        />
      );
  }
}

interface TemplateBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

function previewBounds(nodes: CanvasNode[]): TemplateBounds {
  if (nodes.length === 0) {
    return { x: 0, y: 0, width: 1, height: 1 };
  }

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const node of nodes) {
    const { width, height } = nodeSize(node);

    minX = Math.min(minX, node.position.x);
    minY = Math.min(minY, node.position.y);
    maxX = Math.max(maxX, node.position.x + width);
    maxY = Math.max(maxY, node.position.y + height);
  }

  return {
    x: minX - PREVIEW_PADDING,
    y: minY - PREVIEW_PADDING,
    width: maxX - minX + PREVIEW_PADDING * 2,
    height: maxY - minY + PREVIEW_PADDING * 2,
  };
}

function nodeCenter(node: CanvasNode) {
  const { width, height } = nodeSize(node);

  return {
    x: node.position.x + width / 2,
    y: node.position.y + height / 2,
  };
}

function nodeSize(node: CanvasNode) {
  const fallback = SHAPE_DEFAULT_SIZES[node.data.shape];

  return {
    width: node.width ?? fallback.width,
    height: node.height ?? fallback.height,
  };
}
