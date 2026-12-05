import type { Liveblocks } from "@liveblocks/node";

import {
  AI_AGENT_CURSOR_COLOR,
  AI_AGENT_NAME,
  AI_AGENT_USER_ID,
  type AiActivityEvent,
  type AiActivityStatus,
} from "../../types/ai-activity";

/** Presence expires unless the agent refreshes it while a run is active. */
const PRESENCE_TTL_SECONDS = 300;

/** A short TTL removes the agent as soon as the run ends. */
const CLEAR_PRESENCE_TTL_SECONDS = 2;

// A type alias keeps this assignable to Liveblocks' `Json` presence payload.
export type AiCursorPosition = {
  x: number;
  y: number;
};

/**
 * Broadcasts a status message to every participant in the room. Events are
 * ephemeral, which is exactly right for progress updates tied to one run.
 */
export async function publishAiActivity(
  client: Liveblocks,
  roomId: string,
  runId: string,
  status: AiActivityStatus,
  message: string
): Promise<void> {
  const event: AiActivityEvent = {
    type: "ai-activity",
    runId,
    status,
    message,
    at: new Date().toISOString(),
  };

  await client.broadcastEvent(roomId, event);
}

/**
 * Sets the agent's ephemeral presence without a WebSocket connection. The
 * custom `displayName` / `cursorColor` keys match this app's UserMeta shape,
 * while `name` / `color` keep the presence readable to generic clients.
 */
export async function setAiPresence(
  client: Liveblocks,
  roomId: string,
  presence: {
    thinking: boolean;
    cursor: AiCursorPosition | null;
    ttl?: number;
  }
): Promise<void> {
  await client.setPresence(roomId, {
    userId: AI_AGENT_USER_ID,
    data: {
      cursor: presence.cursor,
      thinking: presence.thinking,
    },
    userInfo: {
      displayName: AI_AGENT_NAME,
      avatarUrl: null,
      cursorColor: AI_AGENT_CURSOR_COLOR,
      name: AI_AGENT_NAME,
      color: AI_AGENT_CURSOR_COLOR,
    },
    ttl: presence.ttl ?? PRESENCE_TTL_SECONDS,
  });
}

/** Stops the AI cursor/thinking state and lets the presence expire quickly. */
export async function clearAiPresence(
  client: Liveblocks,
  roomId: string
): Promise<void> {
  await setAiPresence(client, roomId, {
    thinking: false,
    cursor: null,
    ttl: CLEAR_PRESENCE_TTL_SECONDS,
  });
}
