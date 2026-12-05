"use client";

import { useRealtimeRun } from "@trigger.dev/react-hooks";
import { useEffect, useRef } from "react";

/** Outcome of a finished spec run. */
export interface SpecRunResult {
  status: "complete" | "error";
  /** Persisted spec ID from run metadata, when the run succeeded. */
  specId: string | null;
  message: string;
}

interface SpecRunTrackerProps {
  runId: string;
  publicToken: string;
  /** Called once when the run completes, fails, or the subscription breaks. */
  onFinish: (result: SpecRunResult) => void;
}

/**
 * Subscribes to one Trigger.dev spec run and reports its final outcome.
 * Mounted only while a run handle exists and keyed by run ID, so every run
 * gets a fresh subscription.
 */
export function SpecRunTracker({
  runId,
  publicToken,
  onFinish,
}: SpecRunTrackerProps) {
  const { run, error } = useRealtimeRun(runId, {
    accessToken: publicToken,
    id: runId,
  });
  const hasFinishedRef = useRef(false);

  useEffect(() => {
    if (hasFinishedRef.current) {
      return;
    }

    let result: SpecRunResult | null = null;

    if (run?.id === runId && run.isCompleted) {
      result = readSpecRunResult(run);
    } else if (error) {
      result = {
        status: "error",
        specId: null,
        message:
          "Lost the connection to Ghost AI. The spec may still finish shortly.",
      };
    }

    if (!result) {
      return;
    }

    hasFinishedRef.current = true;
    onFinish(result);
  }, [error, onFinish, run, runId]);

  return null;
}

interface SpecRunSnapshot {
  isSuccess: boolean;
  metadata?: unknown;
  error?: { message?: string };
}

function readSpecRunResult(run: SpecRunSnapshot): SpecRunResult {
  if (run.isSuccess) {
    return {
      status: "complete",
      specId: readSpecId(run.metadata),
      message: "Ghost AI generated a new spec.",
    };
  }

  const detail =
    typeof run.error?.message === "string" ? run.error.message.trim() : "";

  return {
    status: "error",
    specId: null,
    message: detail
      ? `Ghost AI could not generate the spec: ${detail}`
      : "Ghost AI could not generate the spec.",
  };
}

function readSpecId(metadata: unknown): string | null {
  if (typeof metadata !== "object" || metadata === null) {
    return null;
  }

  const specId = (metadata as Record<string, unknown>).specId;

  return typeof specId === "string" && specId.length > 0 ? specId : null;
}
