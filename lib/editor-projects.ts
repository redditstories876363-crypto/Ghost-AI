import { cache } from "react";

import { getViewerIdentity } from "@/lib/project-access";
import { listOwnedProjects, listSharedProjects } from "@/lib/projects";
import type { ProjectSummary } from "@/types/project";

export interface EditorProjects {
  ownedProjects: ProjectSummary[];
  sharedProjects: ProjectSummary[];
}

export const getEditorProjects = cache(async (): Promise<EditorProjects> => {
  const { userId, emails } = await getViewerIdentity();

  const [ownedProjects, sharedProjects] = await Promise.all([
    listOwnedProjects(userId),
    listSharedProjects(userId, emails),
  ]);

  return {
    ownedProjects: ownedProjects.map(toProjectSummary),
    sharedProjects: sharedProjects.map(toProjectSummary),
  };
});

function toProjectSummary(project: {
  id: string;
  name: string;
}): ProjectSummary {
  return { id: project.id, name: project.name };
}
