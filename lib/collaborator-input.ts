export const MAX_COLLABORATOR_EMAIL_LENGTH = 254;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type CollaboratorEmailResult =
  | { ok: true; email: string }
  | { ok: false; message: string };

export function parseCollaboratorEmail(
  value: unknown
): CollaboratorEmailResult {
  if (typeof value !== "string") {
    return { ok: false, message: "Email is required." };
  }

  const email = value.trim().toLowerCase();

  if (email.length === 0) {
    return { ok: false, message: "Email is required." };
  }

  if (
    email.length > MAX_COLLABORATOR_EMAIL_LENGTH ||
    !EMAIL_PATTERN.test(email)
  ) {
    return { ok: false, message: "Enter a valid email address." };
  }

  return { ok: true, email };
}
