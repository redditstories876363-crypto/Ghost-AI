import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { randomUUID } from "node:crypto";

export const DEFAULT_OPENCODE_BASE_URL =
  "https://opencode.ai/inference/go/openai/v1";

/** The default model on the OpenCode Go plan. */
export const DEFAULT_OPENCODE_MODEL = "deepseek-v4.1-flash";

/**
 * Creates the OpenCode Go chat model shared by the AI tasks. Credentials are
 * read at call time so the worker only needs them when a task actually runs.
 */
export function createOpenCodeModel() {
  const apiKey = process.env.OPENCODE_API_KEY?.trim();

  if (!apiKey) {
    throw new Error(
      "OPENCODE_API_KEY is not set. Add it to the Trigger.dev environment."
    );
  }

  const provider = createOpenAICompatible({
    name: "opencode-go",
    baseURL:
      process.env.OPENCODE_BASE_URL?.trim() || DEFAULT_OPENCODE_BASE_URL,
    apiKey,
    headers: {
      // A stable identifier per run, as recommended by the OpenCode API.
      "x-opencode-session": randomUUID(),
    },
  });

  return provider(process.env.OPENCODE_MODEL?.trim() || DEFAULT_OPENCODE_MODEL);
}
