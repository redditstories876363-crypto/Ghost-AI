import { logger, metadata, schemaTask } from "@trigger.dev/sdk";

import { generateSpecPayloadSchema } from "../../lib/spec-input";
import { saveProjectSpec } from "../../lib/spec-storage";

import { describeError } from "./design-agent-errors";
import { generateTechnicalSpec } from "./generate-spec-prompt";

/**
 * Turns the canvas graph and chat context into a Markdown technical spec. The
 * task never mutates the canvas. The generated document is uploaded to Vercel
 * Blob and linked to the project through a `ProjectSpec` record, then returned
 * as the run output so the caller can use it immediately.
 */
export const generateSpecTask = schemaTask({
  id: "generate-spec",
  schema: generateSpecPayloadSchema,
  // A retry would call the model again for the same document.
  retry: { maxAttempts: 1 },
  run: async (payload, { ctx }) => {
    const runId = ctx.run.id;

    metadata.set("status", "generating");
    metadata.set("nodes", payload.nodes.length);
    metadata.set("edges", payload.edges.length);

    logger.info("Generating technical spec.", {
      runId,
      projectId: payload.projectId,
      roomId: payload.roomId,
      nodes: payload.nodes.length,
      edges: payload.edges.length,
      chatMessages: payload.chatHistory.length,
    });

    try {
      const spec = await generateTechnicalSpec(payload);

      logger.info("Generated technical spec.", {
        runId,
        characters: spec.length,
      });

      // Metadata (the blob URL) lives in Prisma; the document itself in Blob.
      const storedSpec = await saveProjectSpec(payload.projectId, spec);

      metadata.set("status", "complete");
      metadata.set("specLength", spec.length);
      metadata.set("specId", storedSpec.id);

      logger.info("Persisted technical spec.", {
        runId,
        specId: storedSpec.id,
      });

      return spec;
    } catch (error) {
      const message = describeError(
        error,
        "The spec task failed unexpectedly."
      );

      logger.error("Spec generation failed.", { runId, error: message });
      metadata.set("status", "error");
      metadata.set("error", message);

      throw error;
    }
  },
});
