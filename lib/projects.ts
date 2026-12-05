import type { Project } from "@/app/generated/prisma/client";
import { Prisma } from "@/app/generated/prisma/client";

import { prisma } from "@/lib/prisma";
import type { ProjectRole } from "@/types/project";

export interface ProjectMutationFailure {
  ok: false;
  reason: "not_found" | "forbidden";
}

export type ProjectMutationResult =
  | { ok: true; project: Project }
  | ProjectMutationFailure;

export type CreateProjectResult =
  | { ok: true; project: Project }
  | { ok: false; reason: "conflict" };

export function listOwnedProjects(ownerId: string): Promise<Project[]> {
  return prisma.project.findMany({
    where: { ownerId },
    orderBy: { createdAt: "desc" },
  });
}

export function listSharedProjects(
  ownerId: string,
  emails: string[]
): Promise<Project[]> {
  if (emails.length === 0) {
    return Promise.resolve([]);
  }

  return prisma.project.findMany({
    where: {
      ownerId: { not: ownerId },
      collaborators: {
        some: { email: { in: emails, mode: "insensitive" } },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export function findAccessibleProject(
  projectId: string,
  ownerId: string,
  emails: string[]
): Promise<Project | null> {
  const accessFilters: Prisma.ProjectWhereInput[] = [{ ownerId }];

  if (emails.length > 0) {
    accessFilters.push({
      collaborators: {
        some: { email: { in: emails, mode: "insensitive" } },
      },
    });
  }

  return prisma.project.findFirst({
    where: { id: projectId, OR: accessFilters },
  });
}

/** Distinguishes a missing project (`404`) from an inaccessible one (`403`). */
export async function projectExists(projectId: string): Promise<boolean> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true },
  });

  return project !== null;
}

/**
 * Resolves how the viewer relates to a project, or `null` when the viewer has
 * no access. Collaborator routes use it to allow read-only listing.
 */
export async function findProjectRole(
  projectId: string,
  userId: string,
  emails: string[]
): Promise<ProjectRole | null> {
  const project = await findAccessibleProject(projectId, userId, emails);

  if (!project) {
    return null;
  }

  return project.ownerId === userId ? "owner" : "collaborator";
}

export async function createOwnedProject(
  ownerId: string,
  name: string,
  id?: string
): Promise<CreateProjectResult> {
  try {
    const project = await prisma.project.create({
      data: { id, ownerId, name },
    });

    return { ok: true, project };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { ok: false, reason: "conflict" };
    }

    throw error;
  }
}

export async function renameOwnedProject(
  projectId: string,
  ownerId: string,
  name: string
): Promise<ProjectMutationResult> {
  const failure = await findProjectWriteFailure(projectId, ownerId);

  if (failure) {
    return failure;
  }

  try {
    const project = await prisma.project.update({
      where: { id: projectId },
      data: { name },
    });

    return { ok: true, project };
  } catch (error) {
    return toMutationFailure(error);
  }
}

export async function deleteOwnedProject(
  projectId: string,
  ownerId: string
): Promise<ProjectMutationResult> {
  const failure = await findProjectWriteFailure(projectId, ownerId);

  if (failure) {
    return failure;
  }

  try {
    const project = await prisma.project.delete({ where: { id: projectId } });

    return { ok: true, project };
  } catch (error) {
    return toMutationFailure(error);
  }
}

/**
 * Verifies that the user owns the project before a write. Returns `null` when
 * the write may proceed.
 */
export async function findProjectWriteFailure(
  projectId: string,
  ownerId: string
): Promise<ProjectMutationFailure | null> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { ownerId: true },
  });

  if (!project) {
    return { ok: false, reason: "not_found" };
  }

  if (project.ownerId !== ownerId) {
    return { ok: false, reason: "forbidden" };
  }

  return null;
}

function toMutationFailure(error: unknown): ProjectMutationFailure {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2025"
  ) {
    return { ok: false, reason: "not_found" };
  }

  throw error;
}
