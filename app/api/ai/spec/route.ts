import { NextResponse } from "next/server";

import { apiError } from "@/lib/api-response";
import { getOptionalViewerIdentity } from "@/lib/project-access";
import { readJsonObject } from "@/lib/project-input";
import { findProjectRole } from "@/lib/projects";
import { triggerSpecGeneration } from "@/lib/spec-agent";
import { parseSpecRequest } from "@/lib/spec-input";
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

  const parsed = parseSpecRequest(body.value);

  if (!parsed.ok) {
    return apiError(400, parsed.message);
  }

  const { roomId, chatHistory, nodes, edges } = parsed.value;

  // Access is derived from the room: the project ID is never accepted from the
  // client, and a project's ID is its Liveblocks room ID.
  const role = await findProjectRole(roomId, viewer.userId, viewer.emails);

  if (!role) {
    return apiError(404, "Project not found.");
  }

  let runId: string;

  try {
    ({ runId } = await triggerSpecGeneration({
      projectId: roomId,
      roomId,
      chatHistory,
      nodes,
      edges,
    }));
  } catch {
    return apiError(502, "Could not start the spec generation task.");
  }

  try {
    await createTaskRun({ runId, projectId: roomId, userId: viewer.userId });
  } catch {
    return apiError(500, "Could not record the spec generation run.");
  }

  return NextResponse.json({ runId }, { status: 201 });
}
