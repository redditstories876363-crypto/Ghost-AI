import { NextResponse } from "next/server";

import { apiError } from "@/lib/api-response";
import { getOptionalViewerIdentity } from "@/lib/project-access";
import { findProjectRole, projectExists } from "@/lib/projects";
import {
  findProjectSpec,
  readProjectSpecFile,
  specDownloadFilename,
} from "@/lib/spec-storage";

interface SpecDownloadRouteContext {
  params: Promise<{ projectId: string; specId: string }>;
}

export async function GET(
  _request: Request,
  context: SpecDownloadRouteContext
) {
  const viewer = await getOptionalViewerIdentity();

  if (!viewer) {
    return apiError(401, "Unauthorized.");
  }

  const { projectId, specId } = await context.params;

  // Access is checked before any spec metadata is read. A missing project is a
  // 404; an existing project the viewer does not belong to is a 403.
  const role = await findProjectRole(projectId, viewer.userId, viewer.emails);

  if (!role) {
    if (await projectExists(projectId)) {
      return apiError(403, "You do not have access to this project.");
    }

    return apiError(404, "Project not found.");
  }

  const spec = await findProjectSpec(specId, projectId);

  if (!spec) {
    return apiError(404, "Spec not found.");
  }

  const markdown = await readProjectSpecFile(spec.filePath);

  if (markdown === null) {
    return apiError(404, "Spec file not found.");
  }

  return new NextResponse(markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${specDownloadFilename(spec.id)}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
