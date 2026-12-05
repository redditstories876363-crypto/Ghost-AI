/**
 * The design agent's identity and the activity feed it publishes into a
 * Liveblocks room. Every participant receives the same broadcasts and can
 * subscribe with `useEventListener`.
 */

/** Stable Liveblocks user ID for the agent's ephemeral presence. */
export const AI_AGENT_USER_ID = "ghost-ai-design-agent";

export const AI_AGENT_NAME = "Ghost AI";

/** Matches the `--accent-ai-text` token in `globals.css`. */
export const AI_AGENT_CURSOR_COLOR = "#8b82ff";

export type AiActivityStatus =
  | "thinking"
  | "generating"
  | "applying"
  | "complete"
  | "error";

// A type alias (rather than an interface) gives Liveblocks the implicit index
// signature it needs to accept this event as a JSON room event.
export type AiActivityEvent = {
  type: "ai-activity";
  /** Trigger.dev run ID, so clients can correlate the feed with a run. */
  runId: string;
  status: AiActivityStatus;
  message: string;
  /** ISO-8601 timestamp. */
  at: string;
};
