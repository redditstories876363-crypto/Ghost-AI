"use client";

import { useCallback, useRef, useState } from "react";

import type { SpecChatMessage, SpecEdge, SpecNode } from "@/lib/spec-input";

/** Current canvas graph plus chat context sent with a spec request. */
export interface SpecRunInput {
  chatHistory: SpecChatMessage[];
  nodes: SpecNode[];
  edges: SpecEdge[];
}

/** Identity of a started Trigger.dev run plus its run-scoped public token. */
export interface SpecRunHandle {
  runId: string;
  publicToken: string;
}

export type SpecRunStartResult =
  | { ok: true }
  | { ok: false; message: string };

interface UseSpecRunOptions {
  /** Project ID, which is also the Liveblocks room ID. */
  roomId: string;
}

interface UseSpecRunValue {
  /** The active run, or `null` when nothing is running. */
  runHandle: SpecRunHandle | null;
  /** Triggers a spec run and fetches the token used to subscribe to it. */
  startRun: (input: SpecRunInput) => Promise<SpecRunStartResult>;
  /** Clears the active run after its outcome has been handled. */
  finishRun: () => void;
  /** True while the trigger/token requests are in flight. */
  isStarting: boolean;
  /** True from submit until the run completes and is cleared. */
  isRunning: boolean;
}

/**
 * Starts a spec run through the existing AI API and keeps its handle in local
 * state. `SpecRunTracker` subscribes while a handle exists, keeping realtime
 * subscriptions scoped to one run.
 */
export function useSpecRun({ roomId }: UseSpecRunOptions): UseSpecRunValue {
  const [runHandle, setRunHandle] = useState<SpecRunHandle | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const isStartingRef = useRef(false);

  const finishRun = useCallback(() => {
    setRunHandle(null);
  }, []);

  const startRun = useCallback(
    async (input: SpecRunInput): Promise<SpecRunStartResult> => {
      if (isStartingRef.current || runHandle) {
        return { ok: false, message: "Ghost AI is already writing a spec." };
      }

      isStartingRef.current = true;
      setIsStarting(true);

      try {
        const handle = await requestSpecRun(roomId, input);
        setRunHandle(handle);

        return { ok: true };
      } catch (error) {
        return {
          ok: false,
          message:
            error instanceof SpecRunRequestError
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

class SpecRunRequestError extends Error {}

/**
 * `POST /api/ai/spec` starts the task and returns its run ID. The read token
 * normally comes from `POST /api/ai/spec/token`; an inline token is accepted
 * if the spec route ever returns one.
 */
async function requestSpecRun(
  roomId: string,
  input: SpecRunInput
): Promise<SpecRunHandle> {
  const specResponse = await postJson("/api/ai/spec", {
    roomId,
    chatHistory: input.chatHistory,
    nodes: input.nodes,
    edges: input.edges,
  });
  const specPayload = await readJsonObject(specResponse);

  if (!specResponse.ok) {
    throw new SpecRunRequestError(
      readError(specPayload, "Could not start the spec.")
    );
  }

  const runId = readString(specPayload, "runId");

  if (!runId) {
    throw new SpecRunRequestError("The spec request did not return a run ID.");
  }

  const inlineToken = readString(specPayload, "publicToken");

  if (inlineToken) {
    return { runId, publicToken: inlineToken };
  }

  const tokenResponse = await postJson("/api/ai/spec/token", { runId });
  const tokenPayload = await readJsonObject(tokenResponse);

  if (!tokenResponse.ok) {
    throw new SpecRunRequestError(
      readError(tokenPayload, "Could not authorize the spec run.")
    );
  }

  const publicToken =
    readString(tokenPayload, "token") ?? readString(tokenPayload, "publicToken");

  if (!publicToken) {
    throw new SpecRunRequestError(
      "The spec run did not return an access token."
    );
  }

  return { runId, publicToken };
}

function postJson(url: string, body: unknown): Promise<Response> {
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
