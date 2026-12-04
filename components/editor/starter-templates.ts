import { SHAPE_DEFAULT_SIZES } from "@/lib/canvas-shapes";
import {
  CANVAS_EDGE_MARKER,
  CANVAS_EDGE_TYPE,
  type CanvasEdge,
  type CanvasNode,
  type CanvasNodeColor,
  type CanvasNodeShape,
} from "@/types/canvas";

export interface CanvasTemplate {
  id: string;
  name: string;
  description: string;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
}

interface TemplateNodeSpec {
  id: string;
  label: string;
  shape: CanvasNodeShape;
  color: CanvasNodeColor;
  x: number;
  y: number;
}

interface TemplateEdgeSpec {
  source: string;
  target: string;
  label?: string;
}

interface CanvasTemplateSpec {
  id: string;
  name: string;
  description: string;
  nodes: TemplateNodeSpec[];
  edges: TemplateEdgeSpec[];
}

interface PlacedNode {
  x: number;
  y: number;
  width: number;
  height: number;
}

const DEFAULT_HANDLES = { sourceHandle: "right", targetHandle: "left" } as const;

/**
 * Copies template data before it enters shared canvas state, so canvas edits
 * can never reach the module-level template objects.
 */
export function instantiateTemplate(template: CanvasTemplate): {
  nodes: CanvasNode[];
  edges: CanvasEdge[];
} {
  return {
    nodes: template.nodes.map((node) => ({
      ...node,
      position: { ...node.position },
      data: { ...node.data },
    })),
    edges: template.edges.map((edge) => ({
      ...edge,
      data: { label: edge.data?.label ?? "" },
    })),
  };
}

export const CANVAS_TEMPLATES: CanvasTemplate[] = [
  createTemplate({
    id: "microservices",
    name: "Microservices",
    description:
      "Client, gateway, and per-domain services with their own databases and an async event queue.",
    nodes: [
      {
        id: "microservices-client",
        label: "Web Client",
        shape: "hexagon",
        color: "orange",
        x: 0,
        y: 200,
      },
      {
        id: "microservices-gateway",
        label: "API Gateway",
        shape: "diamond",
        color: "blue",
        x: 300,
        y: 192,
      },
      {
        id: "microservices-auth",
        label: "Auth Service",
        shape: "rectangle",
        color: "purple",
        x: 600,
        y: 40,
      },
      {
        id: "microservices-users",
        label: "Users Service",
        shape: "rectangle",
        color: "green",
        x: 600,
        y: 180,
      },
      {
        id: "microservices-orders",
        label: "Orders Service",
        shape: "rectangle",
        color: "green",
        x: 600,
        y: 320,
      },
      {
        id: "microservices-auth-db",
        label: "Auth DB",
        shape: "cylinder",
        color: "red",
        x: 900,
        y: 36,
      },
      {
        id: "microservices-users-db",
        label: "Users DB",
        shape: "cylinder",
        color: "teal",
        x: 900,
        y: 176,
      },
      {
        id: "microservices-orders-db",
        label: "Orders DB",
        shape: "cylinder",
        color: "teal",
        x: 900,
        y: 316,
      },
      {
        id: "microservices-queue",
        label: "Event Queue",
        shape: "pill",
        color: "pink",
        x: 880,
        y: 460,
      },
      {
        id: "microservices-notifications",
        label: "Notification Worker",
        shape: "rectangle",
        color: "neutral",
        x: 1180,
        y: 448,
      },
    ],
    edges: [
      { source: "microservices-client", target: "microservices-gateway" },
      { source: "microservices-gateway", target: "microservices-auth" },
      { source: "microservices-gateway", target: "microservices-users" },
      { source: "microservices-gateway", target: "microservices-orders" },
      { source: "microservices-auth", target: "microservices-auth-db" },
      { source: "microservices-users", target: "microservices-users-db" },
      { source: "microservices-orders", target: "microservices-orders-db" },
      { source: "microservices-orders", target: "microservices-queue" },
      { source: "microservices-queue", target: "microservices-notifications" },
    ],
  }),
  createTemplate({
    id: "cicd-pipeline",
    name: "CI/CD Pipeline",
    description:
      "Commit-to-production pipeline from source control through tests, staging, and monitoring.",
    nodes: [
      {
        id: "cicd-push",
        label: "Git Push",
        shape: "circle",
        color: "blue",
        x: 0,
        y: 96,
      },
      {
        id: "cicd-repository",
        label: "Repository",
        shape: "cylinder",
        color: "purple",
        x: 196,
        y: 96,
      },
      {
        id: "cicd-build",
        label: "Build",
        shape: "rectangle",
        color: "orange",
        x: 396,
        y: 100,
      },
      {
        id: "cicd-tests",
        label: "Test Suite",
        shape: "diamond",
        color: "green",
        x: 636,
        y: 72,
      },
      {
        id: "cicd-staging",
        label: "Staging",
        shape: "pill",
        color: "teal",
        x: 860,
        y: 112,
      },
      {
        id: "cicd-integration",
        label: "Integration Tests",
        shape: "diamond",
        color: "pink",
        x: 1060,
        y: 72,
      },
      {
        id: "cicd-production",
        label: "Production",
        shape: "pill",
        color: "green",
        x: 1300,
        y: 112,
      },
      {
        id: "cicd-monitoring",
        label: "Monitoring",
        shape: "hexagon",
        color: "red",
        x: 1500,
        y: 80,
      },
    ],
    edges: [
      { source: "cicd-push", target: "cicd-repository", label: "commit" },
      { source: "cicd-repository", target: "cicd-build" },
      { source: "cicd-build", target: "cicd-tests" },
      { source: "cicd-tests", target: "cicd-staging", label: "pass" },
      { source: "cicd-staging", target: "cicd-integration" },
      { source: "cicd-integration", target: "cicd-production", label: "pass" },
      { source: "cicd-production", target: "cicd-monitoring", label: "alerts" },
    ],
  }),
  createTemplate({
    id: "event-driven",
    name: "Event-Driven System",
    description:
      "Producers publish to a central event bus that fans out to services, an event store, and a dead-letter queue.",
    nodes: [
      {
        id: "event-driven-producer",
        label: "Order Producer",
        shape: "circle",
        color: "purple",
        x: 0,
        y: 150,
      },
      {
        id: "event-driven-bus",
        label: "Event Bus",
        shape: "pill",
        color: "orange",
        x: 200,
        y: 166,
      },
      {
        id: "event-driven-orders",
        label: "Order Service",
        shape: "rectangle",
        color: "green",
        x: 460,
        y: 40,
      },
      {
        id: "event-driven-inventory",
        label: "Inventory Service",
        shape: "rectangle",
        color: "blue",
        x: 460,
        y: 180,
      },
      {
        id: "event-driven-notifications",
        label: "Notification Service",
        shape: "rectangle",
        color: "pink",
        x: 460,
        y: 320,
      },
      {
        id: "event-driven-store",
        label: "Event Store",
        shape: "cylinder",
        color: "teal",
        x: 760,
        y: 150,
      },
      {
        id: "event-driven-dlq",
        label: "Dead Letter Queue",
        shape: "cylinder",
        color: "red",
        x: 760,
        y: 320,
      },
    ],
    edges: [
      {
        source: "event-driven-producer",
        target: "event-driven-bus",
        label: "publish",
      },
      { source: "event-driven-bus", target: "event-driven-orders" },
      { source: "event-driven-bus", target: "event-driven-inventory" },
      { source: "event-driven-bus", target: "event-driven-notifications" },
      {
        source: "event-driven-bus",
        target: "event-driven-store",
        label: "append",
      },
      {
        source: "event-driven-orders",
        target: "event-driven-dlq",
        label: "fail",
      },
      { source: "event-driven-inventory", target: "event-driven-dlq" },
    ],
  }),
];

function createTemplate(spec: CanvasTemplateSpec): CanvasTemplate {
  const placedNodes = new Map<string, PlacedNode>(
    spec.nodes.map((node) => {
      const { width, height } = SHAPE_DEFAULT_SIZES[node.shape];
      return [node.id, { x: node.x, y: node.y, width, height }];
    })
  );

  return {
    id: spec.id,
    name: spec.name,
    description: spec.description,
    nodes: spec.nodes.map(createTemplateNode),
    edges: spec.edges.map((edge) => {
      const source = placedNodes.get(edge.source);
      const target = placedNodes.get(edge.target);
      const handles =
        source && target ? connectionHandles(source, target) : DEFAULT_HANDLES;

      return {
        id: `${edge.source}--${edge.target}`,
        type: CANVAS_EDGE_TYPE,
        source: edge.source,
        target: edge.target,
        ...handles,
        markerEnd: CANVAS_EDGE_MARKER,
        data: { label: edge.label ?? "" },
      };
    }),
  };
}

function createTemplateNode({
  id,
  label,
  shape,
  color,
  x,
  y,
}: TemplateNodeSpec): CanvasNode {
  const { width, height } = SHAPE_DEFAULT_SIZES[shape];

  return {
    id,
    type: "canvasNode",
    position: { x, y },
    width,
    height,
    data: { label, color, shape },
  };
}

/** Picks the pair of handles that gives short, readable routes. */
function connectionHandles(source: PlacedNode, target: PlacedNode) {
  const dx = target.x + target.width / 2 - (source.x + source.width / 2);
  const dy = target.y + target.height / 2 - (source.y + source.height / 2);

  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0
      ? { sourceHandle: "right", targetHandle: "left" }
      : { sourceHandle: "left", targetHandle: "right" };
  }

  return dy >= 0
    ? { sourceHandle: "bottom", targetHandle: "top" }
    : { sourceHandle: "top", targetHandle: "bottom" };
}
