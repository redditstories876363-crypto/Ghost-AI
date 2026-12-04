import { Liveblocks } from "@liveblocks/node";

export interface LiveblocksUserInfo {
  displayName: string;
  avatarUrl: string | null;
  cursorColor: string;
}

export interface RoomAccessToken {
  status: number;
  body: string;
}

const globalForLiveblocks = globalThis as unknown as {
  liveblocks: Liveblocks | undefined;
};

function createLiveblocksClient(): Liveblocks {
  const secret = process.env.LIVEBLOCKS_SECRET_KEY;

  if (!secret) {
    throw new Error("LIVEBLOCKS_SECRET_KEY is not set.");
  }

  return new Liveblocks({ secret });
}

/**
 * Returns the process-wide Node client. The secret is read on first use, so
 * module evaluation during `next build` never requires credentials.
 */
export function getLiveblocksClient(): Liveblocks {
  if (!globalForLiveblocks.liveblocks) {
    globalForLiveblocks.liveblocks = createLiveblocksClient();
  }

  return globalForLiveblocks.liveblocks;
}

/**
 * Ensures the room exists without clobbering it when it already does.
 * `getOrCreateRoom` is idempotent, so concurrent callers cannot race here.
 */
export async function ensureLiveblocksRoom(roomId: string): Promise<void> {
  await getLiveblocksClient().getOrCreateRoom(roomId, { defaultAccesses: [] });
}

/** Issues a session token scoped to a single project room. */
export async function createRoomAccessToken(
  roomId: string,
  userId: string,
  userInfo: LiveblocksUserInfo
): Promise<RoomAccessToken> {
  await ensureLiveblocksRoom(roomId);

  const session = getLiveblocksClient().prepareSession(userId, { userInfo });
  session.allow(roomId, ["*:write"]);

  const { status, body } = await session.authorize();

  return { status, body };
}
