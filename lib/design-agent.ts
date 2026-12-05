import { tasks } from "@trigger.dev/sdk";

import type { designAgentTask } from "@/src/trigger/design-agent";

export const DESIGN_AGENT_TASK_ID = "design-agent";

export interface DesignAgentRun {
  runId: string;
}

/**
 * Triggers the design agent through Trigger.dev. The task instance itself is
 * never imported into the app bundle; only its type is used for payload
 * checking, and the run is addressed by its id.
 */
export async function triggerDesignAgent(
  prompt: string,
  roomId: string
): Promise<DesignAgentRun> {
  const handle = await tasks.trigger<typeof designAgentTask>(
    DESIGN_AGENT_TASK_ID,
    { prompt, roomId }
  );

  return { runId: handle.id };
}
