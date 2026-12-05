"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { projectSpecPath, projectSpecsPath } from "@/lib/spec-routes";
import type { ProjectSpecDetail, ProjectSpecSummary } from "@/types/project";

export type ProjectSpecListStatus = "loading" | "ready" | "error";
export type ProjectSpecContentStatus = "loading" | "ready" | "error";

export interface ProjectSpecsController {
  specs: ProjectSpecSummary[];
  status: ProjectSpecListStatus;
  error: string | null;
  reload: () => void;
}

export interface ProjectSpecContentController {
  spec: ProjectSpecDetail | null;
  status: ProjectSpecContentStatus;
  error: string | null;
  reload: () => void;
}

const GENERIC_ERROR_MESSAGE = "Something went wrong. Please try again.";

/** Loads the project's spec metadata whenever the Specs tab mounts. */
export function useProjectSpecs(projectId: string): ProjectSpecsController {
  const endpoint = projectSpecsPath(projectId);
  const [specs, setSpecs] = useState<ProjectSpecSummary[]>([]);
  const [status, setStatus] = useState<ProjectSpecListStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSpecs() {
      try {
        const response = await fetch(endpoint, {
          signal: controller.signal,
          cache: "no-store",
        });
        const payload = await readJson<{ specs?: ProjectSpecSummary[] }>(
          response
        );

        if (controller.signal.aborted) {
          return;
        }

        if (!response.ok) {
          throw new Error(payload.error ?? GENERIC_ERROR_MESSAGE);
        }

        setSpecs(payload.specs ?? []);
        setStatus("ready");
      } catch (cause) {
        if (controller.signal.aborted) {
          return;
        }

        setError(toErrorMessage(cause));
        setStatus("error");
      }
    }

    void loadSpecs();

    return () => controller.abort();
  }, [endpoint, reloadKey]);

  const reload = useCallback(() => {
    setStatus("loading");
    setError(null);
    setReloadKey((current) => current + 1);
  }, []);

  return useMemo(
    () => ({ specs, status, error, reload }),
    [specs, status, error, reload]
  );
}

/**
 * Loads one spec's Markdown on demand. The preview dialog is mounted per
 * spec, so content is never kept beyond the time the dialog is open.
 */
export function useProjectSpecContent(
  projectId: string,
  specId: string
): ProjectSpecContentController {
  const endpoint = projectSpecPath(projectId, specId);
  const [spec, setSpec] = useState<ProjectSpecDetail | null>(null);
  const [status, setStatus] = useState<ProjectSpecContentStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSpec() {
      try {
        const response = await fetch(endpoint, {
          signal: controller.signal,
          cache: "no-store",
        });
        const payload = await readJson<{ spec?: ProjectSpecDetail }>(response);

        if (controller.signal.aborted) {
          return;
        }

        if (!response.ok || !payload.spec) {
          throw new Error(payload.error ?? GENERIC_ERROR_MESSAGE);
        }

        setSpec(payload.spec);
        setStatus("ready");
      } catch (cause) {
        if (controller.signal.aborted) {
          return;
        }

        setError(toErrorMessage(cause));
        setStatus("error");
      }
    }

    void loadSpec();

    return () => controller.abort();
  }, [endpoint, reloadKey]);

  const reload = useCallback(() => {
    setSpec(null);
    setStatus("loading");
    setError(null);
    setReloadKey((current) => current + 1);
  }, []);

  return useMemo(
    () => ({ spec, status, error, reload }),
    [spec, status, error, reload]
  );
}

async function readJson<T>(response: Response): Promise<T & { error?: string }> {
  try {
    return (await response.json()) as T & { error?: string };
  } catch {
    return {} as T & { error?: string };
  }
}

function toErrorMessage(cause: unknown): string {
  return cause instanceof Error && cause.message
    ? cause.message
    : GENERIC_ERROR_MESSAGE;
}
