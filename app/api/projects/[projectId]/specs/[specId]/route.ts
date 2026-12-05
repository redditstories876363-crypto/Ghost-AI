import { NextResponse } from "next/server";

import { apiError } from "@/lib/api-response";
import { getOptionalViewerIdentity } from "@/lib/project-access";
import { findProjectRole, projectExists } from "@/lib/projects";
import {
  findProjectSpec,
  readProjectSpecFile,
  specDownloadFilename,
} from "@/lib/spec-storage";

interface SpecRouteContext {
  params: Promise<{ projectId: string; specId: string }>;
}

/**
 * Returns one spec's metadata plus its Markdown content for preview. The blob
 * is read server-side; the client never receives a Blob URL.
 */
export async function GET(_request: Request, context: SpecRouteContext) {
  const viewer = await getOptionalViewerIdentity();

  if (!viewer) {
    return apiError(401, "Unauthorized.");
  }

  const { projectId, specId } = await context.params;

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

  const content = await readProjectSpecFile(spec.filePath);

  if (content === null) {
    return apiError(404, "Spec file not found.");
  }

  return NextResponse.json(
    {
      spec: {
        id: spec.id,
        filename: specDownloadFilename(spec.id),
        createdAt: spec.createdAt.toISOString(),
        content,
      },
    },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
