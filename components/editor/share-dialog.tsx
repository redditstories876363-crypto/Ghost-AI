"use client";

import { Check, Copy, UserRound, X } from "lucide-react";
import type { FormEvent } from "react";

import { DialogPattern } from "@/components/dialog-pattern";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useProjectCollaborators } from "@/hooks/use-project-collaborators";
import type { CollaboratorSummary, ProjectRole } from "@/types/project";

interface ShareDialogProps {
  projectId: string;
  viewerRole: ProjectRole;
  onClose: () => void;
}

export function ShareDialog({
  projectId,
  viewerRole,
  onClose,
}: ShareDialogProps) {
  const {
    collaborators,
    status,
    listError,
    email,
    setEmail,
    inviteError,
    isInviting,
    removingId,
    removeError,
    isCopied,
    canInvite,
    invite,
    remove,
    copyLink,
    reload,
  } = useProjectCollaborators({ projectId });

  const isOwner = viewerRole === "owner";

  function handleInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void invite();
  }

  return (
    <DialogPattern
      open
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onClose();
        }
      }}
      title="Share project"
      description={
        isOwner
          ? "Invite teammates by email or manage their access."
          : "People with access to this project."
      }
      footer={
        <Button type="button" variant="outline" onClick={onClose}>
          Done
        </Button>
      }
    >
      <div className="space-y-5">
        {isOwner ? (
          <form onSubmit={handleInvite} className="space-y-2">
            <label
              htmlFor="share-invite-email"
              className="text-sm font-medium text-copy-secondary"
            >
              Invite by email
            </label>
            <div className="flex items-center gap-2">
              <Input
                id="share-invite-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="teammate@company.com"
                autoComplete="email"
                disabled={isInviting}
                className="min-w-0 flex-1"
              />
              <Button type="submit" disabled={!canInvite}>
                {isInviting ? "Inviting..." : "Invite"}
              </Button>
            </div>
            {inviteError ? (
              <p role="alert" className="text-xs text-state-error">
                {inviteError}
              </p>
            ) : null}
          </form>
        ) : null}

        <section aria-label="Collaborators" className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-medium tracking-wide text-copy-muted uppercase">
              People with access
            </h3>
            {status === "ready" && collaborators.length > 0 ? (
              <span className="text-xs text-copy-faint">
                {collaborators.length}
              </span>
            ) : null}
          </div>

          {status === "loading" ? (
            <p className="text-xs text-copy-muted">Loading collaborators...</p>
          ) : null}

          {status === "error" ? (
            <div className="flex flex-wrap items-center gap-2">
              <p role="alert" className="text-xs text-state-error">
                {listError}
              </p>
              <Button
                type="button"
                variant="link"
                size="xs"
                onClick={reload}
                className="text-brand"
              >
                Try again
              </Button>
            </div>
          ) : null}

          {status === "ready" && collaborators.length === 0 ? (
            <p className="rounded-xl border border-dashed border-surface-border px-3 py-4 text-center text-xs text-copy-muted">
              {isOwner
                ? "No collaborators yet. Invite someone by email."
                : "No collaborators yet."}
            </p>
          ) : null}

          {status === "ready" && collaborators.length > 0 ? (
            <ul className="space-y-1">
              {collaborators.map((collaborator) => (
                <CollaboratorRow
                  key={collaborator.id}
                  collaborator={collaborator}
                  canRemove={isOwner}
                  isRemoving={removingId === collaborator.id}
                  onRemove={() => void remove(collaborator)}
                />
              ))}
            </ul>
          ) : null}

          {removeError ? (
            <p role="alert" className="text-xs text-state-error">
              {removeError}
            </p>
          ) : null}
        </section>

        {isOwner ? (
          <div className="space-y-2 border-t border-surface-border pt-4">
            <p className="text-xs font-medium text-copy-muted uppercase tracking-wide">
              Project link
            </p>
            <div className="flex items-center gap-2">
              <p className="min-w-0 flex-1 truncate rounded-lg border border-surface-border bg-subtle/40 px-3 py-1.5 font-mono text-xs text-copy-secondary">
                /editor/{projectId}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void copyLink()}
              >
                {isCopied ? (
                  <Check aria-hidden="true" />
                ) : (
                  <Copy aria-hidden="true" />
                )}
                <span>{isCopied ? "Copied!" : "Copy link"}</span>
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </DialogPattern>
  );
}

interface CollaboratorRowProps {
  collaborator: CollaboratorSummary;
  canRemove: boolean;
  isRemoving: boolean;
  onRemove: () => void;
}

function CollaboratorRow({
  collaborator,
  canRemove,
  isRemoving,
  onRemove,
}: CollaboratorRowProps) {
  const label = collaborator.name ?? collaborator.email;

  return (
    <li className="flex items-center gap-3 rounded-xl border border-surface-border bg-subtle/40 px-3 py-2">
      <CollaboratorAvatar collaborator={collaborator} />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-copy-primary">
          {label}
        </p>
        {collaborator.name ? (
          <p className="truncate text-xs text-copy-muted">
            {collaborator.email}
          </p>
        ) : null}
      </div>

      {canRemove ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="shrink-0 text-copy-muted hover:text-state-error"
          onClick={onRemove}
          disabled={isRemoving}
          aria-label={`Remove ${label}`}
        >
          <X aria-hidden="true" />
        </Button>
      ) : null}
    </li>
  );
}

function CollaboratorAvatar({
  collaborator,
}: {
  collaborator: CollaboratorSummary;
}) {
  if (collaborator.imageUrl) {
    return (
      // Clerk avatar hosts are not configured for next/image in this project.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={collaborator.imageUrl}
        alt=""
        className="size-8 shrink-0 rounded-full border border-surface-border object-cover"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-full border border-surface-border bg-subtle text-copy-muted"
    >
      <UserRound className="size-4" />
    </span>
  );
}
