import { NextResponse } from "next/server";

import { apiError } from "@/lib/api-response";
import {
  removeProjectCollaborator,
  toCollaboratorSummary,
} from "@/lib/collaborators";
import { getOptionalViewerIdentity } from "@/lib/project-access";
import {
  findProjectWriteFailure,
  type ProjectMutationFailure,
} from "@/lib/projects";

interface CollaboratorRouteContext {
  params: Promise<{ projectId: string; collaboratorId: string }>;
}

export async function DELETE(
  _request: Request,
  context: CollaboratorRouteContext
) {
  const viewer = await getOptionalViewerIdentity();

  if (!viewer) {
    return apiError(401, "Unauthorized.");
  }

  const { projectId, collaboratorId } = await context.params;
  const failure = await findProjectWriteFailure(projectId, viewer.userId);

  if (failure) {
    return ownershipFailureResponse(failure);
  }

  const result = await removeProjectCollaborator(projectId, collaboratorId);

  if (!result.ok) {
    return apiError(404, "Collaborator not found.");
  }

  const collaborator = await toCollaboratorSummary(result.collaborator);

  return NextResponse.json({ collaborator });
}

function ownershipFailureResponse(failure: ProjectMutationFailure) {
  if (failure.reason === "forbidden") {
    return apiError(403, "Only the project owner can manage collaborators.");
  }

  return apiError(404, "Project not found.");
}
