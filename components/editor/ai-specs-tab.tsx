"use client";

import { Download, FileText, WandSparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

const DEMO_SPEC = {
  title: "System Architecture Spec",
  meta: "Markdown · Demo",
  snippet:
    "## Overview\nA microservices system with an API gateway, four domain services, and a managed PostgreSQL cluster.",
} as const;

export function AiSpecsTab() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
      <Button
        type="button"
        size="lg"
        className="w-full bg-brand text-background hover:bg-brand/80"
      >
        <WandSparkles data-icon="inline-start" aria-hidden="true" />
        Generate Spec
      </Button>

      <article className="rounded-2xl border border-surface-border bg-elevated p-4">
        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-surface-border-subtle bg-subtle">
            <FileText className="size-4 text-brand" aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-sm leading-snug font-medium text-copy-primary">
              {DEMO_SPEC.title}
            </h3>
            <p className="truncate text-xs text-copy-faint">{DEMO_SPEC.meta}</p>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled
            aria-label="Download spec (coming soon)"
            title="Download becomes available with spec generation"
          >
            <Download aria-hidden="true" />
          </Button>
        </div>

        <p className="mt-3 line-clamp-3 font-mono text-xs leading-relaxed whitespace-pre-line text-copy-muted">
          {DEMO_SPEC.snippet}
        </p>
      </article>

      <p className="text-xs leading-relaxed text-copy-faint">
        Specs are generated from the current canvas once the workflow is
        connected.
      </p>
    </div>
  );
}
