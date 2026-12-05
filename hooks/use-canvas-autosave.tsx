"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  serializeCanvasSnapshot,
  type CanvasSnapshot,
} from "@/lib/canvas-snapshot";
import type { CanvasEdge, CanvasNode } from "@/types/canvas";

export type CanvasSaveStatus = "idle" | "saving" | "saved" | "error";

/** Wait after the last canvas change before writing a snapshot. */
export const CANVAS_AUTOSAVE_DEBOUNCE_MS = 800;

interface CanvasSaveStatusController {
  status: CanvasSaveStatus;
  setStatus: (status: CanvasSaveStatus) => void;
}

const CanvasSaveStatusContext =
  createContext<CanvasSaveStatusController | null>(null);

export function CanvasSaveStatusProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [status, setStatus] = useState<CanvasSaveStatus>("idle");

  const value = useMemo(() => ({ status, setStatus }), [status]);

  return (
    <CanvasSaveStatusContext.Provider value={value}>
      {children}
    </CanvasSaveStatusContext.Provider>
  );
}

export function useCanvasSaveStatus(): CanvasSaveStatusController {
  const context = useContext(CanvasSaveStatusContext);

  if (!context) {
    throw new Error(
      "useCanvasSaveStatus must be used within a CanvasSaveStatusProvider"
    );
  }

  return context;
}

interface UseCanvasAutosaveOptions {
  projectId: string;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  /** Disabled until the saved canvas load attempt has finished. */
  enabled?: boolean;
}

interface UseCanvasAutosaveResult {
  status: CanvasSaveStatus;
  /** Seeds the saved baseline so a freshly loaded snapshot is not re-saved. */
  markBaseline: (snapshot: CanvasSnapshot) => void;
}

export function useCanvasAutosave({
  projectId,
  nodes,
  edges,
  enabled = true,
}: UseCanvasAutosaveOptions): UseCanvasAutosaveResult {
  const { status, setStatus } = useCanvasSaveStatus();
  const snapshot = useMemo(
    () => serializeCanvasSnapshot(nodes, edges),
    [nodes, edges]
  );
  const content = useMemo(() => JSON.stringify(snapshot), [snapshot]);

  const latestContentRef = useRef(content);
  const lastSavedContentRef = useRef<string | null>(null);
  const hasSeededBaselineRef = useRef(false);

  useEffect(() => {
    latestContentRef.current = content;
  }, [content]);

  const markBaseline = useCallback((value: CanvasSnapshot) => {
    lastSavedContentRef.current = JSON.stringify(value);
  }, []);

  const save = useCallback(
    async (body: string, signal?: AbortSignal) => {
      setStatus("saving");

      try {
        const response = await fetch(`/api/projects/${projectId}/canvas`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body,
          signal,
        });

        if (!response.ok) {
          throw new Error(
            `Canvas save failed with status ${response.status}.`
          );
        }

        lastSavedContentRef.current = body;
        setStatus("saved");
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        setStatus("error");
      }
    },
    [projectId, setStatus]
  );

  useEffect(() => {
    if (!enabled) {
      return;
    }

    if (!hasSeededBaselineRef.current) {
      hasSeededBaselineRef.current = true;

      if (lastSavedContentRef.current === null) {
        lastSavedContentRef.current = content;
      }

      return;
    }

    if (content === lastSavedContentRef.current) {
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      // A load or undo may have restored the saved content while waiting.
      if (latestContentRef.current === lastSavedContentRef.current) {
        return;
      }

      void save(latestContentRef.current, controller.signal);
    }, CANVAS_AUTOSAVE_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [content, enabled, save]);

  // Flush pending changes when leaving the canvas through client navigation.
  useEffect(() => {
    return () => {
      const pending = latestContentRef.current;

      if (
        lastSavedContentRef.current === null ||
        pending === lastSavedContentRef.current
      ) {
        return;
      }

      void fetch(`/api/projects/${projectId}/canvas`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: pending,
        keepalive: true,
      }).catch(() => {});
    };
  }, [projectId]);

  return { status, markBaseline };
}
