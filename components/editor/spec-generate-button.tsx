"use client";

import { Loader2, WandSparkles } from "lucide-react";
import { useCallback, useState } from "react";

import {
  SpecRunTracker,
  type SpecRunResult,
} from "@/components/editor/spec-run-tracker";
import { Button } from "@/components/ui/button";
import { useAiChatMessages } from "@/hooks/use-ai-chat";
import { useCanvasSpecInput } from "@/hooks/use-canvas-spec-input";
import { useSpecRun } from "@/hooks/use-spec-run";
import type { SpecChatMessage } from "@/lib/spec-input";

/** Matches the server's chat-history limit in `lib/spec-input.ts`. */
const MAX_CHAT_HISTORY = 50;

interface SpecGenerateButtonProps {
  projectId: string;
  /** Called after a successful run so the spec list can reload. */
  onGenerated: () => void;
}

/**
 * Starts a spec generation run from the current room chat and canvas. Only
 * mounted once the `ai-chat` feed is ready, so `useAiChatMessages` always has
 * a feed to subscribe to.
 */
export function SpecGenerateButton({
  projectId,
  onGenerated,
}: SpecGenerateButtonProps) {
  const messages = useAiChatMessages();
  const { nodes, edges, isLoading: isCanvasLoading } = useCanvasSpecInput();
  const { runHandle, startRun, finishRun, isStarting, isRunning } = useSpecRun({
    roomId: projectId,
  });
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isBusy = isStarting || isRunning;

  const handleFinish = useCallback(
    (result: SpecRunResult) => {
      if (result.status === "complete") {
        setNotice("Spec generated. It now appears in the list.");
        onGenerated();
      } else {
        setError(result.message);
      }

      finishRun();
    },
    [finishRun, onGenerated]
  );

  const handleGenerate = useCallback(async () => {
    if (isBusy || isCanvasLoading) {
      return;
    }

    setError(null);
    setNotice(null);

    const chatHistory: SpecChatMessage[] = messages
      .slice(-MAX_CHAT_HISTORY)
      .map((message) => ({
        role: message.role,
        sender: message.sender,
        content: message.content,
        timestamp: message.timestamp,
      }));

    const result = await startRun({ chatHistory, nodes, edges });

    if (!result.ok) {
      setError(result.message);
    }
  }, [edges, isBusy, isCanvasLoading, messages, nodes, startRun]);

  return (
    <div className="flex flex-col gap-2">
      {runHandle ? (
        <SpecRunTracker
          key={runHandle.runId}
          runId={runHandle.runId}
          publicToken={runHandle.publicToken}
          onFinish={handleFinish}
        />
      ) : null}

      <Button
        type="button"
        size="lg"
        onClick={() => void handleGenerate()}
        disabled={isBusy || isCanvasLoading}
        aria-label={isBusy ? "Generating spec" : "Generate Spec"}
        className="w-full bg-brand text-background hover:bg-brand/80"
      >
        {isBusy ? (
          <Loader2 className="animate-spin" aria-hidden="true" />
        ) : (
          <WandSparkles data-icon="inline-start" aria-hidden="true" />
        )}
        {isBusy ? "Generating spec…" : "Generate Spec"}
      </Button>

      {error ? (
        <p role="alert" className="text-[11px] text-state-error">
          {error}
        </p>
      ) : null}

      {notice && !error ? (
        <p role="status" className="text-[11px] text-copy-faint">
          {notice}
        </p>
      ) : null}
    </div>
  );
}
