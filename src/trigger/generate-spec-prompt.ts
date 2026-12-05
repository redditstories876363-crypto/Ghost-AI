import { generateText } from "ai";

import type { GenerateSpecPayload } from "../../lib/spec-input";

import { createOpenCodeModel } from "./opencode";

const SYSTEM_PROMPT = `You are Ghost AI, a staff-level software architect. You receive a system-design canvas (nodes and edges) plus the team's chat history, and you write the technical specification for the system they describe.

Rules:
- Return only the Markdown document. No preamble and no code fences around the whole document.
- Start with a single H1 title.
- Ground every section in the provided canvas and chat. Do not invent unrelated features or components.
- Refer to components by their canvas labels.
- When information is missing, record it under "Assumptions & Open Questions" instead of guessing silently.
- Use short paragraphs, bullet lists, and tables where they make the spec easier to scan.

Use this structure:
# <System name>
## Overview
## Goals
## System Components
## Data Flow
## Interfaces & APIs
## Data Model
## Non-Functional Requirements
## Security & Access Control
## Assumptions & Open Questions`;

/**
 * Calls OpenCode Go and returns the generated Markdown document. The output is
 * plain text, not structured data, so no schema is needed.
 */
export async function generateTechnicalSpec(
  payload: GenerateSpecPayload
): Promise<string> {
  const result = await generateText({
    model: createOpenCodeModel(),
    system: SYSTEM_PROMPT,
    prompt: buildSpecPrompt(payload),
    temperature: 0.2,
    maxOutputTokens: 8_000,
  });

  const spec = result.text.trim();

  if (spec.length === 0) {
    throw new Error("The spec model returned an empty document.");
  }

  return spec;
}

function buildSpecPrompt(payload: GenerateSpecPayload): string {
  const nodes = payload.nodes.map((node) => ({
    id: node.id,
    label: node.data.label || "Untitled node",
    shape: node.data.shape,
    color: node.data.color,
    position: node.position,
  }));
  const edges = payload.edges.map((edge) => ({
    source: edge.source,
    target: edge.target,
    label: edge.data.label,
  }));

  const canvas =
    nodes.length === 0 && edges.length === 0
      ? "The canvas is empty."
      : `Canvas nodes:\n${JSON.stringify(nodes, null, 2)}\n\nCanvas edges:\n${JSON.stringify(
          edges,
          null,
          2
        )}`;

  return `${canvas}\n\nChat history (oldest first):\n${formatChatHistory(payload)}`;
}

function formatChatHistory(payload: GenerateSpecPayload): string {
  if (payload.chatHistory.length === 0) {
    return "No chat history was provided.";
  }

  return payload.chatHistory
    .map((message) => {
      const author =
        message.sender ?? (message.role === "assistant" ? "Ghost AI" : "User");

      return `${author} (${message.role}): ${message.content}`;
    })
    .join("\n");
}
