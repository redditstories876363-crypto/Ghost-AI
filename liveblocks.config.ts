// Define Liveblocks types for your application
// https://liveblocks.io/docs/api-reference/liveblocks-react#Typing-your-data
/* eslint-disable @typescript-eslint/no-empty-object-type -- Liveblocks grows
   Storage, RoomEvent, ThreadMetadata, and RoomInfo with each subsystem. */
declare global {
  interface Liveblocks {
    // Each user's Presence, for useMyPresence, useOthers, etc.
    Presence: {
      /** Pointer position in canvas coordinates, or `null` when outside. */
      cursor: { x: number; y: number } | null;
      /** Whether this user's AI is currently generating a design. */
      isThinking: boolean;
    };

    // The Storage tree for the room, for useMutation, useStorage, etc.
    Storage: {
      // Canvas nodes and edges are typed alongside the canvas feature.
    };

    // Custom user info set when authenticating with a secret key
    UserMeta: {
      /** Clerk user ID. */
      id: string;
      info: {
        displayName: string;
        avatarUrl: string | null;
        /** Stable per-user cursor color from the fixed palette. */
        cursorColor: string;
      };
    };

    // Custom events, for useBroadcastEvent, useEventListener
    RoomEvent: {};

    // Custom metadata set on threads, for useThreads, useCreateThread, etc.
    ThreadMetadata: {};

    // Custom room info set with resolveRoomsInfo, for useRoomInfo
    RoomInfo: {};
  }
}

export {};
