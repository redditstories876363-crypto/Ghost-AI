"use client";

import {
  ClientSideSuspense,
  LiveblocksProvider,
  RoomProvider,
  useErrorListener,
  useStatus,
} from "@liveblocks/react/suspense";
import { Loader2, TriangleAlert } from "lucide-react";
import { useState } from "react";

import { CanvasFlow } from "@/components/editor/canvas-flow";

interface CanvasRoomProps {
  roomId: string;
}

export function CanvasRoom({ roomId }: CanvasRoomProps) {
  return (
    <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
      <RoomProvider
        id={roomId}
        initialPresence={{ cursor: null, isThinking: false }}
      >
        <CanvasRoomContent />
      </RoomProvider>
    </LiveblocksProvider>
  );
}

function CanvasRoomContent() {
  const [hasConnectionError, setHasConnectionError] = useState(false);
  const status = useStatus();

  useErrorListener((error) => {
    if (error.context.type === "ROOM_CONNECTION_ERROR") {
      setHasConnectionError(true);
    }
  });

  // A rejected room token stops Liveblocks from retrying, so the room never
  // becomes ready and Suspense alone would keep loading forever.
  if (hasConnectionError || status === "disconnected") {
    return <CanvasConnectionError />;
  }

  return (
    <ClientSideSuspense fallback={<CanvasLoading />}>
      <CanvasFlow />
    </ClientSideSuspense>
  );
}

function CanvasLoading() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 bg-base text-center">
      <Loader2 className="size-6 animate-spin text-copy-muted" aria-hidden />
      <p className="text-sm text-copy-muted">Loading canvas…</p>
    </div>
  );
}

function CanvasConnectionError() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 bg-base px-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-xl border border-surface-border-subtle bg-subtle">
        <TriangleAlert className="size-6 text-state-error" aria-hidden />
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-copy-secondary">
          Canvas unavailable
        </p>
        <p className="max-w-sm text-xs text-copy-muted">
          We couldn&apos;t connect to the collaborative canvas. Check your
          connection and reload the page.
        </p>
      </div>
    </div>
  );
}
