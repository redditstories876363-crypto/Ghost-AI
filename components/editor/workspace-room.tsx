"use client";

import {
  LiveblocksProvider,
  RoomProvider,
} from "@liveblocks/react/suspense";
import type { ReactNode } from "react";

interface WorkspaceRoomProps {
  roomId: string;
  children: ReactNode;
}

/**
 * One room connection for the whole workspace. The canvas and the AI sidebar
 * are siblings, so the provider sits above both and every Liveblocks hook
 * (Storage, presence, feeds) reads the same room state.
 */
export function WorkspaceRoom({ roomId, children }: WorkspaceRoomProps) {
  return (
    <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
      <RoomProvider
        key={roomId}
        id={roomId}
        initialPresence={{ cursor: null, thinking: false }}
      >
        {children}
      </RoomProvider>
    </LiveblocksProvider>
  );
}
