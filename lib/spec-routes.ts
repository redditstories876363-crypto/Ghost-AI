/**
 * Client-safe project spec endpoints. Keeping the paths in one module means
 * the list, preview, and download actions stay in sync.
 */
export function projectSpecsPath(projectId: string): string {
  return `/api/projects/${encodeURIComponent(projectId)}/specs`;
}

export function projectSpecPath(projectId: string, specId: string): string {
  return `${projectSpecsPath(projectId)}/${encodeURIComponent(specId)}`;
}

export function projectSpecDownloadPath(
  projectId: string,
  specId: string
): string {
  return `${projectSpecPath(projectId, specId)}/download`;
}
