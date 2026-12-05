import { NextResponse } from "next/server";

import { apiError } from "@/lib/api-response";
import { getOptionalViewerIdentity } from "@/lib/project-access";
import { findProjectRole, projectExists } from "@/lib/projects";
import { listProjectSpecs } from "@/lib/spec-storage";

interface SpecsRouteContext {
  params: Promise<{ projectId: string }>;
}

/** Lists the project's generated specs as metadata only, newest first. */
export async function GET(_request: Request, context: SpecsRouteContext) {
  const viewer = await getOptionalViewerIdentity();

  if (!viewer) {
    return apiError(401, "Unauthorized.");
  }

  const { projectId } = await context.params;

  // A missing project is a 404; an existing project the viewer does not
  // belong to is a 403, matching the download route.
  const role = await findProjectRole(projectId, viewer.userId, viewer.emails);

  if (!role) {
    if (await projectExists(projectId)) {
      return apiError(403, "You do not have access to this project.");
    }

    return apiError(404, "Project not found.");
  }

  const specs = await listProjectSpecs(projectId);

  return NextResponse.json(
    { specs },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
