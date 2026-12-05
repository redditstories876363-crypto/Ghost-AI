import { z } from "zod";

import {
  DEFAULT_NODE_COLOR,
  NODE_COLORS,
  NODE_SHAPES,
  type CanvasNodeColor,
} from "./canvas-schema";
import type { JsonObject } from "./project-input";

/**
 * Request and task payload contracts for spec generation. The route validates
 * client input with the request schema; the Trigger.dev task re-validates its
 * payload with the fuller schema before the model is called.
 */

const MAX_ID_LENGTH = 200;
const MAX_LABEL_LENGTH = 200;
const MAX_CHAT_MESSAGES = 50;
const MAX_CANVAS_NODES = 200;
const MAX_CANVAS_EDGES = 400;
const MAX_MESSAGE_LENGTH = 4_000;

const NODE_COLOR_VALUES = Object.keys(NODE_COLORS) as [
  CanvasNodeColor,
  ...CanvasNodeColor[],
];

const nodeColorSchema = z.enum(NODE_COLOR_VALUES);
const nodeShapeSchema = z.enum(NODE_SHAPES);

export const specChatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  sender: z.string().trim().min(1).max(MAX_ID_LENGTH).optional(),
  content: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH),
  timestamp: z.number().int().nonnegative().optional(),
});

export const specNodeSchema = z.object({
  id: z.string().trim().min(1).max(MAX_ID_LENGTH),
  data: z
    .object({
      label: z.string().max(MAX_LABEL_LENGTH).default(""),
      color: nodeColorSchema.default(DEFAULT_NODE_COLOR),
      shape: nodeShapeSchema.default("rectangle"),
    })
    .default({
      label: "",
      color: DEFAULT_NODE_COLOR,
      shape: "rectangle",
    }),
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
  width: z.number().positive().optional(),
  height: z.number().positive().optional(),
  style: z
    .object({
      width: z.number().positive().optional(),
      height: z.number().positive().optional(),
    })
    .optional(),
});

export const specEdgeSchema = z.object({
  id: z.string().trim().min(1).max(MAX_ID_LENGTH),
  source: z.string().trim().min(1).max(MAX_ID_LENGTH),
  target: z.string().trim().min(1).max(MAX_ID_LENGTH),
  data: z
    .object({
      label: z.string().max(MAX_LABEL_LENGTH).default(""),
    })
    .default({ label: "" }),
});

const specContextSchema = z.object({
  chatHistory: z.array(specChatMessageSchema).max(MAX_CHAT_MESSAGES).default([]),
  nodes: z.array(specNodeSchema).max(MAX_CANVAS_NODES).default([]),
  edges: z.array(specEdgeSchema).max(MAX_CANVAS_EDGES).default([]),
});

/** `POST /api/ai/spec`: the project is resolved from `roomId`, never sent. */
export const specRequestSchema = specContextSchema.extend({
  roomId: z.string().trim().min(1).max(MAX_ID_LENGTH),
});

/** Payload handed to the `generate-spec` task after access checks pass. */
export const generateSpecPayloadSchema = specContextSchema.extend({
  projectId: z.string().trim().min(1).max(MAX_ID_LENGTH),
  roomId: z.string().trim().min(1).max(MAX_ID_LENGTH),
});

export const specTokenRequestSchema = z.object({
  runId: z.string().trim().min(1).max(MAX_ID_LENGTH),
});

export type SpecChatMessage = z.infer<typeof specChatMessageSchema>;
export type SpecNode = z.infer<typeof specNodeSchema>;
export type SpecEdge = z.infer<typeof specEdgeSchema>;
export type SpecRequest = z.infer<typeof specRequestSchema>;
export type GenerateSpecPayload = z.infer<typeof generateSpecPayloadSchema>;

export type SpecRequestResult =
  | { ok: true; value: SpecRequest }
  | { ok: false; message: string };

export type SpecTokenRequestResult =
  | { ok: true; runId: string }
  | { ok: false; message: string };

export function parseSpecRequest(body: JsonObject): SpecRequestResult {
  const result = specRequestSchema.safeParse(body);

  return result.success
    ? { ok: true, value: result.data }
    : { ok: false, message: describeIssue(result.error) };
}

export function parseSpecTokenRequest(
  body: JsonObject
): SpecTokenRequestResult {
  const result = specTokenRequestSchema.safeParse(body);

  return result.success
    ? { ok: true, runId: result.data.runId }
    : { ok: false, message: describeIssue(result.error) };
}

function describeIssue(error: z.ZodError): string {
  const issue = error.issues[0];

  if (!issue) {
    return "Invalid request body.";
  }

  return issue.path.length > 0
    ? `Invalid ${issue.path.join(".")}: ${issue.message}`
    : issue.message;
}
