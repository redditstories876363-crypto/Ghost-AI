import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { cache } from "react";

import type { Project } from "@/app/generated/prisma/client";
import { SIGN_IN_ROUTE } from "@/lib/auth-routes";
import { findAccessibleProject } from "@/lib/projects";

export interface ViewerIdentity {
  userId: string;
  primaryEmail: string | null;
  /** Every Clerk address, used to match collaborator invitations. */
  emails: string[];
}

/**
 * Resolves the signed-in Clerk identity. Redirects unauthenticated visitors
 * to the sign-in route before any workspace data is read.
 */
export const getViewerIdentity = cache(async (): Promise<ViewerIdentity> => {
  const { userId } = await auth();

  if (!userId) {
    redirect(SIGN_IN_ROUTE);
  }

  const user = await currentUser();
  const emails =
    user?.emailAddresses.map((address) => address.emailAddress) ?? [];
  const primaryEmail =
    user?.primaryEmailAddress?.emailAddress ?? emails[0] ?? null;

  return { userId, primaryEmail, emails };
});

/**
 * Resolves a room's project when the current viewer owns it or collaborates
 * on it. Returns `null` for missing and inaccessible rooms alike so callers
 * cannot distinguish the two.
 */
export async function getProjectAccess(
  roomId: string
): Promise<Project | null> {
  const { userId, emails } = await getViewerIdentity();

  return findAccessibleProject(roomId, userId, emails);
}
