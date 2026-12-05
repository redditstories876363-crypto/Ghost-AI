"use client";

import { useLiveblocksFlow } from "@liveblocks/react-flow";
import {
  useRedo,
  useUndo,
  useUpdateMyPresence,
} from "@liveblocks/react/suspense";
import {
  Background,
  BackgroundVariant,
  ConnectionLineType,
  ConnectionMode,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type DefaultEdgeOptions,
} from "@xyflow/react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";

import { CanvasControlBar } from "@/components/editor/canvas-control-bar";
import { CanvasCursors } from "@/components/editor/canvas-cursors";
import { CanvasEdgeRenderer } from "@/components/editor/canvas-edge";
import { CanvasNodeRenderer } from "@/components/editor/canvas-node";
import { CanvasPresence } from "@/components/editor/canvas-presence";
import { ShapePanel } from "@/components/editor/shape-panel";
import {
  instantiateTemplate,
  type CanvasTemplate,
} from "@/components/editor/starter-templates";
import { StarterTemplatesModal } from "@/components/editor/starter-templates-modal";
import { useCanvasAutosave } from "@/hooks/use-canvas-autosave";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { useStarterTemplates } from "@/hooks/use-starter-templates";
import { parseCanvasSnapshot } from "@/lib/canvas-snapshot";
import {
  createCanvasNodeId,
  parseShapeDragPayload,
  SHAPE_DRAG_MIME_TYPE,
} from "@/lib/canvas-shapes";
import { fitCanvasView } from "@/lib/canvas-viewport";
import {
  CANVAS_EDGE_MARKER,
  CANVAS_EDGE_TYPE,
  DEFAULT_NODE_COLOR,
  type CanvasEdge,
  type CanvasNode,
} from "@/types/canvas";

import "@xyflow/react/dist/style.css";

const INITIAL_NODES: CanvasNode[] = [];
const INITIAL_EDGES: CanvasEdge[] = [];
const NODE_TYPES = { canvasNode: CanvasNodeRenderer };
const EDGE_TYPES = { canvasEdge: CanvasEdgeRenderer };

// Also reaches `onConnect`, so newly stored edges carry the custom type.
const DEFAULT_EDGE_OPTIONS: DefaultEdgeOptions = {
  type: CANVAS_EDGE_TYPE,
  markerEnd: CANVAS_EDGE_MARKER,
};

interface CanvasFlowProps {
  projectId: string;
}

export function CanvasFlow({ projectId }: CanvasFlowProps) {
  return (
    <ReactFlowProvider>
      <CanvasSurface projectId={projectId} />
    </ReactFlowProvider>
  );
}

function CanvasSurface({ projectId }: CanvasFlowProps) {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, onDelete } =
    useLiveblocksFlow<CanvasNode, CanvasEdge>({
      suspense: true,
      nodes: { initial: INITIAL_NODES },
      edges: { initial: INITIAL_EDGES },
    });
  const reactFlow = useReactFlow<CanvasNode, CanvasEdge>();
  const undo = useUndo();
  const redo = useRedo();
  const updateMyPresence = useUpdateMyPresence();
  const { isStarterTemplatesOpen, closeStarterTemplates } =
    useStarterTemplates();
  // The new nodes arrive in a later render, so fitting waits for them.
  const pendingFitNodeIds = useRef<Set<string> | null>(null);
  // An occupied room is already collaborative, so autosave can start at once.
  const [isPersistenceReady, setIsPersistenceReady] = useState(
    () => nodes.length > 0 || edges.length > 0
  );
  const hasAttemptedLoadRef = useRef(false);
  const isMountedRef = useRef(false);
  const roomHasContentRef = useRef(false);
  const { markBaseline } = useCanvasAutosave({
    projectId,
    nodes,
    edges,
    enabled: isPersistenceReady,
  });

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    roomHasContentRef.current = nodes.length > 0 || edges.length > 0;
  }, [edges.length, nodes.length]);

  // Hydrate an empty room from the last saved snapshot. A room that already
  // has nodes or edges is an active session, so the saved copy is skipped to
  // avoid overwriting live collaboration.
  useEffect(() => {
    if (hasAttemptedLoadRef.current) {
      return;
    }

    hasAttemptedLoadRef.current = true;

    if (nodes.length > 0 || edges.length > 0) {
      return;
    }

    async function loadSavedCanvas() {
      try {
        const response = await fetch(`/api/projects/${projectId}/canvas`, {
          cache: "no-store",
        });

        if (!response.ok || !isMountedRef.current) {
          return;
        }

        const payload = (await response.json()) as { canvas?: unknown };
        const canvas = parseCanvasSnapshot(payload.canvas);

        if (
          !canvas ||
          !isMountedRef.current ||
          roomHasContentRef.current ||
          (canvas.nodes.length === 0 && canvas.edges.length === 0)
        ) {
          return;
        }

        markBaseline(canvas);
        // Reuse the template-import fit: it runs once the nodes are on screen.
        pendingFitNodeIds.current = new Set(
          canvas.nodes.map((node) => node.id)
        );
        onNodesChange(
          canvas.nodes.map((node) => ({ type: "add", item: node }))
        );
        onEdgesChange(
          canvas.edges.map((edge) => ({ type: "add", item: edge }))
        );
      } catch {
        // A missing or unreachable snapshot leaves the empty room untouched.
      } finally {
        if (isMountedRef.current) {
          setIsPersistenceReady(true);
        }
      }
    }

    void loadSavedCanvas();
  }, [edges, markBaseline, nodes, onEdgesChange, onNodesChange, projectId]);

  useKeyboardShortcuts({ reactFlow, onUndo: undo, onRedo: redo });

  const handleTemplateImport = useCallback(
    (template: CanvasTemplate) => {
      const { nodes: templateNodes, edges: templateEdges } =
        instantiateTemplate(template);

      if (nodes.length > 0 || edges.length > 0) {
        onDelete({ nodes, edges });
      }

      onNodesChange(templateNodes.map((node) => ({ type: "add", item: node })));
      onEdgesChange(templateEdges.map((edge) => ({ type: "add", item: edge })));

      pendingFitNodeIds.current = new Set(templateNodes.map((node) => node.id));
    },
    [edges, nodes, onDelete, onEdgesChange, onNodesChange]
  );

  useEffect(() => {
    const pendingIds = pendingFitNodeIds.current;

    if (!pendingIds) {
      return;
    }

    const nodeIds = new Set(nodes.map((node) => node.id));

    if (!Array.from(pendingIds).every((id) => nodeIds.has(id))) {
      return;
    }

    pendingFitNodeIds.current = null;
    fitCanvasView(reactFlow);
  }, [nodes, reactFlow]);

  const handleDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    if (!event.dataTransfer.types.includes(SHAPE_DRAG_MIME_TYPE)) {
      return;
    }

    // Only a prevented dragover marks this element as a valid drop target.
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  }, []);

  const handleCanvasMouseMove = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      updateMyPresence({
        cursor: reactFlow.screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        }),
      });
    },
    [reactFlow, updateMyPresence]
  );

  const handleCanvasMouseLeave = useCallback(() => {
    updateMyPresence({ cursor: null });
  }, [updateMyPresence]);

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      const payload = parseShapeDragPayload(
        event.dataTransfer.getData(SHAPE_DRAG_MIME_TYPE)
      );

      if (!payload) {
        return;
      }

      event.preventDefault();

      const node: CanvasNode = {
        id: createCanvasNodeId(payload.shape),
        type: "canvasNode",
        position: reactFlow.screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        }),
        style: { width: payload.size.width, height: payload.size.height },
        data: {
          label: "",
          color: DEFAULT_NODE_COLOR,
          shape: payload.shape,
        },
      };

      onNodesChange([{ type: "add", item: node }]);
    },
    [onNodesChange, reactFlow]
  );

  return (
    <div
      className="relative h-full w-full"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <ReactFlow<CanvasNode, CanvasEdge>
        nodes={nodes}
        edges={edges}
        nodeTypes={NODE_TYPES}
        edgeTypes={EDGE_TYPES}
        defaultEdgeOptions={DEFAULT_EDGE_OPTIONS}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDelete={onDelete}
        onMouseMove={handleCanvasMouseMove}
        onMouseLeave={handleCanvasMouseLeave}
        connectionMode={ConnectionMode.Loose}
        connectionLineType={ConnectionLineType.SmoothStep}
        colorMode="dark"
        fitView
        style={{ backgroundColor: "var(--bg-base)" }}
      >
        <Background variant={BackgroundVariant.Dots} />
        <MiniMap />
        <CanvasCursors />
      </ReactFlow>
      <CanvasPresence />
      <CanvasControlBar />
      <ShapePanel />
      <StarterTemplatesModal
        open={isStarterTemplatesOpen}
        onOpenChange={(open) => {
          if (!open) {
            closeStarterTemplates();
          }
        }}
        onImport={handleTemplateImport}
      />
    </div>
  );
}
