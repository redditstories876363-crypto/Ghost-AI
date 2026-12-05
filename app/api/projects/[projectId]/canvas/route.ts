import { NextResponse } from "next/server";

import { apiError } from "@/lib/api-response";
import { parseCanvasSnapshot } from "@/lib/canvas-snapshot";
import { loadProjectCanvas, saveProjectCanvas } from "@/lib/canvas-storage";
import { getOptionalViewerIdentity } from "@/lib/project-access";
import { readJsonObject } from "@/lib/project-input";
import { findProjectRole } from "@/lib/projects";

interface CanvasRouteContext {
  params: Promise<{ projectId: string }>;
}

export async function GET(
  _request: Request,
  context: CanvasRouteContext
) {
  const viewer = await getOptionalViewerIdentity();

  if (!viewer) {
    return apiError(401, "Unauthorized.");
  }

  const { projectId } = await context.params;
  const role = await findProjectRole(projectId, viewer.userId, viewer.emails);

  if (!role) {
    return apiError(404, "Project not found.");
  }

  const canvas = await loadProjectCanvas(projectId);

  return NextResponse.json({ canvas });
}

export async function PUT(
  request: Request,
  context: CanvasRouteContext
) {
  const viewer = await getOptionalViewerIdentity();

  if (!viewer) {
    return apiError(401, "Unauthorized.");
  }

  const body = await readJsonObject(request);

  if (!body.ok) {
    return apiError(400, "Request body must be a JSON object.");
  }

  const canvas = parseCanvasSnapshot(body.value);

  if (!canvas) {
    return apiError(400, "Canvas must contain valid nodes and edges.");
  }

  const { projectId } = await context.params;
  const role = await findProjectRole(projectId, viewer.userId, viewer.emails);

  if (!role) {
    return apiError(404, "Project not found.");
  }

  try {
    await saveProjectCanvas(projectId, canvas);

    return NextResponse.json({ saved: true });
  } catch {
    return apiError(502, "Could not save the canvas.");
  }
}
