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

/** ProjectSpec metadata as exposed to the client; content is fetched separately. */
export interface ProjectSpecSummary {
  id: string;
  /** Download filename derived from the spec ID. */
  filename: string;
  /** ISO timestamp of when the spec was generated. */
  createdAt: string;
}

/** A single spec's metadata plus its Markdown document. */
export interface ProjectSpecDetail extends ProjectSpecSummary {
  content: string;
}
