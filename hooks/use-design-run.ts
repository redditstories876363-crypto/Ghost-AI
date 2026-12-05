"use client";

import { useCallback, useRef, useState } from "react";

/** Identity of a started Trigger.dev run plus its run-scoped public token. */
export interface DesignRunHandle {
  runId: string;
  publicToken: string;
}

export type DesignRunStartResult =
  | { ok: true }
  | { ok: false; message: string };

interface UseDesignRunOptions {
  /** Project ID, which is also the Liveblocks room ID. */
  roomId: string;
}

interface UseDesignRunValue {
  /** The active run, or `null` when nothing is running. */
  runHandle: DesignRunHandle | null;
  /** Triggers a design run and fetches the token used to subscribe to it. */
  startRun: (prompt: string) => Promise<DesignRunStartResult>;
  /** Clears the active run after its final message has been recorded. */
  finishRun: () => void;
  /** True while the trigger/token requests are in flight. */
  isStarting: boolean;
  /** True from submit until the run completes and its message is posted. */
  isRunning: boolean;
}

/**
 * Starts a design run through the existing AI API and keeps its handle in
 * local state. Run status tracking happens in `DesignRunTracker`, which only
 * mounts while a handle exists; that keeps realtime subscriptions scoped to a
 * single run.
 */
export function useDesignRun({ roomId }: UseDesignRunOptions): UseDesignRunValue {
  const [runHandle, setRunHandle] = useState<DesignRunHandle | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const isStartingRef = useRef(false);

  const finishRun = useCallback(() => {
    setRunHandle(null);
  }, []);

  const startRun = useCallback(
    async (prompt: string): Promise<DesignRunStartResult> => {
      const trimmed = prompt.trim();

      if (!trimmed) {
        return { ok: false, message: "Enter a design prompt first." };
      }

      if (isStartingRef.current || runHandle) {
        return { ok: false, message: "Ghost AI is already working on a design." };
      }

      isStartingRef.current = true;
      setIsStarting(true);

      try {
        const handle = await requestDesignRun(roomId, trimmed);
        setRunHandle(handle);

        return { ok: true };
      } catch (error) {
        return {
          ok: false,
          message:
            error instanceof DesignRunRequestError
              ? error.message
              : "Could not reach Ghost AI. Please try again.",
        };
      } finally {
        isStartingRef.current = false;
        setIsStarting(false);
      }
    },
    [roomId, runHandle]
  );

  return {
    runHandle,
    startRun,
    finishRun,
    isStarting,
    isRunning: isStarting || runHandle !== null,
  };
}

class DesignRunRequestError extends Error {}

/**
 * `POST /api/ai/design` starts the task and returns its run ID. The read token
 * normally comes from `POST /api/ai/design/token`; when the design response
 * already carries one it is used directly.
 */
async function requestDesignRun(
  roomId: string,
  prompt: string
): Promise<DesignRunHandle> {
  const designResponse = await postJson("/api/ai/design", {
    prompt,
    roomId,
    projectId: roomId,
  });
  const designPayload = await readJsonObject(designResponse);

  if (!designResponse.ok) {
    throw new DesignRunRequestError(
      readError(designPayload, "Could not start the design.")
    );
  }

  const runId = readString(designPayload, "runId");

  if (!runId) {
    throw new DesignRunRequestError(
      "The design request did not return a run ID."
    );
  }

  const inlineToken = readString(designPayload, "publicToken");

  if (inlineToken) {
    return { runId, publicToken: inlineToken };
  }

  const tokenResponse = await postJson("/api/ai/design/token", { runId });
  const tokenPayload = await readJsonObject(tokenResponse);

  if (!tokenResponse.ok) {
    throw new DesignRunRequestError(
      readError(tokenPayload, "Could not authorize the design run.")
    );
  }

  const publicToken =
    readString(tokenPayload, "token") ?? readString(tokenPayload, "publicToken");

  if (!publicToken) {
    throw new DesignRunRequestError(
      "The design run did not return an access token."
    );
  }

  return { runId, publicToken };
}

function postJson(url: string, body: Record<string, string>): Promise<Response> {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

async function readJsonObject(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function readString(value: unknown, key: string): string | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  const entry = (value as Record<string, unknown>)[key];

  return typeof entry === "string" && entry.length > 0 ? entry : null;
}

function readError(value: unknown, fallback: string): string {
  return readString(value, "error") ?? fallback;
}
