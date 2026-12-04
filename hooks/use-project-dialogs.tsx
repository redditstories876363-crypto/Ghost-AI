"use client";

import { useParams, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { buildRoomId, createRoomSuffix, slugify } from "@/lib/slug";
import type { ProjectSummary } from "@/types/project";

export type ProjectDialogMode = "create" | "rename" | "delete";

interface ProjectDialog {
  mode: ProjectDialogMode;
  project: ProjectSummary | null;
}

interface ProjectDialogsController {
  ownedProjects: ProjectSummary[];
  sharedProjects: ProjectSummary[];
  dialog: ProjectDialog | null;
  name: string;
  slug: string;
  roomId: string;
  canSubmit: boolean;
  isPending: boolean;
  error: string | null;
  setName: (name: string) => void;
  setDialogOpen: (open: boolean) => void;
  openCreateDialog: () => void;
  openRenameDialog: (project: ProjectSummary) => void;
  openDeleteDialog: (project: ProjectSummary) => void;
  submit: () => Promise<void>;
}

interface ProjectDialogsProviderProps {
  ownedProjects: ProjectSummary[];
  sharedProjects: ProjectSummary[];
  children: ReactNode;
}

const GENERIC_ERROR_MESSAGE = "Something went wrong. Please try again.";

const ProjectDialogsContext = createContext<ProjectDialogsController | null>(
  null
);

export function ProjectDialogsProvider({
  ownedProjects,
  sharedProjects,
  children,
}: ProjectDialogsProviderProps) {
  const controller = useProjectDialogsController({
    ownedProjects,
    sharedProjects,
  });

  return (
    <ProjectDialogsContext.Provider value={controller}>
      {children}
    </ProjectDialogsContext.Provider>
  );
}

function useProjectDialogsController({
  ownedProjects,
  sharedProjects,
}: Omit<ProjectDialogsProviderProps, "children">): ProjectDialogsController {
  const router = useRouter();
  const params = useParams();
  const activeProjectId =
    typeof params.roomId === "string" ? params.roomId : null;

  const [dialog, setDialog] = useState<ProjectDialog | null>(null);
  const [name, setName] = useState("");
  const [roomSuffix, setRoomSuffix] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const slug = useMemo(() => slugify(name), [name]);
  const roomId = useMemo(
    () => buildRoomId(slug, roomSuffix),
    [slug, roomSuffix]
  );

  // A name of only punctuation passes `trim()` but slugifies to "", so both
  // create and rename require a name that produces a non-empty slug.
  const canSubmit = useMemo(() => {
    if (!dialog) {
      return false;
    }

    if (dialog.mode === "delete") {
      return true;
    }

    if (name.trim().length === 0) {
      return false;
    }

    return dialog.mode === "create" ? roomId.length > 0 : slug.length > 0;
  }, [dialog, name, roomId, slug]);

  const closeDialog = useCallback(() => {
    setDialog(null);
    setName("");
    setRoomSuffix("");
    setError(null);
  }, []);

  const openCreateDialog = useCallback(() => {
    setRoomSuffix(createRoomSuffix());
    setName("");
    setError(null);
    setDialog({ mode: "create", project: null });
  }, []);

  const openRenameDialog = useCallback((project: ProjectSummary) => {
    setName(project.name);
    setError(null);
    setDialog({ mode: "rename", project });
  }, []);

  const openDeleteDialog = useCallback((project: ProjectSummary) => {
    setName("");
    setError(null);
    setDialog({ mode: "delete", project });
  }, []);

  const setDialogOpen = useCallback(
    (open: boolean) => {
      if (open || isPending) {
        return;
      }

      closeDialog();
    },
    [closeDialog, isPending]
  );

  const submit = useCallback(async () => {
    if (!dialog || isPending || !canSubmit) {
      return;
    }

    const trimmedName = name.trim();
    const { mode, project } = dialog;

    setIsPending(true);
    setError(null);

    try {
      if (mode === "create") {
        const created = await sendProjectRequest("/api/projects", "POST", {
          name: trimmedName,
          id: roomId,
        });

        closeDialog();
        router.push(`/editor/${created.id}`);
        return;
      }

      if (!project) {
        throw new Error(GENERIC_ERROR_MESSAGE);
      }

      const projectUrl = `/api/projects/${encodeURIComponent(project.id)}`;

      if (mode === "rename") {
        await sendProjectRequest(projectUrl, "PATCH", { name: trimmedName });
        closeDialog();
        router.refresh();
        return;
      }

      await sendProjectRequest(projectUrl, "DELETE");
      closeDialog();

      if (project.id === activeProjectId) {
        router.push("/editor");
      } else {
        router.refresh();
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : GENERIC_ERROR_MESSAGE);
    } finally {
      setIsPending(false);
    }
  }, [
    activeProjectId,
    canSubmit,
    closeDialog,
    dialog,
    isPending,
    name,
    roomId,
    router,
  ]);

  return useMemo<ProjectDialogsController>(
    () => ({
      ownedProjects,
      sharedProjects,
      dialog,
      name,
      slug,
      roomId,
      canSubmit,
      isPending,
      error,
      setName,
      setDialogOpen,
      openCreateDialog,
      openRenameDialog,
      openDeleteDialog,
      submit,
    }),
    [
      ownedProjects,
      sharedProjects,
      dialog,
      name,
      slug,
      roomId,
      canSubmit,
      isPending,
      error,
      setName,
      setDialogOpen,
      openCreateDialog,
      openRenameDialog,
      openDeleteDialog,
      submit,
    ]
  );
}

interface ProjectResponseBody {
  project?: ProjectSummary;
  error?: string;
}

async function sendProjectRequest(
  url: string,
  method: "POST" | "PATCH" | "DELETE",
  body?: unknown
): Promise<ProjectSummary> {
  let response: Response;

  try {
    response = await fetch(url, {
      method,
      headers:
        body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error(GENERIC_ERROR_MESSAGE);
  }

  let payload: ProjectResponseBody | null = null;

  try {
    payload = (await response.json()) as ProjectResponseBody;
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.project) {
    throw new Error(payload?.error ?? GENERIC_ERROR_MESSAGE);
  }

  return payload.project;
}

export function useProjectDialogs(): ProjectDialogsController {
  const context = useContext(ProjectDialogsContext);

  if (!context) {
    throw new Error(
      "useProjectDialogs must be used within a ProjectDialogsProvider"
    );
  }

  return context;
}
