import type { JsonObject } from "@/lib/project-input";

export interface DesignRequest {
  prompt: string;
  roomId: string;
  projectId: string;
}

export type DesignRequestResult =
  | { ok: true; value: DesignRequest }
  | { ok: false; message: string };

export type DesignRunIdResult =
  | { ok: true; runId: string }
  | { ok: false; message: string };

export function parseDesignRequest(body: JsonObject): DesignRequestResult {
  const prompt = readRequiredString(body.prompt);

  if (!prompt) {
    return { ok: false, message: "A design prompt is required." };
  }

  const roomId = readRequiredString(body.roomId);

  if (!roomId) {
    return { ok: false, message: "A room ID is required." };
  }

  const projectId = readRequiredString(body.projectId);

  if (!projectId) {
    return { ok: false, message: "A project ID is required." };
  }

  return { ok: true, value: { prompt, roomId, projectId } };
}

export function parseDesignTokenRequest(body: JsonObject): DesignRunIdResult {
  const runId = readRequiredString(body.runId);

  if (!runId) {
    return { ok: false, message: "A run ID is required." };
  }

  return { ok: true, runId };
}

function readRequiredString(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();

  return trimmed.length > 0 ? trimmed : null;
}
