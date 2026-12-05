import { auth } from "@trigger.dev/sdk";
import { NextResponse } from "next/server";

import { apiError } from "@/lib/api-response";
import { parseDesignTokenRequest } from "@/lib/design-input";
import { getOptionalViewerIdentity } from "@/lib/project-access";
import { readJsonObject } from "@/lib/project-input";
import { findOwnedTaskRun } from "@/lib/task-runs";

export async function POST(request: Request) {
  const viewer = await getOptionalViewerIdentity();

  if (!viewer) {
    return apiError(401, "Unauthorized.");
  }

  const body = await readJsonObject(request);

  if (!body.ok) {
    return apiError(400, "Request body must be a JSON object.");
  }

  const parsed = parseDesignTokenRequest(body.value);

  if (!parsed.ok) {
    return apiError(400, parsed.message);
  }

  const taskRun = await findOwnedTaskRun(parsed.runId, viewer.userId);

  if (!taskRun) {
    return apiError(404, "Task run not found.");
  }

  let token: string;

  try {
    token = await auth.createPublicToken({
      scopes: { read: { runs: [taskRun.runId] } },
      expirationTime: "1hr",
    });
  } catch {
    return apiError(502, "Could not create a token for the task run.");
  }

  return NextResponse.json({ token });
}
