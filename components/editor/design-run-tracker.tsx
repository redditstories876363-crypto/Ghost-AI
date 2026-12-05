"use client";

import { useRealtimeRun } from "@trigger.dev/react-hooks";
import { useEffect, useRef } from "react";

/** Outcome of a finished design run, surfaced to the chat feed. */
export interface DesignRunResult {
  status: "complete" | "error";
  message: string;
}

interface DesignRunTrackerProps {
  runId: string;
  publicToken: string;
  /** Called once when the run completes, fails, or the subscription breaks. */
  onFinish: (result: DesignRunResult) => Promise<void> | void;
}

/**
 * Subscribes to one Trigger.dev run and reports its final outcome. Mounted
 * only while a run handle exists and keyed by run ID, so every run gets a
 * fresh subscription. Renders nothing.
 */
export function DesignRunTracker({
  runId,
  publicToken,
  onFinish,
}: DesignRunTrackerProps) {
  // A per-run `id` gives every subscription its own cache entry, so a
  // previous run's data or error can never leak into the next one.
  const { run, error } = useRealtimeRun(runId, {
    accessToken: publicToken,
    id: runId,
  });
  const hasFinishedRef = useRef(false);

  useEffect(() => {
    if (hasFinishedRef.current) {
      return;
    }

    let result: DesignRunResult | null = null;

    if (run?.id === runId && run.isCompleted) {
      result = readDesignRunResult(run);
    } else if (error) {
      result = {
        status: "error",
        message:
          "Lost the connection to Ghost AI. The canvas may still update shortly.",
      };
    }

    if (!result) {
      return;
    }

    hasFinishedRef.current = true;
    const finished = result;

    const finish = async () => {
      try {
        await onFinish(finished);
      } catch {
        // The caller records failures in the chat feed; nothing else to do.
      }
    };

    void finish();
  }, [error, onFinish, run, runId]);

  return null;
}

interface DesignRunSnapshot {
  isSuccess: boolean;
  output?: unknown;
  error?: { message?: string };
}

function readDesignRunResult(run: DesignRunSnapshot): DesignRunResult {
  if (run.isSuccess) {
    return {
      status: "complete",
      message:
        readOutputMessage(run.output) ??
        "Ghost AI finished updating the canvas.",
    };
  }

  const detail =
    typeof run.error?.message === "string" ? run.error.message.trim() : "";

  return {
    status: "error",
    message: detail
      ? `Ghost AI could not update the canvas: ${detail}`
      : "Ghost AI could not update the canvas.",
  };
}

function readOutputMessage(output: unknown): string | null {
  if (typeof output !== "object" || output === null || Array.isArray(output)) {
    return null;
  }

  const message = (output as Record<string, unknown>).message;

  return typeof message === "string" && message.trim().length > 0
    ? message.trim()
    : null;
}
