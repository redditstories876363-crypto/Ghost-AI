import { logger, metadata, task } from "@trigger.dev/sdk";

import { getLiveblocksClient } from "../../lib/liveblocks";
import type { AiActivityStatus } from "../../types/ai-activity";

import { applyDesignPlan } from "./design-agent-actions";
import { loadCanvasState } from "./design-agent-canvas";
import { describeError } from "./design-agent-errors";
import {
  findPlanFocus,
  generateDesignPlan,
  summarizeStats,
} from "./design-agent-plan";
import {
  clearAiPresence,
  publishAiActivity,
  setAiPresence,
  type AiCursorPosition,
} from "./design-agent-status";

export interface DesignAgentPayload {
  /** Natural-language description of the system to design. */
  prompt: string;
  /** Liveblocks room (and project) the generated design will be applied to. */
  roomId: string;
}

/**
 * Turns a prompt into canvas updates:
 * interpret the request with OpenCode Go, apply the validated plan through
 * Liveblocks' flow utilities, and keep participants informed through the
 * shared activity feed and the agent's presence.
 */
export const designAgentTask = task({
  id: "design-agent",
  // A retry would regenerate the plan on top of the first attempt's writes.
  retry: { maxAttempts: 1 },
  run: async (payload: DesignAgentPayload, { ctx }) => {
    const client = getLiveblocksClient();
    const roomId = payload.roomId;
    const runId = ctx.run.id;

    const notify = async (status: AiActivityStatus, message: string) => {
      try {
        await publishAiActivity(client, roomId, runId, status, message);
      } catch (error) {
        logger.warn("Could not publish AI activity.", {
          runId,
          status,
          error: describeError(error),
        });
      }
    };

    const updatePresence = async (
      thinking: boolean,
      cursor: AiCursorPosition | null
    ) => {
      try {
        await setAiPresence(client, roomId, { thinking, cursor });
      } catch (error) {
        logger.warn("Could not update AI presence.", {
          runId,
          error: describeError(error),
        });
      }
    };

    try {
      await updatePresence(true, null);
      await notify("thinking", "Ghost AI is reading the canvas…");
      metadata.set("status", "thinking");

      const canvas = await loadCanvasState(client, roomId);

      await notify("generating", "Ghost AI is drafting the design…");
      metadata.set("status", "generating");

      const plan = await generateDesignPlan({
        prompt: payload.prompt,
        canvas,
      });
      const focus = findPlanFocus(plan);

      if (focus) {
        await updatePresence(true, focus);
      }

      await notify("applying", "Ghost AI is updating the canvas…");
      metadata.set("status", "applying");

      const stats = await applyDesignPlan({
        client,
        roomId,
        actions: plan.actions,
      });
      const message = summarizeStats(stats);

      await notify("complete", message);
      metadata.set("status", "complete");
      metadata.set("summary", plan.summary);
      metadata.set("nodesAdded", stats.addedNodes);
      metadata.set("edgesAdded", stats.addedEdges);

      return { summary: plan.summary, message, ...stats };
    } catch (error) {
      const message = describeError(error);

      logger.error("Design agent failed.", { runId, roomId, error: message });
      await notify("error", `Ghost AI could not update the canvas: ${message}`);
      metadata.set("status", "error");
      metadata.set("error", message);

      throw error;
    } finally {
      // Runs on success and failure so a stale AI cursor never lingers.
      try {
        await clearAiPresence(client, roomId);
      } catch (error) {
        logger.warn("Could not clear AI presence.", {
          runId,
          error: describeError(error),
        });
      }
    }
  },
});
