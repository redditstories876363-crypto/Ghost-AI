/** Fixed palette; every entry stays legible on the dark canvas. */
const CURSOR_COLORS = [
  "#00c8d4",
  "#8b82ff",
  "#34d399",
  "#fbbf24",
  "#ff4d4f",
  "#f472b6",
  "#60a5fa",
  "#fb923c",
] as const;

/**
 * FNV-1a keeps the mapping stable across processes and deployments, so a user
 * always receives the same cursor color.
 */
function hashUserId(userId: string): number {
  let hash = 0x811c9dc5;

  for (let index = 0; index < userId.length; index += 1) {
    hash ^= userId.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }

  return hash >>> 0;
}

export function getCursorColor(userId: string): string {
  return CURSOR_COLORS[hashUserId(userId) % CURSOR_COLORS.length];
}
