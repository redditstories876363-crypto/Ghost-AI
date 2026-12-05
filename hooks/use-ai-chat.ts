"use client";

import {
  useCreateFeedMessage,
  useFeedMessages,
  useSelf,
} from "@liveblocks/react";
import { useCallback, useMemo, useRef, useState } from "react";

import { useRoomFeedReady } from "@/hooks/use-room-feed";
import { AI_AGENT_NAME } from "@/types/ai-activity";
import {
  AI_CHAT_FEED_ID,
  parseAiChatMessageData,
  type AiChatMessageData,
  type AiChatRole,
} from "@/types/tasks";

const CHAT_FEED_METADATA: Record<string, string | string[]> = {
  kind: "ai-chat",
};

/** A validated `ai-chat` message plus its server identity. */
export interface AiChatMessage extends AiChatMessageData {
  id: string;
  createdAt: number;
}

/**
 * Makes sure the room has its collaborative `ai-chat` feed. Separate from the
 * `ai-status-feed`, so chat messages never mix with AI progress updates.
 */
export function useAiChatFeedReady(): boolean {
  return useRoomFeedReady(AI_CHAT_FEED_ID, CHAT_FEED_METADATA);
}

/**
 * Subscribes to `ai-chat` and returns validated messages in chronological
 * order. Only call this after `useAiChatFeedReady` returns `true`, so the
 * subscription never runs against a missing feed.
 */
export function useAiChatMessages(): AiChatMessage[] {
  const result = useFeedMessages(AI_CHAT_FEED_ID, { limit: 50 });
  const feedMessages = "messages" in result ? result.messages : undefined;

  return useMemo(() => {
    if (!feedMessages) {
      return [];
    }

    const messages: AiChatMessage[] = [];

    for (const message of feedMessages) {
      const data = parseAiChatMessageData(message.data);

      if (!data) {
        continue;
      }

      messages.push({
        id: message.id,
        createdAt: message.createdAt,
        ...data,
      });
    }

    return messages.sort(
      (a, b) => a.timestamp - b.timestamp || a.createdAt - b.createdAt
    );
  }, [feedMessages]);
}

export interface AiChatPost {
  sender: string;
  role: AiChatRole;
  content: string;
}

interface PostAiChatMessageResult {
  /** Writes any validated chat payload (user or assistant) to the feed. */
  postMessage: (message: AiChatPost) => Promise<boolean>;
  /** Posts under the current participant's Liveblocks display name. */
  postUserMessage: (content: string) => Promise<boolean>;
  /** Posts as Ghost AI so run results and errors appear in the thread. */
  postAssistantMessage: (content: string) => Promise<boolean>;
  isSending: boolean;
  sendError: string | null;
}

/**
 * Writes chat messages into `ai-chat`. Every post returns `true` only when the
 * write succeeds, so the composer can decide whether to clear its draft and
 * the run tracker can report a failure that never reached the feed.
 */
export function usePostAiChatMessage(
  isReady: boolean
): PostAiChatMessageResult {
  const createFeedMessage = useCreateFeedMessage();
  const displayName = useSelf((me) => me.info.displayName);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const isSendingRef = useRef(false);

  const postMessage = useCallback(
    async (message: AiChatPost): Promise<boolean> => {
      const trimmed = message.content.trim();

      if (!trimmed || !isReady || isSendingRef.current) {
        return false;
      }

      isSendingRef.current = true;
      setIsSending(true);
      setSendError(null);

      try {
        await createFeedMessage(AI_CHAT_FEED_ID, {
          sender: message.sender,
          role: message.role,
          content: trimmed,
          timestamp: Date.now(),
        });

        return true;
      } catch {
        setSendError("Message failed to send. Please try again.");
        return false;
      } finally {
        isSendingRef.current = false;
        setIsSending(false);
      }
    },
    [createFeedMessage, isReady]
  );

  const sender = displayName ?? "Anonymous";

  const postUserMessage = useCallback(
    (content: string) => postMessage({ sender, role: "user", content }),
    [postMessage, sender]
  );

  const postAssistantMessage = useCallback(
    (content: string) =>
      postMessage({ sender: AI_AGENT_NAME, role: "assistant", content }),
    [postMessage]
  );

  return {
    postMessage,
    postUserMessage,
    postAssistantMessage,
    isSending,
    sendError,
  };
}
