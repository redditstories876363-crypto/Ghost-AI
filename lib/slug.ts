const ROOM_SUFFIX_LENGTH = 6;
const ROOM_SUFFIX_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz";
const MAX_SLUG_LENGTH = 80;

export function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function createRoomSuffix(length = ROOM_SUFFIX_LENGTH): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);

  return Array.from(
    bytes,
    (byte) => ROOM_SUFFIX_ALPHABET[byte % ROOM_SUFFIX_ALPHABET.length]
  ).join("");
}

export function buildRoomId(slug: string, suffix: string): string {
  if (!slug || !suffix) {
    return "";
  }

  const base = slug.slice(0, MAX_SLUG_LENGTH).replace(/-+$/, "");

  return base ? `${base}-${suffix}` : "";
}
