import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { cache } from "react";

import type { Project } from "@/app/generated/prisma/client";
import { SIGN_IN_ROUTE } from "@/lib/auth-routes";
import { findAccessibleProject } from "@/lib/projects";
import type { ProjectRole } from "@/types/project";

export interface ViewerIdentity {
  userId: string;
  /** Display name used for Liveblocks presence and cursors. */
  displayName: string;
  /** Clerk profile image, used for Liveblocks avatars. */
  avatarUrl: string | null;
  primaryEmail: string | null;
  /** Every Clerk address, used to match collaborator invitations. */
  emails: string[];
}

export interface ProjectAccess {
  project: Project;
  role: ProjectRole;
}

/**
 * Resolves the signed-in Clerk identity without redirecting. Route handlers
 * use this to answer unauthenticated requests with a JSON error instead.
 */
export const getOptionalViewerIdentity = cache(
  async (): Promise<ViewerIdentity | null> => {
    const { userId } = await auth();

    if (!userId) {
      return null;
    }

    const user = await currentUser();
    const emails =
      user?.emailAddresses.map((address) => address.emailAddress) ?? [];
    const primaryEmail =
      user?.primaryEmailAddress?.emailAddress ?? emails[0] ?? null;
    const displayName =
      user?.fullName?.trim() || user?.username || primaryEmail || "Anonymous";

    return {
      userId,
      displayName,
      avatarUrl: user?.imageUrl ?? null,
      primaryEmail,
      emails,
    };
  }
);

/**
 * Resolves the signed-in Clerk identity. Redirects unauthenticated visitors
 * to the sign-in route before any workspace data is read.
 */
export const getViewerIdentity = cache(async (): Promise<ViewerIdentity> => {
  const identity = await getOptionalViewerIdentity();

  if (!identity) {
    redirect(SIGN_IN_ROUTE);
  }

  return identity;
});

/**
 * Resolves a room's project when the current viewer owns it or collaborates
 * on it. Returns `null` for missing and inaccessible rooms alike so callers
 * cannot distinguish the two.
 */
export async function getProjectAccess(
  roomId: string
): Promise<ProjectAccess | null> {
  const { userId, emails } = await getViewerIdentity();
  const project = await findAccessibleProject(roomId, userId, emails);

  if (!project) {
    return null;
  }

  return {
    project,
    role: project.ownerId === userId ? "owner" : "collaborator",
  };
}
