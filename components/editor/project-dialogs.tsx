"use client";

import type { FormEvent } from "react";

import { DialogPattern } from "@/components/dialog-pattern";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useProjectDialogs } from "@/hooks/use-project-dialogs";
import { cn } from "@/lib/utils";

const CREATE_FORM_ID = "create-project-form";
const RENAME_FORM_ID = "rename-project-form";

export function ProjectDialogs() {
  const {
    dialog,
    name,
    slug,
    roomId,
    canSubmit,
    isPending,
    error,
    setName,
    setDialogOpen,
    submit,
  } = useProjectDialogs();

  const mode = dialog?.mode ?? null;
  const isSlugInvalid = name.trim().length > 0 && slug.length === 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submit();
  }

  return (
    <>
      <DialogPattern
        open={mode === "create"}
        onOpenChange={setDialogOpen}
        title="Create project"
        description="Give your project a name. You can change it later."
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form={CREATE_FORM_ID}
              disabled={!canSubmit || isPending}
            >
              {isPending ? "Creating..." : "Create project"}
            </Button>
          </>
        }
      >
        <form
          id={CREATE_FORM_ID}
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <div className="space-y-2">
            <label
              htmlFor="create-project-name"
              className="text-sm font-medium text-copy-secondary"
            >
              Project name
            </label>
            <Input
              id="create-project-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Payments platform"
              autoComplete="off"
              aria-invalid={isSlugInvalid}
              disabled={isPending}
            />
          </div>

          <div
            className={cn(
              "space-y-1 rounded-xl border bg-subtle/40 px-3 py-2",
              isSlugInvalid ? "border-state-error/40" : "border-surface-border"
            )}
          >
            <p className="text-xs font-medium text-copy-muted">Room ID</p>
            <p className="truncate font-mono text-sm">
              {roomId ? (
                <span className="text-brand">{roomId}</span>
              ) : (
                <span className="text-copy-faint">your-project-room</span>
              )}
            </p>
            {isSlugInvalid ? (
              <p className="text-xs text-state-error">
                Include at least one letter or number.
              </p>
            ) : null}
          </div>

          {error ? (
            <p role="alert" className="text-xs text-state-error">
              {error}
            </p>
          ) : null}
        </form>
      </DialogPattern>

      <DialogPattern
        open={mode === "rename"}
        onOpenChange={setDialogOpen}
        title="Rename project"
        description={
          dialog?.project
            ? `Currently named \u201C${dialog.project.name}\u201D.`
            : undefined
        }
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form={RENAME_FORM_ID}
              disabled={!canSubmit || isPending}
            >
              {isPending ? "Saving..." : "Save changes"}
            </Button>
          </>
        }
      >
        <form id={RENAME_FORM_ID} onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label
              htmlFor="rename-project-name"
              className="text-sm font-medium text-copy-secondary"
            >
              Project name
            </label>
            <Input
              id="rename-project-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="off"
              autoFocus
              aria-invalid={isSlugInvalid}
              disabled={isPending}
            />
            {isSlugInvalid ? (
              <p className="text-xs text-state-error">
                Include at least one letter or number.
              </p>
            ) : null}
            {error ? (
              <p role="alert" className="text-xs text-state-error">
                {error}
              </p>
            ) : null}
          </div>
        </form>
      </DialogPattern>

      <DialogPattern
        open={mode === "delete"}
        onOpenChange={setDialogOpen}
        title="Delete project"
        description={
          dialog?.project
            ? `\u201C${dialog.project.name}\u201D will be permanently deleted. This action cannot be undone.`
            : undefined
        }
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void submit()}
              disabled={isPending}
            >
              {isPending ? "Deleting..." : "Delete project"}
            </Button>
          </>
        }
      >
        {error ? (
          <p role="alert" className="text-xs text-state-error">
            {error}
          </p>
        ) : null}
      </DialogPattern>
    </>
  );
}
