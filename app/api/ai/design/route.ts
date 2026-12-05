import { NextResponse } from "next/server";

import { apiError } from "@/lib/api-response";
import { triggerDesignAgent } from "@/lib/design-agent";
import { parseDesignRequest } from "@/lib/design-input";
import { getOptionalViewerIdentity } from "@/lib/project-access";
import { readJsonObject } from "@/lib/project-input";
import { findProjectRole } from "@/lib/projects";
import { createTaskRun } from "@/lib/task-runs";

export async function POST(request: Request) {
  const viewer = await getOptionalViewerIdentity();

  if (!viewer) {
    return apiError(401, "Unauthorized.");
  }

  const body = await readJsonObject(request);

  if (!body.ok) {
    return apiError(400, "Request body must be a JSON object.");
  }

  const parsed = parseDesignRequest(body.value);

  if (!parsed.ok) {
    return apiError(400, parsed.message);
  }

  const { prompt, roomId, projectId } = parsed.value;

  // A project's ID is its Liveblocks room ID. The task writes with the server
  // secret, so the room must never point at a project the viewer did not pass.
  if (roomId !== projectId) {
    return apiError(400, "The room ID must match the project ID.");
  }

  const role = await findProjectRole(projectId, viewer.userId, viewer.emails);

  if (!role) {
    return apiError(404, "Project not found.");
  }

  let runId: string;

  try {
    ({ runId } = await triggerDesignAgent(prompt, roomId));
  } catch {
    return apiError(502, "Could not start the design task.");
  }

  try {
    await createTaskRun({ runId, projectId, userId: viewer.userId });
  } catch {
    return apiError(500, "Could not record the design task run.");
  }

  return NextResponse.json({ runId }, { status: 201 });
}
