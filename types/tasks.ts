import { z } from "zod";

/**
 * Shared AI task status signals. The `ai-status-feed` Liveblocks feed is
 * generic on purpose: design generation, spec generation, and future AI
 * workflows can all publish updates into it without new realtime channels.
 */

/** The single room feed every participant subscribes to. */
export const AI_STATUS_FEED_ID = "ai-status-feed";

/**
 * Room-scoped feed for collaborative chat. Deliberately separate from
 * `ai-status-feed` so human chat messages never mix with AI progress updates.
 */
export const AI_CHAT_FEED_ID = "ai-chat";

/** AI workflows that may publish status updates. */
export type AiTaskKind = "design" | "spec";

/** Lifecycle state of the workflow that published the message. */
export type AiTaskStatus = "running" | "complete" | "error";

/**
 * Payload stored on an `ai-status-feed` message. Every field is optional so
 * the feed stays usable for future workflows.
 */
export interface AiStatusFeedMessageData {
  /** Human-readable status shown in the AI sidebar. */
  text?: string;
  /** Which workflow produced this update. */
  kind?: AiTaskKind;
  /** Current lifecycle state of the workflow. */
  status?: AiTaskStatus;
}

const AI_TASK_KINDS: readonly AiTaskKind[] = ["design", "spec"];
const AI_TASK_STATUSES: readonly AiTaskStatus[] = ["running", "complete", "error"];

/**
 * Validates an incoming feed message before it is displayed. Returns `null`
 * for non-object payloads, wrong field types, and unknown enum values; unknown
 * extra keys are ignored so the schema can grow without breaking readers.
 */
export function parseAiStatusFeedMessageData(
  value: unknown
): AiStatusFeedMessageData | null {
  if (!isRecord(value)) {
    return null;
  }

  const { text, kind, status } = value;

  if (text !== undefined && typeof text !== "string") {
    return null;
  }

  if (kind !== undefined && !isOneOf(kind, AI_TASK_KINDS)) {
    return null;
  }

  if (status !== undefined && !isOneOf(status, AI_TASK_STATUSES)) {
    return null;
  }

  return {
    ...(text !== undefined ? { text } : {}),
    ...(kind !== undefined ? { kind } : {}),
    ...(status !== undefined ? { status } : {}),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isOneOf<T extends string>(
  value: unknown,
  allowed: readonly T[]
): value is T {
  return typeof value === "string" && allowed.includes(value as T);
}

/** Who authored a chat message. `assistant` is reserved for future AI replies. */
export type AiChatRole = "user" | "assistant";

/** Payload stored on an `ai-chat` feed message. */
export interface AiChatMessageData {
  /** Display name of the participant who sent the message. */
  sender: string;
  /** Author role; only `user` messages are produced in this feature. */
  role: AiChatRole;
  /** Message body. */
  content: string;
  /** Send time as milliseconds since the Unix epoch. */
  timestamp: number;
}

/**
 * Validates `ai-chat` payloads before they are rendered. Unknown keys are
 * stripped, and blank senders/content or out-of-range timestamps are rejected.
 */
export const aiChatMessageDataSchema: z.ZodType<AiChatMessageData> = z.object({
  sender: z.string().trim().min(1),
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1),
  timestamp: z.number().int().nonnegative(),
});

export function parseAiChatMessageData(
  value: unknown
): AiChatMessageData | null {
  const result = aiChatMessageDataSchema.safeParse(value);

  return result.success ? result.data : null;
}

/** Every feed payload shape used in a room. */
export type RoomFeedMessageData = AiStatusFeedMessageData | AiChatMessageData;
