import { tasks } from "@trigger.dev/sdk";

import type { GenerateSpecPayload } from "@/lib/spec-input";
import type { generateSpecTask } from "@/src/trigger/generate-spec";

export const GENERATE_SPEC_TASK_ID = "generate-spec";

export interface SpecAgentRun {
  runId: string;
}

/**
 * Triggers spec generation through Trigger.dev. Only the task type is imported
 * here so the worker code never enters the Next.js bundle.
 */
export async function triggerSpecGeneration(
  payload: GenerateSpecPayload
): Promise<SpecAgentRun> {
  const handle = await tasks.trigger<typeof generateSpecTask>(
    GENERATE_SPEC_TASK_ID,
    payload
  );

  return { runId: handle.id };
}
