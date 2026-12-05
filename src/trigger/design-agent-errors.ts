/** Produces a short, user-safe description for logs and activity events. */
export function describeError(
  error: unknown,
  fallback = "The design task failed unexpectedly."
): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
}
