import { generateText, jsonSchema, Output } from "ai";
import type { JSONSchema7 } from "json-schema";

import {
  NODE_COLORS,
  NODE_SHAPES,
  type CanvasNodeShape,
} from "../../lib/canvas-schema";
import { SHAPE_DEFAULT_SIZES } from "../../lib/canvas-shapes";

import {
  CANVAS_HANDLES,
  parseDesignPlan,
  type DesignPlan,
  type DesignStats,
} from "./design-agent-actions";
import type { CanvasPromptState } from "./design-agent-canvas";
import { createOpenCodeModel } from "./opencode";

const SHAPE_RULES = (Object.keys(SHAPE_DEFAULT_SIZES) as CanvasNodeShape[])
  .map((shape) => {
    const size = SHAPE_DEFAULT_SIZES[shape];
    return `- ${shape}: ${size.width}x${size.height}`;
  })
  .join("\n");

const SYSTEM_PROMPT = `You are Ghost AI, the design agent for a collaborative system-design canvas.

You receive the current canvas as JSON and a user request. Return a JSON object with this exact shape:
{
  "summary": "one or two sentences describing the design",
  "actions": [ ... ]
}

Each action is one of:
{"action":"add_node","id":"kebab-case-id","label":"Short label","shape":"rectangle","color":"blue","position":{"x":0,"y":0},"size":{"width":160,"height":88}}
{"action":"move_node","id":"existing-id","position":{"x":0,"y":0}}
{"action":"resize_node","id":"existing-id","size":{"width":160,"height":88}}
{"action":"update_node_data","id":"existing-id","label":"New label","color":"green","shape":"pill"}
{"action":"delete_node","id":"existing-id"}
{"action":"add_edge","id":"source-id--target-id","source":"source-id","target":"target-id","sourceHandle":"right","targetHandle":"left","label":""}
{"action":"delete_edge","id":"edge-id"}

Allowed shapes: ${NODE_SHAPES.join(", ")}.
Allowed colors: ${Object.keys(NODE_COLORS).join(", ")}.
Allowed handles: ${CANVAS_HANDLES.join(", ")}.

Design rules:
- Lay the design out left-to-right: clients and entry points on the left, processing in the middle, storage on the right.
- Space columns 280-360 units apart and rows 140-200 units apart. Never overlap nodes.
- Use the default sizes below unless a node needs more room for its label:
${SHAPE_RULES}
- Keep labels short (2-4 words, at most 40 characters).
- Choose shapes by role: hexagon = external system or client, pill = service or process, rectangle = component, diamond = gateway or decision, circle = event or endpoint, cylinder = database or storage.
- Choose colors by role: blue = client or gateway, green = service, purple = auth or identity, orange = queue or async flow, red = database or storage, pink and teal = optional accents, neutral = uncategorized.
- Add an edge for every meaningful connection. Label async, event, and protocol-specific links.
- New node ids must be unique kebab-case. Edge ids should be "<source>--<target>", adding a suffix for parallel edges.
- When the canvas already has nodes, extend it: keep existing ids and positions unless the request asks to change them.
- Only include actions that change the canvas. Do not repeat unchanged nodes.
- Return only the JSON object, with no prose and no markdown fences.`;

const DESIGN_PLAN_SCHEMA: JSONSchema7 = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "actions"],
  properties: {
    summary: {
      type: "string",
      description: "One or two sentences describing the design.",
    },
    actions: {
      type: "array",
      maxItems: 80,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["action"],
        properties: {
          action: {
            type: "string",
            enum: [
              "add_node",
              "move_node",
              "resize_node",
              "update_node_data",
              "delete_node",
              "add_edge",
              "delete_edge",
            ],
          },
          id: {
            type: "string",
            description: "Node or edge id. New ids are kebab-case.",
          },
          label: { type: "string" },
          shape: { type: "string", enum: [...NODE_SHAPES] },
          color: {
            type: "string",
            enum: Object.keys(NODE_COLORS),
          },
          position: {
            type: "object",
            additionalProperties: false,
            required: ["x", "y"],
            properties: {
              x: { type: "number" },
              y: { type: "number" },
            },
          },
          size: {
            type: "object",
            additionalProperties: false,
            required: ["width", "height"],
            properties: {
              width: { type: "number" },
              height: { type: "number" },
            },
          },
          source: { type: "string" },
          target: { type: "string" },
          sourceHandle: { type: "string", enum: [...CANVAS_HANDLES] },
          targetHandle: { type: "string", enum: [...CANVAS_HANDLES] },
        },
      },
    },
  },
};

export interface GenerateDesignPlanOptions {
  prompt: string;
  canvas: CanvasPromptState;
}

/** Calls OpenCode Go and validates the returned plan. */
export async function generateDesignPlan({
  prompt,
  canvas,
}: GenerateDesignPlanOptions): Promise<DesignPlan> {
  const result = await generateText({
    model: createOpenCodeModel(),
    system: SYSTEM_PROMPT,
    prompt: buildUserPrompt(prompt, canvas),
    output: Output.object({
      schema: jsonSchema(DESIGN_PLAN_SCHEMA),
    }),
    temperature: 0.2,
    maxOutputTokens: 6_000,
  });

  const { plan, dropped } = parseDesignPlan(result.output);

  if (dropped > 0 && plan.actions.length === 0) {
    throw new Error(
      "The design model returned actions, but none were valid canvas updates."
    );
  }

  return plan;
}

/** Returns the canvas point the agent should point at while it works. */
export function findPlanFocus(plan: DesignPlan): { x: number; y: number } | null {
  for (const action of plan.actions) {
    if (action.action !== "add_node") {
      continue;
    }

    const size =
      action.size ?? SHAPE_DEFAULT_SIZES[action.shape];

    return {
      x: action.position.x + size.width / 2,
      y: action.position.y + size.height / 2,
    };
  }

  return null;
}

export function summarizeStats(stats: DesignStats): string {
  const changes: string[] = [];

  if (stats.addedNodes > 0) {
    changes.push(
      `${stats.addedNodes} ${stats.addedNodes === 1 ? "node" : "nodes"} added`
    );
  }
  if (stats.addedEdges > 0) {
    changes.push(
      `${stats.addedEdges} ${stats.addedEdges === 1 ? "edge" : "edges"} added`
    );
  }
  if (stats.updatedNodes > 0) {
    changes.push(
      `${stats.updatedNodes} ${
        stats.updatedNodes === 1 ? "node" : "nodes"
      } updated`
    );
  }
  if (stats.removedNodes > 0) {
    changes.push(
      `${stats.removedNodes} ${
        stats.removedNodes === 1 ? "node" : "nodes"
      } removed`
    );
  }
  if (stats.removedEdges > 0) {
    changes.push(
      `${stats.removedEdges} ${
        stats.removedEdges === 1 ? "edge" : "edges"
      } removed`
    );
  }

  return changes.length > 0
    ? `Design complete: ${changes.join(", ")}.`
    : "Design complete: no canvas changes were needed.";
}

function buildUserPrompt(prompt: string, canvas: CanvasPromptState): string {
  const canvasJson =
    canvas.nodes.length === 0 && canvas.edges.length === 0
      ? "The canvas is empty."
      : JSON.stringify(canvas, null, 2);

  return `Current canvas:\n${canvasJson}\n\nUser request:\n${prompt}`;
}
