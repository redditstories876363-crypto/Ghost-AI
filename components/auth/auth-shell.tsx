import { Ghost } from "lucide-react";
import type { ReactNode } from "react";

interface AuthShellProps {
  children: ReactNode;
}

const features = [
  "Real-time collaborative canvas",
  "AI architecture from plain English",
  "Markdown specs from the final graph",
];

export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="grid min-h-dvh grid-cols-1 bg-base lg:grid-cols-2">
      <aside className="hidden flex-col border-r border-surface-border bg-surface px-10 py-8 lg:flex xl:px-14">
        <div className="flex items-center gap-2 text-copy-primary">
          <Ghost aria-hidden className="size-5 text-brand" />
          <span className="text-sm font-semibold tracking-tight">Ghost AI</span>
        </div>

        <div className="my-auto max-w-sm py-10">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand">
            System design workspace
          </p>
          <p className="mt-4 text-2xl font-semibold leading-snug tracking-tight text-copy-primary xl:text-3xl">
            Describe the system. Ghost maps it onto a shared canvas.
          </p>
          <p className="mt-3 text-sm leading-6 text-copy-muted">
            Turn plain-language ideas into collaborative architecture, then
            generate the technical spec.
          </p>

          <ul className="mt-8 space-y-2.5 border-t border-surface-border pt-6 text-sm text-copy-secondary">
            {features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </div>
      </aside>

      <main className="flex min-h-dvh min-w-0 items-center justify-center px-6 py-10 lg:min-h-0">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
