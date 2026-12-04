import { clerkClient, type User } from "@clerk/nextjs/server";

export interface ClerkUserProfile {
  name: string | null;
  imageUrl: string | null;
}

const MAX_EMAILS_PER_LOOKUP = 100;

export function normalizeEmailAddress(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Resolves Clerk display names and avatars for collaborator emails. Emails
 * without a Clerk account (or lookups that fail) are simply absent from the
 * map so callers can fall back to showing the address.
 */
export async function findClerkProfilesByEmail(
  emails: string[]
): Promise<Map<string, ClerkUserProfile>> {
  const profiles = new Map<string, ClerkUserProfile>();
  const uniqueEmails = Array.from(
    new Set(emails.map(normalizeEmailAddress).filter((email) => email.length > 0))
  );

  if (uniqueEmails.length === 0) {
    return profiles;
  }

  let client: Awaited<ReturnType<typeof clerkClient>>;

  try {
    client = await clerkClient();
  } catch (error) {
    console.error("Unable to create the Clerk backend client.", error);
    return profiles;
  }

  for (
    let index = 0;
    index < uniqueEmails.length;
    index += MAX_EMAILS_PER_LOOKUP
  ) {
    const batch = uniqueEmails.slice(index, index + MAX_EMAILS_PER_LOOKUP);

    try {
      const { data } = await client.users.getUserList({
        emailAddress: batch,
        limit: MAX_EMAILS_PER_LOOKUP,
      });

      for (const user of data) {
        const profile = toProfile(user);

        for (const address of user.emailAddresses) {
          const email = normalizeEmailAddress(address.emailAddress);

          if (batch.includes(email)) {
            profiles.set(email, profile);
          }
        }
      }
    } catch (error) {
      console.error("Unable to load Clerk users for collaborator emails.", error);
    }
  }

  return profiles;
}

function toProfile(user: User): ClerkUserProfile {
  const name =
    user.fullName?.trim() ||
    [user.firstName, user.lastName]
      .filter((part): part is string => Boolean(part?.trim()))
      .join(" ")
      .trim();

  return {
    name: name || null,
    imageUrl: user.imageUrl?.trim() || null,
  };
}
