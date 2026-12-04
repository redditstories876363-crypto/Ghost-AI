"use client";

import {
  Handle,
  NodeResizer,
  Position,
  useReactFlow,
  type NodeProps,
} from "@xyflow/react";
import {
  useCallback,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
} from "react";

import { CanvasNodeColorToolbar } from "@/components/editor/canvas-node-color-toolbar";
import { CanvasNodeShapeVisual } from "@/components/editor/canvas-node-shape";
import { MIN_CANVAS_NODE_SIZE } from "@/lib/canvas-shapes";
import { cn } from "@/lib/utils";
import {
  NODE_COLORS,
  type CanvasEdge,
  type CanvasNode,
  type CanvasNodeShape,
} from "@/types/canvas";

/** Extra horizontal room so labels clear the angled and rounded outlines. */
const LABEL_INSETS: Record<CanvasNodeShape, string> = {
  rectangle: "px-4",
  pill: "px-5",
  circle: "px-3",
  diamond: "px-8",
  hexagon: "px-6",
  cylinder: "px-4",
};

const PLACEHOLDER_LABEL = "Add label";
const MAX_EDITOR_ROWS = 6;

/** Any handle can start or end a connection because the canvas is in loose mode. */
const NODE_HANDLES = [
  { id: "top", position: Position.Top },
  { id: "right", position: Position.Right },
  { id: "bottom", position: Position.Bottom },
  { id: "left", position: Position.Left },
] as const;

const CONNECTION_HANDLE_STYLE: CSSProperties = {
  width: 9,
  height: 9,
  backgroundColor: "var(--text-primary)",
  borderColor: "var(--bg-base)",
};

const RESIZE_LINE_STYLE = { borderColor: "var(--border-subtle)" };
const RESIZE_HANDLE_STYLE = {
  width: 7,
  height: 7,
  borderRadius: 2,
  backgroundColor: "var(--bg-surface)",
  borderColor: "var(--text-muted)",
};

export function CanvasNodeRenderer({
  id,
  data,
  selected,
}: NodeProps<CanvasNode>) {
  const color = NODE_COLORS[data.color];
  const { updateNodeData } = useReactFlow<CanvasNode, CanvasEdge>();
  const [isEditing, setIsEditing] = useState(false);

  const handleLabelChange = useCallback(
    (event: ChangeEvent<HTMLTextAreaElement>) => {
      updateNodeData(id, { label: event.target.value });
    },
    [id, updateNodeData]
  );

  const handleLabelKeyDown = useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (event.key !== "Escape") {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      setIsEditing(false);
    },
    []
  );

  const stopEditing = useCallback(() => setIsEditing(false), []);

  return (
    <div className="group relative flex h-full w-full items-center justify-center">
      <div className="absolute inset-0">
        <CanvasNodeShapeVisual
          shape={data.shape}
          color={color}
          selected={selected}
        />
      </div>

      <div
        className={cn(
          "nopan absolute inset-0 flex cursor-text items-center justify-center",
          LABEL_INSETS[data.shape],
          !isEditing && "select-none"
        )}
        onDoubleClick={() => setIsEditing(true)}
      >
        {data.label ? (
          <span
            className={cn(
              "max-h-full overflow-hidden text-center text-sm leading-snug font-medium break-words",
              isEditing && "invisible"
            )}
            style={{ color: color.text }}
          >
            {data.label}
          </span>
        ) : (
          <span
            className="max-h-full overflow-hidden text-center text-sm leading-snug font-medium break-words"
            style={{
              color: `color-mix(in srgb, ${color.text} 40%, transparent)`,
            }}
          >
            {PLACEHOLDER_LABEL}
          </span>
        )}

        {isEditing ? (
          // `nodrag`/`nopan` keep text selection from moving the node or canvas.
          <div className="nodrag nopan absolute inset-0 flex items-center justify-center">
            <textarea
              autoFocus
              aria-label="Node label"
              rows={editorRows(data.label)}
              value={data.label}
              onChange={handleLabelChange}
              onFocus={moveCaretToEnd}
              onBlur={stopEditing}
              onKeyDown={handleLabelKeyDown}
              spellCheck={false}
              className="block max-h-full w-full resize-none overflow-y-auto bg-transparent p-0 text-center text-sm leading-snug font-medium break-words outline-none [field-sizing:content]"
              style={{ color: color.text }}
            />
          </div>
        ) : null}
      </div>

      <CanvasNodeColorToolbar nodeId={id} color={data.color} />

      {NODE_HANDLES.map((handle) => (
        <Handle
          key={handle.id}
          id={handle.id}
          type="source"
          position={handle.position}
          style={CONNECTION_HANDLE_STYLE}
          className="z-10 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
        />
      ))}

      <NodeResizer
        isVisible={selected}
        minWidth={MIN_CANVAS_NODE_SIZE.width}
        minHeight={MIN_CANVAS_NODE_SIZE.height}
        lineStyle={RESIZE_LINE_STYLE}
        handleStyle={RESIZE_HANDLE_STYLE}
      />
    </div>
  );
}

/** Explicit newlines are the layout hint when `field-sizing` is unavailable. */
function editorRows(label: string): number {
  return Math.min(MAX_EDITOR_ROWS, Math.max(1, label.split("\n").length));
}

function moveCaretToEnd(event: FocusEvent<HTMLTextAreaElement>) {
  const { value } = event.currentTarget;
  event.currentTarget.setSelectionRange(value.length, value.length);
}
