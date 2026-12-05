"use client";

import { UserButton, useAuth } from "@clerk/nextjs";
import { useOthers } from "@liveblocks/react/suspense";
import { useMemo } from "react";

const MAX_VISIBLE_COLLABORATORS = 5;
const AVATAR_CLASSES =
  "flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-surface-border bg-subtle ring-2 ring-surface";

interface CollaboratorPresence {
  id: string;
  displayName: string;
  avatarUrl: string | null;
}

export function CanvasPresence() {
  const { userId } = useAuth();
  // Serializing keeps the selector result primitive, so cursor presence
  // updates never re-render the avatar group.
  const collaboratorSignature = useOthers((others) => {
    const seen = new Set<string>();
    const list: CollaboratorPresence[] = [];

    for (const other of others) {
      if (other.id === userId || seen.has(other.id)) {
        continue;
      }

      seen.add(other.id);
      list.push({
        id: other.id,
        displayName: other.info.displayName,
        avatarUrl: other.info.avatarUrl,
      });
    }

    list.sort(
      (a, b) =>
        a.displayName.localeCompare(b.displayName) || a.id.localeCompare(b.id)
    );

    return JSON.stringify(list);
  });
  const collaborators = useMemo(
    () => JSON.parse(collaboratorSignature) as CollaboratorPresence[],
    [collaboratorSignature]
  );

  const visibleCollaborators = collaborators.slice(
    0,
    MAX_VISIBLE_COLLABORATORS
  );
  const overflowCount = collaborators.length - visibleCollaborators.length;
  const collaboratorLabel = `${collaborators.length} ${
    collaborators.length === 1 ? "collaborator" : "collaborators"
  } on this canvas`;

  return (
    <div
      role="group"
      aria-label="Canvas participants"
      className="absolute top-4 right-4 z-20 flex items-center gap-3"
    >
      {collaborators.length > 0 ? (
        <>
          <div
            role="group"
            aria-label={collaboratorLabel}
            className="flex items-center -space-x-2"
          >
            {visibleCollaborators.map((collaborator) => (
              <CollaboratorAvatar
                key={collaborator.id}
                collaborator={collaborator}
              />
            ))}

            {overflowCount > 0 ? (
              <span
                aria-label={`${overflowCount} more ${
                  overflowCount === 1 ? "collaborator" : "collaborators"
                }`}
                className={`${AVATAR_CLASSES} text-[10px] font-semibold text-copy-secondary`}
              >
                +{overflowCount}
              </span>
            ) : null}
          </div>

          <span
            aria-hidden="true"
            className="h-5 w-px shrink-0 bg-surface-border"
          />
        </>
      ) : null}

      <UserButton />
    </div>
  );
}

function CollaboratorAvatar({
  collaborator,
}: {
  collaborator: CollaboratorPresence;
}) {
  const label = collaborator.displayName || "Collaborator";

  return (
    <span role="img" title={label} aria-label={label} className={AVATAR_CLASSES}>
      {collaborator.avatarUrl ? (
        // Clerk avatar hosts are not configured for next/image in this project.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={collaborator.avatarUrl}
          alt=""
          className="size-full object-cover"
        />
      ) : (
        <span aria-hidden="true" className="text-[10px] font-semibold">
          {getInitials(label)}
        </span>
      )}
    </span>
  );
}

function getInitials(name: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return initials || "?";
}
