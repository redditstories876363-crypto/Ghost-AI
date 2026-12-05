"use client";

import { useFeedMessages, useOthers } from "@liveblocks/react";

import { useRoomFeedReady } from "@/hooks/use-room-feed";
import {
  AI_STATUS_FEED_ID,
  parseAiStatusFeedMessageData,
  type AiStatusFeedMessageData,
} from "@/types/tasks";

const STATUS_FEED_METADATA: Record<string, string | string[]> = {
  kind: "ai-status",
};

/**
 * Shared "AI is working" flag. `thinking` lives in presence, so the state is
 * ephemeral, visible to every room participant, and disappears when the AI
 * agent clears its presence (or its TTL expires).
 */
export function useAiIsWorking(): boolean {
  return useOthers((others) =>
    others.some((other) => other.presence.thinking)
  );
}

/**
 * Makes sure the room has its shared `ai-status-feed`. Feeds live on the room
 * server, so this is one feed for everyone rather than per-client realtime
 * state. Returns `false` until the feed is known to exist, which keeps the
 * message subscription from running against a missing feed.
 */
export function useAiStatusFeedReady(): boolean {
  return useRoomFeedReady(AI_STATUS_FEED_ID, STATUS_FEED_METADATA);
}

/**
 * Returns the most recent valid `ai-status-feed` message. Only the newest
 * payload is surfaced; full feed history never reaches the sidebar.
 */
export function useLatestAiStatusMessage(): AiStatusFeedMessageData | null {
  const result = useFeedMessages(AI_STATUS_FEED_ID, { limit: 20 });
  const messages = "messages" in result ? result.messages : undefined;

  if (!messages) {
    return null;
  }

  let latest: { data: AiStatusFeedMessageData; timestamp: number } | null =
    null;

  for (const message of messages) {
    const data = parseAiStatusFeedMessageData(message.data);

    if (!data) {
      continue;
    }

    const timestamp = Math.max(message.updatedAt, message.createdAt);

    if (!latest || timestamp >= latest.timestamp) {
      latest = { data, timestamp };
    }
  }

  return latest?.data ?? null;
}
