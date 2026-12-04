"use client";

import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  useReactFlow,
  type EdgeProps,
} from "@xyflow/react";
import {
  useCallback,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";

import {
  CANVAS_EDGE_COLOR,
  type CanvasEdge,
  type CanvasNode,
} from "@/types/canvas";

/** Only the hit area grows; the visible stroke keeps its thin width. */
const EDGE_INTERACTION_WIDTH = 24;
const EDGE_CORNER_RADIUS = 8;

/** Edges stay secondary until hovered or selected. */
const EDGE_REST_OPACITY = 0.45;

const EDGE_LINE_STYLE: CSSProperties = {
  stroke: CANVAS_EDGE_COLOR,
  strokeWidth: 1,
  strokeLinecap: "round",
};

const LABEL_PILL_CLASSES =
  "inline-block max-w-60 cursor-text truncate rounded-full border border-surface-border bg-surface/95 px-2.5 py-1 text-xs leading-none font-medium text-copy-secondary shadow-lg backdrop-blur-xl";

const LABEL_HINT_CLASSES =
  "inline-block cursor-text rounded-full border border-dashed border-surface-border-subtle bg-surface/50 px-2.5 py-1 text-xs leading-none font-medium text-copy-faint";

const MIN_EDITOR_SIZE = 6;
const MAX_EDITOR_SIZE = 48;

export function CanvasEdgeRenderer({
  id,
  data,
  selected = false,
  sourceX,
  sourceY,
  sourcePosition,
  targetX,
  targetY,
  targetPosition,
  markerEnd,
}: EdgeProps<CanvasEdge>) {
  const { updateEdgeData } = useReactFlow<CanvasNode, CanvasEdge>();
  const [isHovered, setIsHovered] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState("");

  const label = data?.label ?? "";
  const isActive = selected || isHovered;

  // The path midpoint comes from React Flow so labels track right-angle routing.
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: EDGE_CORNER_RADIUS,
  });

  const startEditing = useCallback(() => {
    setDraft(label);
    setIsEditing(true);
  }, [label]);

  const commitLabel = useCallback(() => {
    setIsEditing(false);

    const nextLabel = draft.trim();

    if (nextLabel === label) {
      return;
    }

    updateEdgeData(id, { label: nextLabel });
  }, [draft, id, label, updateEdgeData]);

  const handleDraftChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      setDraft(event.target.value);
    },
    []
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      // Keep canvas shortcuts (delete, escape) away from the label editor.
      event.stopPropagation();

      if (event.key === "Enter" || event.key === "Escape") {
        event.preventDefault();
        commitLabel();
      }
    },
    [commitLabel]
  );

  const handleEditRequest = useCallback(
    (event: MouseEvent<Element>) => {
      event.stopPropagation();

      if (!isEditing) {
        startEditing();
      }
    },
    [isEditing, startEditing]
  );

  return (
    <>
      <g
        style={{
          opacity: isActive ? 1 : EDGE_REST_OPACITY,
          transition: "opacity 150ms ease",
        }}
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={() => setIsHovered(false)}
        onDoubleClick={handleEditRequest}
      >
        <BaseEdge
          id={id}
          path={edgePath}
          markerEnd={markerEnd}
          interactionWidth={EDGE_INTERACTION_WIDTH}
          style={EDGE_LINE_STYLE}
        />
      </g>

      {isEditing || label || isActive ? (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan absolute"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              pointerEvents: "all",
            }}
            onPointerEnter={() => setIsHovered(true)}
            onPointerLeave={() => setIsHovered(false)}
            onPointerDown={(event: PointerEvent<HTMLDivElement>) =>
              event.stopPropagation()
            }
            onDoubleClick={handleEditRequest}
          >
            {isEditing ? (
              <input
                autoFocus
                aria-label="Edge label"
                value={draft}
                size={editorSize(draft)}
                placeholder="Label"
                spellCheck={false}
                onChange={handleDraftChange}
                onBlur={commitLabel}
                onKeyDown={handleKeyDown}
                className="block min-w-16 max-w-60 rounded-full border border-brand bg-surface px-2.5 py-1 text-center text-xs leading-none font-medium text-copy-primary shadow-lg outline-none select-text [field-sizing:content]"
              />
            ) : label ? (
              <span className={LABEL_PILL_CLASSES}>{label}</span>
            ) : (
              <span className={LABEL_HINT_CLASSES}>Add label</span>
            )}
          </div>
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
}

/** `size` keeps the input growing when `field-sizing` is unavailable. */
function editorSize(label: string): number {
  return Math.min(MAX_EDITOR_SIZE, Math.max(MIN_EDITOR_SIZE, label.length));
}
