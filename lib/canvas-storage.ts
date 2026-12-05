import { get, put } from "@vercel/blob";

import {
  parseCanvasSnapshot,
  type CanvasSnapshot,
} from "@/lib/canvas-snapshot";
import { prisma } from "@/lib/prisma";

/**
 * Canvas documents are written to a fixed pathname and overwritten in place,
 * so one project maps to exactly one blob. The blob URL is kept on the Prisma
 * project record as the metadata reference.
 */
const CANVAS_BLOB_PATH_PREFIX = "canvas";

type BlobAccess = "public" | "private";

/**
 * The store's access type is fixed when it is created. Default to the public
 * store most projects use; set `BLOB_CANVAS_ACCESS=private` for a private one.
 */
function canvasBlobAccess(): BlobAccess {
  return process.env.BLOB_CANVAS_ACCESS === "private" ? "private" : "public";
}

export function canvasBlobPathname(projectId: string): string {
  return `${CANVAS_BLOB_PATH_PREFIX}/${projectId}.json`;
}

/** Uploads the snapshot and stores the returned blob URL on the project. */
export async function saveProjectCanvas(
  projectId: string,
  canvas: CanvasSnapshot
): Promise<string> {
  const blob = await put(
    canvasBlobPathname(projectId),
    JSON.stringify(canvas),
    {
      access: canvasBlobAccess(),
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
      // Keep the CDN copy short-lived so a reload reads fresh autosaves.
      cacheControlMaxAge: 60,
    }
  );

  await prisma.project.update({
    where: { id: projectId },
    data: { canvasJsonPath: blob.url },
  });

  return blob.url;
}

/**
 * Reads the project's saved canvas snapshot. Returns `null` when the project
 * has never been saved or the stored blob is missing or malformed.
 */
export async function loadProjectCanvas(
  projectId: string
): Promise<CanvasSnapshot | null> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { canvasJsonPath: true },
  });

  const blobUrl = project?.canvasJsonPath;

  if (!blobUrl) {
    return null;
  }

  try {
    const access = canvasBlobAccess();
    const payload = await readBlobJson(blobUrl, access);

    return parseCanvasSnapshot(payload);
  } catch {
    return null;
  }
}

async function readBlobJson(
  blobUrl: string,
  access: BlobAccess
): Promise<unknown> {
  // A public blob is readable by URL; a private one needs the SDK's token.
  if (access === "public") {
    const response = await fetch(blobUrl, { cache: "no-store" });

    if (!response.ok) {
      return null;
    }

    return response.json();
  }

  const result = await get(blobUrl, { access: "private", useCache: false });

  if (!result || result.statusCode !== 200) {
    return null;
  }

  return new Response(result.stream).json();
}
