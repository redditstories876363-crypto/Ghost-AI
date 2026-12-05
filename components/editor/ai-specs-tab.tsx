"use client";

import { FileText, Loader2, TriangleAlert, WandSparkles } from "lucide-react";
import { useState } from "react";

import { SpecDownloadLink } from "@/components/editor/spec-download-link";
import { SpecGenerateButton } from "@/components/editor/spec-generate-button";
import { SpecPreviewDialog } from "@/components/editor/spec-preview-dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAiChatFeedReady } from "@/hooks/use-ai-chat";
import { useProjectSpecs } from "@/hooks/use-project-specs";
import type { ProjectSpecSummary } from "@/types/project";

const SPEC_DATE_FORMATTER = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

interface AiSpecsTabProps {
  /** Project ID, which doubles as the Liveblocks room ID. */
  projectId: string;
}

export function AiSpecsTab({ projectId }: AiSpecsTabProps) {
  const { specs, status, error, reload } = useProjectSpecs(projectId);
  const isChatReady = useAiChatFeedReady();
  const [selectedSpec, setSelectedSpec] = useState<ProjectSpecSummary | null>(
    null
  );

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-4 px-4 py-4">
        {isChatReady ? (
          <SpecGenerateButton projectId={projectId} onGenerated={reload} />
        ) : (
          <Button
            type="button"
            size="lg"
            disabled
            className="w-full bg-brand text-background hover:bg-brand/80"
          >
            <WandSparkles data-icon="inline-start" aria-hidden="true" />
            Generate Spec
          </Button>
        )}

        <div className="min-h-0 flex-1">
          {status === "loading" ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-xs text-copy-faint">
              <Loader2
                className="size-4 animate-spin text-brand"
                aria-hidden="true"
              />
              Loading specs…
            </div>
          ) : null}

          {status === "error" ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-4 text-center">
              <TriangleAlert
                className="size-5 text-state-error"
                aria-hidden="true"
              />
              <p role="alert" className="text-xs text-copy-muted">
                {error ?? "Specs could not be loaded."}
              </p>
              <Button type="button" variant="outline" size="sm" onClick={reload}>
                Try again
              </Button>
            </div>
          ) : null}

          {status === "ready" && specs.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-4 text-center">
              <div className="flex size-10 items-center justify-center rounded-xl border border-surface-border-subtle bg-subtle">
                <FileText className="size-5 text-brand" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-medium text-copy-secondary">
                  No specs yet
                </p>
                <p className="text-[11px] leading-relaxed text-copy-faint">
                  Generate a spec to preview and download it here.
                </p>
              </div>
            </div>
          ) : null}

          {status === "ready" && specs.length > 0 ? (
            // Radix's viewport wraps children in a `display: table` div, which
            // lets a long filename widen the row past the panel. Block keeps
            // rows inside the viewport so `truncate` can apply.
            <ScrollArea className="h-full [&>[data-slot=scroll-area-viewport]>div]:block!">
              <ul className="flex flex-col gap-2 pr-3">
                {specs.map((spec) => (
                  <SpecListItem
                    key={spec.id}
                    projectId={projectId}
                    spec={spec}
                    onSelect={setSelectedSpec}
                  />
                ))}
              </ul>
            </ScrollArea>
          ) : null}
        </div>
      </div>

      {selectedSpec ? (
        <SpecPreviewDialog
          key={selectedSpec.id}
          projectId={projectId}
          spec={selectedSpec}
          onClose={() => setSelectedSpec(null)}
        />
      ) : null}
    </>
  );
}

function SpecListItem({
  projectId,
  spec,
  onSelect,
}: {
  projectId: string;
  spec: ProjectSpecSummary;
  onSelect: (spec: ProjectSpecSummary) => void;
}) {
  return (
    <li>
      <div className="flex items-center gap-2 rounded-xl border border-surface-border bg-elevated px-2.5 py-2 transition-colors hover:border-surface-border-subtle hover:bg-subtle/60">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-surface-border-subtle bg-subtle">
          <FileText className="size-4 text-brand" aria-hidden="true" />
        </div>

        <button
          type="button"
          onClick={() => onSelect(spec)}
          aria-label={`Preview ${spec.filename}`}
          className="min-w-0 flex-1 rounded-md text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="block truncate text-xs font-medium text-copy-primary">
            {spec.filename}
          </span>
          <time
            dateTime={spec.createdAt}
            className="mt-0.5 block truncate text-[11px] text-copy-faint"
          >
            {formatSpecDate(spec.createdAt)}
          </time>
        </button>

        <SpecDownloadLink
          projectId={projectId}
          specId={spec.id}
          filename={spec.filename}
        />
      </div>
    </li>
  );
}

function formatSpecDate(value: string): string {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? value
    : SPEC_DATE_FORMATTER.format(date);
}
