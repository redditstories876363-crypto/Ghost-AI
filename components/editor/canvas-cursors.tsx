"use client";

import { useAuth } from "@clerk/nextjs";
import {
  shallow,
  useOther,
  useOthersConnectionIds,
} from "@liveblocks/react/suspense";
import { useViewport } from "@xyflow/react";
import { Loader2 } from "lucide-react";

interface CursorPresence {
  id: string;
  displayName: string;
  cursorColor: string;
  cursor: { x: number; y: number } | null;
  thinking: boolean;
}

export function CanvasCursors() {
  const connectionIds = useOthersConnectionIds();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
    >
      {connectionIds.map((connectionId) => (
        <CanvasCursor key={connectionId} connectionId={connectionId} />
      ))}
    </div>
  );
}

function CanvasCursor({ connectionId }: { connectionId: number }) {
  const { userId } = useAuth();
  const other = useOther(
    connectionId,
    (user): CursorPresence => ({
      id: user.id,
      displayName: user.info.displayName,
      cursorColor: user.info.cursorColor,
      cursor: user.presence.cursor,
      thinking: user.presence.thinking,
    }),
    shallow
  );
  const { x: panX, y: panY, zoom } = useViewport();

  if (other.id === userId || !other.cursor) {
    return null;
  }

  return (
    <div
      className="absolute top-0 left-0 will-change-transform"
      style={{
        transform: `translate3d(${other.cursor.x * zoom + panX}px, ${
          other.cursor.y * zoom + panY
        }px, 0)`,
      }}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        className="block drop-shadow-sm"
      >
        <path
          d="M2.6 1.6 13 8.2l-4.2.7-2.1 4.3-4.1-11.6Z"
          fill={other.cursorColor}
          stroke="var(--bg-base)"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      </svg>

      <span
        className="absolute top-3 left-3 flex max-w-36 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] leading-4 font-medium text-primary-foreground shadow-sm"
        style={{ backgroundColor: other.cursorColor }}
      >
        {other.thinking ? (
          <Loader2 className="size-3 shrink-0 animate-spin" aria-hidden="true" />
        ) : null}
        <span className="truncate">{other.displayName}</span>
      </span>
    </div>
  );
}
