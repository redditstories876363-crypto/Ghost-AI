"use client";

import {
  useAiStatusFeedReady,
  useLatestAiStatusMessage,
} from "@/hooks/use-ai-status";
import type { AiStatusFeedMessageData } from "@/types/tasks";

interface AiStatusBannerProps {
  /** The strip only exists while an AI run is active. */
  isVisible: boolean;
}

/**
 * Compact run-status strip shown directly above the chat composer. It reads
 * the newest `ai-status-feed` message and falls back to a short working label
 * when the feed has nothing to say yet.
 */
export function AiStatusBanner({ isVisible }: AiStatusBannerProps) {
  const isFeedReady = useAiStatusFeedReady();

  if (!isVisible) {
    return null;
  }

  if (!isFeedReady) {
    return <AiStatusRow text="Ghost AI is working…" />;
  }

  return <AiStatusFeedContent />;
}

function AiStatusFeedContent() {
  const latest = useLatestAiStatusMessage();
  const text = getAiStatusText(latest) ?? "Ghost AI is working…";

  return <AiStatusRow text={text} />;
}

function AiStatusRow({ text }: { text: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex shrink-0 items-center gap-2 bg-subtle/40 px-4 py-2"
    >
      <span className="relative flex size-2 shrink-0" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-chat-user opacity-75" />
        <span className="relative inline-flex size-2 rounded-full bg-chat-user" />
      </span>
      <span className="truncate text-xs text-copy-secondary">{text}</span>
    </div>
  );
}

function getAiStatusText(
  message: AiStatusFeedMessageData | null
): string | null {
  if (!message) {
    return null;
  }

  if (message.text) {
    return message.text;
  }

  switch (message.status) {
    case "running":
      return "Ghost AI is working…";
    case "complete":
      return "Ghost AI finished.";
    case "error":
      return "Ghost AI ran into an error.";
    default:
      return null;
  }
}
