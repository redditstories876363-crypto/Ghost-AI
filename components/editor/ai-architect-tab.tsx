"use client";

import { Bot, SendHorizontal } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const STARTER_PROMPTS = [
  "Design an e-commerce backend",
  "Create a chat app architecture",
  "Build a CI/CD pipeline",
] as const;

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export function AiArchitectTab() {
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const nextMessageId = useRef(0);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = chatScrollRef.current;

    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages]);

  const sendMessage = useCallback((content: string) => {
    const prompt = content.trim();

    if (!prompt) {
      return;
    }

    nextMessageId.current += 1;
    setMessages((current) => [
      ...current,
      {
        id: `message-${nextMessageId.current}`,
        role: "user",
        content: prompt,
      },
    ]);
    setDraft("");
  }, []);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if (
        event.key !== "Enter" ||
        event.shiftKey ||
        event.nativeEvent.isComposing
      ) {
        return;
      }

      event.preventDefault();
      sendMessage(event.currentTarget.value);
    },
    [sendMessage]
  );

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      sendMessage(draft);
    },
    [draft, sendMessage]
  );

  const isEmpty = messages.length === 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={chatScrollRef}
        className="min-h-0 flex-1 overflow-y-auto px-4 py-4"
      >
        {isEmpty ? (
          <EmptyConversation onSelectPrompt={sendMessage} />
        ) : (
          <div className="flex flex-col gap-3" aria-live="polite">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  message.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                <p
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3 py-2 text-sm leading-relaxed break-words whitespace-pre-wrap",
                    message.role === "user"
                      ? "border-2 border-brand/50 bg-brand-dim text-copy-primary"
                      : "border border-surface-border bg-elevated text-ai-text"
                  )}
                >
                  {message.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="shrink-0 border-t border-surface-border p-3"
      >
        <div className="flex items-end gap-2">
          <Textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            rows={3}
            aria-label="Message Ghost AI"
            placeholder="Describe the system you want to design…"
            className="max-h-40 min-h-[72px] flex-1 resize-none text-sm text-copy-primary placeholder:text-copy-faint"
          />
          <Button
            type="submit"
            size="icon-lg"
            aria-label="Send message"
            disabled={!draft.trim()}
            className="bg-brand text-background hover:bg-brand/80"
          >
            <SendHorizontal aria-hidden="true" />
          </Button>
        </div>
        <p className="mt-2 text-[11px] text-copy-faint">
          Enter to send · Shift+Enter for a new line
        </p>
      </form>
    </div>
  );
}

function EmptyConversation({
  onSelectPrompt,
}: {
  onSelectPrompt: (prompt: string) => void;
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
