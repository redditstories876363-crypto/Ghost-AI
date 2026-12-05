"use client";

import { Bot, Loader2, SendHorizontal } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import { AiStatusBanner } from "@/components/editor/ai-status-banner";
import {
  DesignRunTracker,
  type DesignRunResult,
} from "@/components/editor/design-run-tracker";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  useAiChatFeedReady,
  useAiChatMessages,
  usePostAiChatMessage,
  type AiChatMessage,
} from "@/hooks/use-ai-chat";
import { useDesignRun } from "@/hooks/use-design-run";
import { cn } from "@/lib/utils";

const STARTER_PROMPTS = [
  "Design an e-commerce backend",
  "Create a chat app architecture",
  "Build a CI/CD pipeline",
] as const;

const CHAT_TIME_FORMATTER = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
});

interface AiArchitectTabProps {
  /** Project ID, which doubles as the Liveblocks room ID. */
  roomId: string;
  /** Shared AI generation state from Liveblocks presence. */
  isAiWorking: boolean;
}

export function AiArchitectTab({
  roomId,
  isAiWorking,
}: AiArchitectTabProps) {
  const isChatReady = useAiChatFeedReady();
  const {
    postUserMessage,
    postAssistantMessage,
    isSending,
    sendError,
  } = usePostAiChatMessage(isChatReady);
  const { runHandle, startRun, finishRun, isRunning } = useDesignRun({
    roomId,
  });
  const [draft, setDraft] = useState("");

  const isBusy = isAiWorking || isSending || isRunning;

  const handleRunFinish = useCallback(
    async (result: DesignRunResult) => {
      await postAssistantMessage(result.message);
      finishRun();
    },
    [finishRun, postAssistantMessage]
  );

  const send = useCallback(
    async (content: string) => {
      const trimmed = content.trim();

      if (!trimmed || isBusy || !isChatReady) {
        return;
      }

      const posted = await postUserMessage(trimmed);

      if (posted) {
        setDraft("");
      }

      const started = await startRun(trimmed);

      if (!started.ok) {
        await postAssistantMessage(started.message);
      }
    },
    [isBusy, isChatReady, postAssistantMessage, postUserMessage, startRun]
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (
        isBusy ||
        event.key !== "Enter" ||
        event.shiftKey ||
        event.nativeEvent.isComposing
      ) {
        return;
      }

      event.preventDefault();
      void send(event.currentTarget.value);
    },
    [isBusy, send]
  );

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      void send(draft);
    },
    [draft, send]
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {runHandle ? (
        <DesignRunTracker
          key={runHandle.runId}
          runId={runHandle.runId}
          publicToken={runHandle.publicToken}
          onFinish={handleRunFinish}
        />
      ) : null}

      {isChatReady ? (
        <AiChatThread
          onSelectPrompt={(prompt) => void send(prompt)}
          isDisabled={isBusy}
        />
      ) : (
        <div className="flex min-h-0 flex-1 items-center justify-center px-4 text-center text-xs text-copy-faint">
          Connecting to room chat…
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="shrink-0 border-t border-surface-border"
      >
        <AiStatusBanner isVisible={isRunning || isAiWorking} />

        <div className="p-3">
          <div className="flex items-end gap-2">
            <Textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleKeyDown}
              rows={3}
              disabled={isBusy}
              aria-label="Message the room"
              placeholder={
                isBusy
                  ? "Ghost AI is working…"
                  : "Describe the system you want to design…"
              }
              className="max-h-40 min-h-[72px] flex-1 resize-none text-sm text-copy-primary placeholder:text-copy-faint"
            />
            <Button
              type="submit"
              size="icon-lg"
              aria-label={isBusy ? "Ghost AI is working" : "Send message"}
              disabled={isBusy || !isChatReady || !draft.trim()}
              className="bg-chat-user text-chat-user-foreground hover:bg-chat-user/90"
            >
              {isBusy ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <SendHorizontal aria-hidden="true" />
              )}
            </Button>
          </div>
          {sendError ? (
            <p role="alert" className="mt-2 text-[11px] text-state-error">
              {sendError}
            </p>
          ) : (
            <p className="mt-2 text-[11px] text-copy-faint">
              Enter to send · Shift+Enter for a new line
            </p>
          )}
        </div>
      </form>
    </div>
  );
}

function AiChatThread({
  onSelectPrompt,
  isDisabled,
}: {
  onSelectPrompt: (prompt: string) => void;
  isDisabled: boolean;
}) {
  const messages = useAiChatMessages();
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = chatScrollRef.current;

    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages]);

  return (
    <div
      ref={chatScrollRef}
      className="min-h-0 flex-1 overflow-y-auto px-4 py-4"
    >
      {messages.length === 0 ? (
        <EmptyConversation
          onSelectPrompt={onSelectPrompt}
          isDisabled={isDisabled}
        />
      ) : (
        <div className="flex flex-col gap-3" aria-live="polite">
          {messages.map((message) => (
            <ChatMessageRow key={message.id} message={message} />
          ))}
        </div>
      )}
    </div>
  );
}

function ChatMessageRow({ message }: { message: AiChatMessage }) {
  const sentAt = new Date(message.timestamp);
  const isValidDate = !Number.isNaN(sentAt.getTime());

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-2 px-1">
        <span className="truncate text-xs font-medium text-copy-secondary">
          {message.sender}
        </span>
        {isValidDate ? (
          <time
            dateTime={sentAt.toISOString()}
            className="shrink-0 text-[11px] text-copy-faint"
          >
            {CHAT_TIME_FORMATTER.format(sentAt)}
          </time>
        ) : null}
      </div>
      <p
        className={cn(
          "max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed break-words whitespace-pre-wrap self-start",
          message.role === "assistant"
            ? "border border-surface-border bg-elevated text-ai-text"
            : "border border-chat-user bg-chat-user text-chat-user-foreground"
        )}
      >
        {message.content}
      </p>
    </div>
  );
}

function EmptyConversation({
  onSelectPrompt,
  isDisabled,
}: {
  onSelectPrompt: (prompt: string) => void;
  isDisabled: boolean;
}) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-4 text-center">
      <div className="flex size-12 items-center justify-center rounded-xl border border-surface-border-subtle bg-subtle">
        <Bot className="h-8 w-8 text-ai-text" aria-hidden="true" />
      </div>

      <div className="space-y-1">
        <p className="text-sm font-medium text-copy-secondary">
          Start with a prompt
        </p>
        <p className="text-xs leading-relaxed text-copy-muted">
          Describe a system and Ghost AI will map it onto the canvas.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {STARTER_PROMPTS.map((prompt) => (
          <Button
            key={prompt}
            type="button"
            variant="ghost"
            size="sm"
            disabled={isDisabled}
            onClick={() => onSelectPrompt(prompt)}
            className="h-auto rounded-full bg-subtle px-3 py-1.5 text-xs font-normal whitespace-normal text-ai-text hover:bg-subtle/70 hover:text-ai-text"
          >
            {prompt}
          </Button>
        ))}
      </div>
    </div>
  );
}
