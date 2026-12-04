export interface ProjectSummary {
  id: string;
  name: string;
}

export type ProjectRole = "owner" | "collaborator";

export interface CollaboratorSummary {
  id: string;
  email: string;
  /** Display name resolved from Clerk, when an account exists. */
  name: string | null;
  /** Avatar resolved from Clerk, when an account exists. */
  imageUrl: string | null;
}
