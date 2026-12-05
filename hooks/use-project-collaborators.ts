"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { copyText } from "@/lib/clipboard";
import type { CollaboratorSummary } from "@/types/project";

export type CollaboratorListStatus = "loading" | "ready" | "error";

export interface ProjectCollaboratorsController {
  collaborators: CollaboratorSummary[];
  status: CollaboratorListStatus;
  listError: string | null;
  email: string;
  setEmail: (email: string) => void;
  inviteError: string | null;
  isInviting: boolean;
  removingId: string | null;
  removeError: string | null;
  isCopied: boolean;
  canInvite: boolean;
  invite: () => Promise<void>;
  remove: (collaborator: CollaboratorSummary) => Promise<void>;
  copyLink: () => Promise<void>;
  reload: () => void;
}

interface UseProjectCollaboratorsOptions {
  projectId: string;
}

interface CollaboratorResponseBody {
  collaborators?: CollaboratorSummary[];
  collaborator?: CollaboratorSummary;
  error?: string;
}

const GENERIC_ERROR_MESSAGE = "Something went wrong. Please try again.";
const COPIED_FEEDBACK_DURATION_MS = 2000;

export function useProjectCollaborators({
  projectId,
}: UseProjectCollaboratorsOptions): ProjectCollaboratorsController {
  const endpoint = `/api/projects/${encodeURIComponent(
    projectId
  )}/collaborators`;

  const [collaborators, setCollaborators] = useState<CollaboratorSummary[]>(
    []
  );
  const [status, setStatus] = useState<CollaboratorListStatus>("loading");
  const [listError, setListError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [isInviting, setIsInviting] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [removeError, setRemoveError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCollaborators() {
      try {
        const response = await fetch(endpoint, {
          signal: controller.signal,
          cache: "no-store",
        });
        const payload = await readJson(response);

        if (controller.signal.aborted) {
          return;
        }

        if (!response.ok) {
          throw new Error(payload.error ?? GENERIC_ERROR_MESSAGE);
        }

        setCollaborators(payload.collaborators ?? []);
        setStatus("ready");
      } catch (cause) {
        if (controller.signal.aborted) {
          return;
        }

        setListError(toErrorMessage(cause));
        setStatus("error");
      }
    }

    void loadCollaborators();

    return () => controller.abort();
  }, [endpoint, reloadKey]);

  useEffect(() => {
    if (!isCopied) {
      return;
    }

    const timeout = setTimeout(
      () => setIsCopied(false),
      COPIED_FEEDBACK_DURATION_MS
    );

    return () => clearTimeout(timeout);
  }, [isCopied]);

  const trimmedEmail = email.trim();
  const canInvite =
    trimmedEmail.length > 0 && !isInviting && status === "ready";

  const invite = useCallback(async () => {
    if (trimmedEmail.length === 0 || isInviting || status !== "ready") {
      return;
    }

    setIsInviting(true);
    setInviteError(null);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });
      const payload = await readJson(response);
      const collaborator = payload.collaborator;

      if (!response.ok || !collaborator) {
        throw new Error(payload.error ?? GENERIC_ERROR_MESSAGE);
      }

      setCollaborators((current) => [...current, collaborator]);
      setEmail("");
    } catch (cause) {
      setInviteError(toErrorMessage(cause));
    } finally {
      setIsInviting(false);
    }
  }, [endpoint, isInviting, status, trimmedEmail]);

  const remove = useCallback(
    async (collaborator: CollaboratorSummary) => {
      if (removingId) {
        return;
      }

      setRemovingId(collaborator.id);
      setRemoveError(null);

      try {
        const response = await fetch(
          `${endpoint}/${encodeURIComponent(collaborator.id)}`,
          { method: "DELETE" }
        );
        const payload = await readJson(response);

        if (!response.ok) {
          throw new Error(payload.error ?? GENERIC_ERROR_MESSAGE);
        }

        setCollaborators((current) =>
          current.filter((item) => item.id !== collaborator.id)
        );
      } catch (cause) {
        setRemoveError(toErrorMessage(cause));
      } finally {
        setRemovingId(null);
      }
    },
    [endpoint, removingId]
  );

  const copyLink = useCallback(async () => {
    const copied = await copyText(window.location.href);

    if (copied) {
      setIsCopied(true);
    }
  }, []);

  const reload = useCallback(() => {
    setStatus("loading");
    setListError(null);
    setReloadKey((current) => current + 1);
  }, []);

  return useMemo(
    () => ({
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
    }),
    [
      collaborators,
      status,
      listError,
      email,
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
    ]
  );
}

async function readJson(response: Response): Promise<CollaboratorResponseBody> {
  try {
    return (await response.json()) as CollaboratorResponseBody;
  } catch {
    return {};
  }
}

function toErrorMessage(cause: unknown): string {
  return cause instanceof Error && cause.message
    ? cause.message
    : GENERIC_ERROR_MESSAGE;
}
