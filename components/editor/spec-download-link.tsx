"use client";

import { Download } from "lucide-react";
import type { ComponentProps } from "react";

import { Button } from "@/components/ui/button";
import { projectSpecDownloadPath } from "@/lib/spec-routes";
import { cn } from "@/lib/utils";

interface SpecDownloadLinkProps {
  projectId: string;
  specId: string;
  filename: string;
  variant?: ComponentProps<typeof Button>["variant"];
  size?: ComponentProps<typeof Button>["size"];
  showLabel?: boolean;
  className?: string;
}

/**
 * Points a plain anchor at the authenticated download endpoint so the browser
 * handles the file transfer; nothing is buffered in client state.
 */
export function SpecDownloadLink({
  projectId,
  specId,
  filename,
  variant = "ghost",
  size = "icon-sm",
  showLabel = false,
  className,
}: SpecDownloadLinkProps) {
  return (
    <Button
      asChild
      variant={variant}
      size={size}
      className={cn(showLabel && "gap-1.5", className)}
    >
      <a
        href={projectSpecDownloadPath(projectId, specId)}
        download={filename}
        aria-label={`Download ${filename}`}
        title={`Download ${filename}`}
      >
        <Download aria-hidden="true" />
        {showLabel ? <span>Download</span> : null}
      </a>
    </Button>
  );
}
