export const DEFAULT_PROJECT_NAME = "Untitled Project";
export const MAX_PROJECT_ID_LENGTH = 100;

const PROJECT_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type JsonObject = Record<string, unknown>;

export type JsonObjectResult =
  | { ok: true; value: JsonObject }
  | { ok: false };

export type ProjectNameResult =
  | { ok: true; name: string }
  | { ok: false; message: string };

export type ProjectIdResult =
  | { ok: true; id?: string }
  | { ok: false; message: string };

export async function readJsonObject(
  request: Request
): Promise<JsonObjectResult> {
  let raw: string;

  try {
    raw = await request.text();
  } catch {
    return { ok: false };
  }

  if (raw.trim() === "") {
    return { ok: true, value: {} };
  }

  let payload: unknown;

  try {
    payload = JSON.parse(raw);
  } catch {
    return { ok: false };
  }

  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return { ok: false };
  }

  return { ok: true, value: payload as JsonObject };
}

export function parseNewProjectName(value: unknown): ProjectNameResult {
  if (value === undefined || value === null) {
    return { ok: true, name: DEFAULT_PROJECT_NAME };
  }

  if (typeof value !== "string") {
    return { ok: false, message: "Project name must be a string." };
  }

  const name = value.trim();

  return { ok: true, name: name.length > 0 ? name : DEFAULT_PROJECT_NAME };
}

export function parseNewProjectId(value: unknown): ProjectIdResult {
  if (value === undefined || value === null) {
    return { ok: true };
  }

  if (typeof value !== "string") {
    return { ok: false, message: "Project ID must be a string." };
  }

  const id = value.trim();

  if (id.length === 0) {
    return { ok: false, message: "Project ID cannot be empty." };
  }

  if (id.length > MAX_PROJECT_ID_LENGTH) {
    return {
      ok: false,
      message: `Project ID must be at most ${MAX_PROJECT_ID_LENGTH} characters.`,
    };
  }

  if (!PROJECT_ID_PATTERN.test(id)) {
    return {
      ok: false,
      message:
        "Project ID may only contain lowercase letters, numbers, and single hyphens.",
    };
  }

  return { ok: true, id };
}

export function parseRenamedProjectName(value: unknown): ProjectNameResult {
  if (typeof value !== "string") {
    return { ok: false, message: "Project name is required." };
  }

  const name = value.trim();

  if (name.length === 0) {
    return { ok: false, message: "Project name cannot be empty." };
  }

  return { ok: true, name };
}
