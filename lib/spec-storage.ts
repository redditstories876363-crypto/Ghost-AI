import { randomUUID } from "node:crypto";

import { del, get, put } from "@vercel/blob";

import type { ProjectSpec } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ProjectSpecSummary } from "@/types/project";

/**
 * Generated specs are immutable: every generation gets its own id and blob
 * pathname, while the blob URL is kept on the `ProjectSpec` row as metadata.
 */
const SPEC_BLOB_PATH_PREFIX = "specs";

type BlobAccess = "public" | "private";

/**
 * Blob stores have one access mode at creation. `BLOB_SPEC_ACCESS` overrides,
 * falling back to the canvas flag because both artifacts share one store.
 */
function specBlobAccess(): BlobAccess {
  const configured =
    process.env.BLOB_SPEC_ACCESS ?? process.env.BLOB_CANVAS_ACCESS;

  return configured === "private" ? "private" : "public";
}

export function specBlobPathname(projectId: string, specId: string): string {
  return `${SPEC_BLOB_PATH_PREFIX}/${projectId}/${specId}.md`;
}

export function specDownloadFilename(specId: string): string {
  return `spec-${specId}.md`;
}

/**
 * Lists a project's specs newest first. Only metadata leaves this module; the
 * Markdown content is read per spec so the sidebar never loads every document.
 */
export async function listProjectSpecs(
  projectId: string
): Promise<ProjectSpecSummary[]> {
  const specs = await prisma.projectSpec.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
    select: { id: true, createdAt: true },
  });

  return specs.map((spec) => ({
    id: spec.id,
    filename: specDownloadFilename(spec.id),
    createdAt: spec.createdAt.toISOString(),
  }));
}

/**
 * Uploads the Markdown document to Vercel Blob and records its URL on a new
 * `ProjectSpec` row linked to the project. The row is created only after the
 * upload succeeds, so a failed upload never leaves metadata behind.
 */
export async function saveProjectSpec(
  projectId: string,
  markdown: string
): Promise<ProjectSpec> {
  const specId = randomUUID();

  const blob = await put(specBlobPathname(projectId, specId), markdown, {
    access: specBlobAccess(),
    addRandomSuffix: false,
    contentType: "text/markdown; charset=utf-8",
  });

  try {
    return await prisma.projectSpec.create({
      data: { id: specId, projectId, filePath: blob.url },
    });
  } catch (error) {
    // The project may have been deleted mid-run; do not keep an orphan blob.
    await del(blob.url).catch(() => undefined);
    throw error;
  }
}

/**
 * Finds a spec only when it belongs to the given project, so an id from
 * another project can never be downloaded through this project's route.
 */
export function findProjectSpec(
  specId: string,
  projectId: string
): Promise<ProjectSpec | null> {
  return prisma.projectSpec.findFirst({ where: { id: specId, projectId } });
}

/**
 * Reads the stored Markdown document. Returns `null` when the blob is missing
 * or unreadable. Public stores fetch by URL; private stores use the SDK.
 */
export async function readProjectSpecFile(
  filePath: string
): Promise<string | null> {
  try {
    if (specBlobAccess() === "public") {
      const response = await fetch(filePath, { cache: "no-store" });

      if (!response.ok) {
        return null;
      }

      return await response.text();
    }

    const result = await get(filePath, { access: "private", useCache: false });

    if (!result || result.statusCode !== 200) {
      return null;
    }

    return await new Response(result.stream).text();
  } catch {
    return null;
  }
}
