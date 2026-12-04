"use client";

import {
  useCanRedo,
  useCanUndo,
  useRedo,
  useUndo,
} from "@liveblocks/react/suspense";
import { useReactFlow } from "@xyflow/react";
import { Maximize, Redo2, Undo2, ZoomIn, ZoomOut } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  fitCanvasView,
  zoomCanvasIn,
  zoomCanvasOut,
} from "@/lib/canvas-viewport";

const CONTROL_BUTTON_CLASS =
  "rounded-full text-copy-secondary hover:text-copy-primary";

export function CanvasControlBar() {
  const reactFlow = useReactFlow();
  const undo = useUndo();
  const redo = useRedo();
  const canUndo = useCanUndo();
  const canRedo = useCanRedo();

  return (
    <div className="pointer-events-none absolute bottom-6 left-6 z-20">
      <div
        role="toolbar"
        aria-label="Canvas controls"
        aria-orientation="horizontal"
        className="pointer-events-auto flex items-center gap-1 rounded-full border border-surface-border bg-surface/95 p-1.5 shadow-2xl backdrop-blur-xl"
      >
        <ControlButton label="Zoom out" onClick={() => zoomCanvasOut(reactFlow)}>
          <ZoomOut className="size-5" aria-hidden="true" />
        </ControlButton>
        <ControlButton label="Fit view" onClick={() => fitCanvasView(reactFlow)}>
          <Maximize className="size-5" aria-hidden="true" />
        </ControlButton>
        <ControlButton label="Zoom in" onClick={() => zoomCanvasIn(reactFlow)}>
          <ZoomIn className="size-5" aria-hidden="true" />
        </ControlButton>

        <span
          role="separator"
          aria-orientation="vertical"
          className="mx-1 h-5 w-px bg-surface-border"
        />

        <ControlButton label="Undo" onClick={undo} disabled={!canUndo}>
          <Undo2 className="size-5" aria-hidden="true" />
        </ControlButton>
        <ControlButton label="Redo" onClick={redo} disabled={!canRedo}>
          <Redo2 className="size-5" aria-hidden="true" />
        </ControlButton>
      </div>
    </div>
  );
}

interface ControlButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}

function ControlButton({
  label,
  onClick,
  disabled,
  children,
}: ControlButtonProps) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={CONTROL_BUTTON_CLASS}
    >
      {children}
    </Button>
  );
}
