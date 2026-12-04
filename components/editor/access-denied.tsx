import { Lock } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export function AccessDenied() {
  return (
    <div className="flex h-dvh flex-col items-center justify-center gap-6 bg-base px-6 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl border border-surface-border-subtle bg-surface">
        <Lock className="h-8 w-8 text-copy-muted" aria-hidden="true" />
      </div>

      <div className="space-y-2">
        <h1 className="font-heading text-2xl font-medium tracking-tight text-copy-primary">
          Access denied
        </h1>
        <p className="max-w-sm text-sm text-copy-muted">
          You don&apos;t have access to this project. It may not exist, or the
          owner hasn&apos;t shared it with you.
        </p>
      </div>

      <Button asChild variant="outline">
        <Link href="/editor">Back to editor</Link>
      </Button>
    </div>
  );
}
