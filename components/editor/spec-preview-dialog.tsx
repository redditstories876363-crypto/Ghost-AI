"use client";

import { Loader2, TriangleAlert } from "lucide-react";

import { DialogPattern } from "@/components/dialog-pattern";
import { SpecDownloadLink } from "@/components/editor/spec-download-link";
import { SpecMarkdown } from "@/components/editor/spec-markdown";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useProjectSpecContent } from "@/hooks/use-project-specs";
import type { ProjectSpecSummary } from "@/types/project";

const SPEC_DATE_FORMATTER = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

interface SpecPreviewDialogProps {
  projectId: string;
  spec: ProjectSpecSummary;
  onClose: () => void;
}

/**
 * Fetches one spec's Markdown when it opens and renders it. Mounted only
 * while a spec is selected, so content is not retained after closing.
 */
export function SpecPreviewDialog({
  projectId,
  spec,
  onClose,
}: SpecPreviewDialogProps) {
  const { spec: detail, status, error, reload } = useProjectSpecContent(
    projectId,
    spec.id
  );

  return (
    <DialogPattern
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
      title={spec.filename}
      description={`Created ${formatSpecDate(spec.createdAt)}`}
      className="sm:max-w-2xl"
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            Close
          </Button>
          <SpecDownloadLink
            projectId={projectId}
            specId={spec.id}
            filename={spec.filename}
            variant="default"
            size="default"
            showLabel
            className="bg-brand text-background hover:bg-brand/80"
          />
        </>
      }
    >
      <div className="h-[55vh] max-h-[520px] min-h-40 overflow-hidden rounded-xl border border-surface-border bg-base">
        {status === "loading" ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-xs text-copy-faint">
            <Loader2 className="size-4 animate-spin text-brand" aria-hidden="true" />
            Loading spec…
          </div>
        ) : null}

        {status === "error" ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
            <TriangleAlert
              className="size-5 text-state-error"
              aria-hidden="true"
            />
            <p role="alert" className="text-xs text-copy-muted">
              {error ?? "The spec could not be loaded."}
            </p>
            <Button type="button" variant="outline" size="sm" onClick={reload}>
              Try again
            </Button>
          </div>
        ) : null}

        {status === "ready" && detail ? (
          <ScrollArea className="h-full [&>[data-slot=scroll-area-viewport]>div]:block!">
            <div className="p-4">
              <SpecMarkdown content={detail.content} />
            </div>
          </ScrollArea>
        ) : null}
      </div>
    </DialogPattern>
  );
}

function formatSpecDate(value: string): string {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? value
    : SPEC_DATE_FORMATTER.format(date);
}
