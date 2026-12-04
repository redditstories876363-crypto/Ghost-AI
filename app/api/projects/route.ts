import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { apiError } from "@/lib/api-response";
import {
  parseNewProjectId,
  parseNewProjectName,
  readJsonObject,
} from "@/lib/project-input";
import { createOwnedProject, listOwnedProjects } from "@/lib/projects";

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return apiError(401, "Unauthorized.");
  }

  const projects = await listOwnedProjects(userId);

  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  const { userId } = await auth();

  if (!userId) {
    return apiError(401, "Unauthorized.");
  }

  const body = await readJsonObject(request);

  if (!body.ok) {
    return apiError(400, "Request body must be a JSON object.");
  }

  const parsedName = parseNewProjectName(body.value.name);

  if (!parsedName.ok) {
    return apiError(400, parsedName.message);
  }

  const parsedId = parseNewProjectId(body.value.id);

  if (!parsedId.ok) {
    return apiError(400, parsedId.message);
  }

  const result = await createOwnedProject(userId, parsedName.name, parsedId.id);

  if (!result.ok) {
    return apiError(409, "That project ID is already in use.");
  }

  return NextResponse.json({ project: result.project }, { status: 201 });
}
