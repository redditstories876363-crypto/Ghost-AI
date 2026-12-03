"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { MOCK_PROJECTS, type Project } from "@/lib/mock-projects";
import { slugify } from "@/lib/slug";

export type ProjectDialogMode = "create" | "rename" | "delete";

interface ProjectDialog {
  mode: ProjectDialogMode;
  project: Project | null;
}

interface ProjectDialogsController {
  projects: Project[];
  dialog: ProjectDialog | null;
  name: string;
  slug: string;
  canSubmit: boolean;
  isPending: boolean;
  setName: (name: string) => void;
  setDialogOpen: (open: boolean) => void;
  openCreateDialog: () => void;
  openRenameDialog: (project: Project) => void;
  openDeleteDialog: (project: Project) => void;
  submit: () => Promise<void>;
}

const MOCK_SUBMIT_DELAY_MS = 350;

const ProjectDialogsContext = createContext<ProjectDialogsController | null>(
  null
);

export function ProjectDialogsProvider({ children }: { children: ReactNode }) {
  const controller = useProjectDialogsController();

  return (
    <ProjectDialogsContext.Provider value={controller}>
      {children}
    </ProjectDialogsContext.Provider>
  );
}

function useProjectDialogsController(): ProjectDialogsController {
  const [projects, setProjects] = useState<Project[]>(() => [...MOCK_PROJECTS]);
  const [dialog, setDialog] = useState<ProjectDialog | null>(null);
  const [name, setName] = useState("");
  const [isPending, setIsPending] = useState(false);

  const slug = useMemo(() => slugify(name), [name]);

  // A name of only punctuation passes `trim()` but slugifies to "", so both
  // create and rename require a name that produces a non-empty slug.
  const canSubmit = useMemo(() => {
    if (!dialog) {
      return false;
    }

    if (dialog.mode === "delete") {
      return true;
    }

    return name.trim().length > 0 && slug.length > 0;
  }, [dialog, name, slug]);

  const openCreateDialog = useCallback(() => {
    setName("");
    setDialog({ mode: "create", project: null });
  }, []);

  const openRenameDialog = useCallback((project: Project) => {
    setName(project.name);
    setDialog({ mode: "rename", project });
  }, []);

  const openDeleteDialog = useCallback((project: Project) => {
    setName("");
    setDialog({ mode: "delete", project });
  }, []);

  const setDialogOpen = useCallback(
    (open: boolean) => {
      if (open || isPending) {
        return;
      }

      setDialog(null);
      setName("");
    },
    [isPending]
  );

  const submit = useCallback(async () => {
    if (!dialog || isPending || !canSubmit) {
      return;
    }

    const trimmedName = name.trim();

    const { mode } = dialog;
    const projectId = dialog.project?.id ?? null;

    setIsPending(true);
    await new Promise((resolve) => setTimeout(resolve, MOCK_SUBMIT_DELAY_MS));

    if (mode === "create") {
      setProjects((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          name: trimmedName,
          slug: slugify(trimmedName),
          role: "owner",
        },
      ]);
    } else if (mode === "rename" && projectId) {
      setProjects((current) =>
        current.map((project) =>
          project.id === projectId
            ? { ...project, name: trimmedName, slug: slugify(trimmedName) }
            : project
        )
      );
    } else if (mode === "delete" && projectId) {
      setProjects((current) =>
        current.filter((project) => project.id !== projectId)
      );
    }

    setIsPending(false);
    setDialog(null);
    setName("");
  }, [canSubmit, dialog, isPending, name]);

  return useMemo<ProjectDialogsController>(
    () => ({
      projects,
      dialog,
      name,
      slug,
      canSubmit,
      isPending,
      setName,
      setDialogOpen,
      openCreateDialog,
      openRenameDialog,
      openDeleteDialog,
      submit,
    }),
    [
      projects,
      dialog,
      name,
      slug,
      canSubmit,
      isPending,
      setDialogOpen,
      openCreateDialog,
      openRenameDialog,
      openDeleteDialog,
      submit,
    ]
  );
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
