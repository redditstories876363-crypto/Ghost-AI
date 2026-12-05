"use client";

import type { ReactFlowInstance } from "@xyflow/react";
import { useEffect } from "react";

import { zoomCanvasIn, zoomCanvasOut } from "@/lib/canvas-viewport";

interface UseKeyboardShortcutsOptions {
  reactFlow: Pick<ReactFlowInstance, "zoomIn" | "zoomOut">;
  onUndo: () => void;
  onRedo: () => void;
}

export function useKeyboardShortcuts({
  reactFlow,
  onUndo,
  onRedo,
}: UseKeyboardShortcutsOptions) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Alt combinations produce characters on some layouts; leave them alone.
      if (event.defaultPrevented || event.isComposing || event.altKey) {
        return;
      }

      if (isEditableTarget(event.target)) {
        return;
      }

      const key = event.key.toLowerCase();
      const hasCommandModifier = event.metaKey || event.ctrlKey;

      if (hasCommandModifier) {
        if (key === "z") {
          event.preventDefault();

          if (event.shiftKey) {
            onRedo();
          } else {
            onUndo();
          }
        } else if (key === "y") {
          event.preventDefault();
          onRedo();
        }

        return;
      }

      // Plain keys only, so browser zoom (Cmd/Ctrl +) keeps working.
      if (key === "+" || key === "=") {
        event.preventDefault();
        zoomCanvasIn(reactFlow);
      } else if (key === "-") {
        event.preventDefault();
        zoomCanvasOut(reactFlow);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onRedo, onUndo, reactFlow]);
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  );
}
