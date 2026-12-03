export type ProjectRole = "owner" | "collaborator";

export interface Project {
  id: string;
  name: string;
  slug: string;
  role: ProjectRole;
}

export const MOCK_PROJECTS: Project[] = [
  {
    id: "prj_ghost_ai_platform",
    name: "Ghost AI Platform",
    slug: "ghost-ai-platform",
    role: "owner",
  },
  {
    id: "prj_realtime_canvas",
    name: "Realtime Canvas",
    slug: "realtime-canvas",
    role: "owner",
  },
  {
    id: "prj_payments_service",
    name: "Payments Service",
    slug: "payments-service",
    role: "owner",
  },
  {
    id: "prj_kubernetes_playground",
    name: "Kubernetes Playground",
    slug: "kubernetes-playground",
    role: "collaborator",
  },
  {
    id: "prj_edge_cache_design",
    name: "Edge Cache Design",
    slug: "edge-cache-design",
    role: "collaborator",
  },
];
