import { NextResponse } from "next/server";

import { apiError } from "@/lib/api-response";
import { parseCollaboratorEmail } from "@/lib/collaborator-input";
import {
  createProjectCollaborator,
  listProjectCollaborators,
  toCollaboratorSummary,
} from "@/lib/collaborators";
import { getOptionalViewerIdentity } from "@/lib/project-access";
import { readJsonObject } from "@/lib/project-input";
import {
  findProjectRole,
  findProjectWriteFailure,
  type ProjectMutationFailure,
} from "@/lib/projects";

interface CollaboratorsRouteContext {
  params: Promise<{ projectId: string }>;
}

export async function GET(
  _request: Request,
  context: CollaboratorsRouteContext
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

  const collaborators = await listProjectCollaborators(projectId);

  return NextResponse.json({ collaborators });
}

export async function POST(
  request: Request,
  context: CollaboratorsRouteContext
) {
  const viewer = await getOptionalViewerIdentity();

  if (!viewer) {
    return apiError(401, "Unauthorized.");
  }

  const body = await readJsonObject(request);

  if (!body.ok) {
    return apiError(400, "Request body must be a JSON object.");
  }

  const parsedEmail = parseCollaboratorEmail(body.value.email);

  if (!parsedEmail.ok) {
    return apiError(400, parsedEmail.message);
  }

  const { projectId } = await context.params;
  const failure = await findProjectWriteFailure(projectId, viewer.userId);

  if (failure) {
    return ownershipFailureResponse(failure);
  }

  const result = await createProjectCollaborator({
    projectId,
    email: parsedEmail.email,
    createdByEmail: viewer.primaryEmail ?? viewer.emails[0] ?? "",
  });

  if (!result.ok) {
    return apiError(409, "That email is already a collaborator.");
  }

  const collaborator = await toCollaboratorSummary(result.collaborator);

  return NextResponse.json({ collaborator }, { status: 201 });
}

function ownershipFailureResponse(failure: ProjectMutationFailure) {
  if (failure.reason === "forbidden") {
    return apiError(403, "Only the project owner can manage collaborators.");
  }

  return apiError(404, "Project not found.");
}
