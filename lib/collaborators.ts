import type { ProjectCollaborator } from "@/app/generated/prisma/client";
import { Prisma } from "@/app/generated/prisma/client";

import {
  findClerkProfilesByEmail,
  type ClerkUserProfile,
} from "@/lib/clerk-users";
import { prisma } from "@/lib/prisma";
import type { CollaboratorSummary } from "@/types/project";

export interface CreateCollaboratorInput {
  projectId: string;
  email: string;
  createdByEmail: string;
}

export type CreateCollaboratorResult =
  | { ok: true; collaborator: ProjectCollaborator }
  | { ok: false; reason: "conflict" };

export type RemoveCollaboratorResult =
  | { ok: true; collaborator: ProjectCollaborator }
  | { ok: false; reason: "not_found" };

export async function listProjectCollaborators(
  projectId: string
): Promise<CollaboratorSummary[]> {
  const collaborators = await prisma.projectCollaborator.findMany({
    where: { projectId },
    orderBy: { createdAt: "asc" },
  });

  const profiles = await findClerkProfilesByEmail(
    collaborators.map((collaborator) => collaborator.email)
  );

  return collaborators.map((collaborator) =>
    toSummary(collaborator, profiles.get(collaborator.email.toLowerCase()))
  );
}

export async function createProjectCollaborator(
  input: CreateCollaboratorInput
): Promise<CreateCollaboratorResult> {
  try {
    const collaborator = await prisma.projectCollaborator.create({
      data: input,
    });

    return { ok: true, collaborator };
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

export async function removeProjectCollaborator(
  projectId: string,
  collaboratorId: string
): Promise<RemoveCollaboratorResult> {
  const collaborator = await prisma.projectCollaborator.findFirst({
    where: { id: collaboratorId, projectId },
  });

  if (!collaborator) {
    return { ok: false, reason: "not_found" };
  }

  try {
    await prisma.projectCollaborator.delete({
      where: { id: collaborator.id },
    });

    return { ok: true, collaborator };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return { ok: false, reason: "not_found" };
    }

    throw error;
  }
}

export async function toCollaboratorSummary(
  collaborator: ProjectCollaborator
): Promise<CollaboratorSummary> {
  const profiles = await findClerkProfilesByEmail([collaborator.email]);

  return toSummary(
    collaborator,
    profiles.get(collaborator.email.toLowerCase())
  );
}

function toSummary(
  collaborator: ProjectCollaborator,
  profile?: ClerkUserProfile
): CollaboratorSummary {
  return {
    id: collaborator.id,
    email: collaborator.email,
    name: profile?.name ?? null,
    imageUrl: profile?.imageUrl ?? null,
  };
}
