import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { apiError } from "@/lib/api-response";
import { parseRenamedProjectName, readJsonObject } from "@/lib/project-input";
import {
  deleteOwnedProject,
  renameOwnedProject,
  type ProjectMutationFailure,
} from "@/lib/projects";

interface ProjectRouteContext {
  params: Promise<{ projectId: string }>;
}

export async function PATCH(request: Request, context: ProjectRouteContext) {
  const { userId } = await auth();

  if (!userId) {
    return apiError(401, "Unauthorized.");
  }

  const body = await readJsonObject(request);

  if (!body.ok) {
    return apiError(400, "Request body must be a JSON object.");
  }

  const parsedName = parseRenamedProjectName(body.value.name);

  if (!parsedName.ok) {
    return apiError(400, parsedName.message);
  }

  const { projectId } = await context.params;
  const result = await renameOwnedProject(projectId, userId, parsedName.name);

  if (!result.ok) {
    return mutationFailureResponse(result);
  }

  return NextResponse.json({ project: result.project });
}

export async function DELETE(_request: Request, context: ProjectRouteContext) {
  const { userId } = await auth();

  if (!userId) {
    return apiError(401, "Unauthorized.");
  }

  const { projectId } = await context.params;
  const result = await deleteOwnedProject(projectId, userId);

  if (!result.ok) {
    return mutationFailureResponse(result);
  }

  return NextResponse.json({ project: result.project });
}

function mutationFailureResponse(failure: ProjectMutationFailure) {
  if (failure.reason === "forbidden") {
    return apiError(403, "You do not have permission to modify this project.");
  }

  return apiError(404, "Project not found.");
}
