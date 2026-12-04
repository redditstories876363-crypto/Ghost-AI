import { NextResponse } from "next/server";

import { apiError } from "@/lib/api-response";
import { getCursorColor } from "@/lib/cursor-color";
import { createRoomAccessToken } from "@/lib/liveblocks";
import { getOptionalViewerIdentity } from "@/lib/project-access";
import { readJsonObject } from "@/lib/project-input";
import { findAccessibleProject } from "@/lib/projects";

/**
 * Issues a Liveblocks session token for the project the requested room ID
 * belongs to. Project IDs double as room IDs.
 */
export async function POST(request: Request) {
  const viewer = await getOptionalViewerIdentity();

  if (!viewer) {
    return apiError(401, "Unauthorized.");
  }

  const body = await readJsonObject(request);
  const roomId = body.ok ? parseRoomId(body.value.room) : null;

  if (!roomId) {
    return apiError(400, "A room ID is required.");
  }

  const project = await findAccessibleProject(
    roomId,
    viewer.userId,
    viewer.emails
  );

  if (!project) {
    return apiError(403, "You do not have access to this project.");
  }

  const token = await createRoomAccessToken(project.id, viewer.userId, {
    displayName: viewer.displayName,
    avatarUrl: viewer.avatarUrl,
    cursorColor: getCursorColor(viewer.userId),
  });

  return new NextResponse(token.body, {
    status: token.status,
    headers: { "Content-Type": "application/json" },
  });
}

function parseRoomId(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const roomId = value.trim();

  return roomId.length > 0 ? roomId : null;
}
