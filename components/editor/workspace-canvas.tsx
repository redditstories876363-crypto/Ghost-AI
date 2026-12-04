import { LayoutGrid } from "lucide-react";

export function WorkspaceCanvas() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 bg-base px-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-xl border border-surface-border-subtle bg-subtle">
        <LayoutGrid className="h-8 w-8 text-copy-faint" aria-hidden="true" />
      </div>
      <p className="text-sm font-medium text-copy-secondary">
        Canvas coming soon
      </p>
      <p className="max-w-sm text-xs text-copy-muted">
        The collaborative system design canvas will appear here.
      </p>
    </div>
  );
}
