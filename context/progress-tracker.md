# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Phase 1 — Foundation

## Current Goal

- Feature 02 complete. Awaiting the next feature spec.
- `/editor` route now composes the editor chrome: navbar + floating projects sidebar around page content.

## Completed

- Project scaffolding (Next.js 16 + TypeScript + Tailwind CSS v4).
- Feature 01 — Design system (`context/feature-specs/01-design-system.md`):
  - shadcn/ui initialized (`components.json`, style `radix-nova`, RSC, Lucide icons, `@/` aliases).
  - UI primitives added via CLI: Button, Card, Dialog, Input, Tabs, Textarea, ScrollArea (`components/ui/*`, left unmodified).
  - `lucide-react` installed.
  - `lib/utils.ts` exposes the reusable `cn()` class-merging helper.
  - `app/globals.css` defines the dark-only Ghost AI palette and maps shadcn semantic tokens onto it (`background`, `card`, `popover`, `primary`, `border`, `ring`, etc.).
  - Project-level utilities available: `bg-base`, `bg-surface`, `bg-elevated`, `bg-subtle`, `text-copy-*`, `border-surface-border(-subtle)`, `text-brand`, `bg-accent-dim`, `text-ai`, `text-state-*`.
  - Verified: type check, ESLint, and production build pass; runtime computed styles are dark with no default light styling.
- Feature 02 — Editor chrome (`context/feature-specs/02-editor.md`):
  - [x] `components/editor/editor-navbar.tsx` — fixed-height (`h-14`) navbar with left/center/right grid sections, sidebar toggle wired to `isSidebarOpen` / `onToggleSidebar`, and no right-side content yet.
  - [x] `components/editor/project-sidebar.tsx` — absolutely positioned, floating overlay that slides in from the left, accepts `isOpen`, exposes `onClose`, and is inert while closed.
  - [x] Sidebar header with `Projects` title + close button; shadcn `Tabs` for `My projects` / `Shared` with empty placeholder states; full-width `New project` button with `Plus` icon at the bottom.
  - [x] `components/dialog-pattern.tsx` — reusable controlled `DialogPattern` shell supporting `title`, `description`, body content, and `footer` actions, styled exclusively with the Ghost AI tokens.
  - [x] Validation: `npx tsc --noEmit`, `npm run lint`, and a temporary dev preview (sidebar open/closed, both tabs, New project, dialog) pass with no console errors; preview route removed afterwards.
  - [x] Route integration: `app/editor/layout.tsx` composes `EditorNavbar` + `ProjectSidebar` around page content with the sidebar open by default; `app/editor/page.tsx` provides the canvas placeholder.

## In Progress

- None.

## Next Up

- Remaining feature units from `context/feature-specs/` (to be scheduled after Feature 02).

## Open Questions

- None.

## Architecture Decisions

- shadcn/ui uses the `radix` base with the `nova` preset (Lucide icons, Geist fonts), matching the UI context.
- `components/ui/*` are protected foundation components — do not edit; apply project styling in app-level components or via tokens in `globals.css`.
- Dark-only theme: all palette values live in `:root` in `app/globals.css`; `<html>` carries the `dark` class so shadcn `dark:` variants apply. No light palette exists.
- `bg-base` is a custom `@utility` rather than a `--color-base` theme entry, because `--color-base` makes Tailwind's `text-base` resolve to a color instead of the base font size. It does not support opacity modifiers (`bg-base/40` is inert); use theme-color tokens such as `bg-subtle/40` when a translucent surface is needed.
- Editor chrome is controlled: the workspace owns `isSidebarOpen`; `EditorNavbar` receives `isSidebarOpen` / `onToggleSidebar`, and `ProjectSidebar` receives `isOpen` / `onClose` (plus optional `onNewProject`).
- `ProjectSidebar` is `absolute inset-y-0 left-0` so it overlays a `relative` workspace container without pushing canvas content; it is `inert` while closed.
- The shared dialog shell lives at `components/dialog-pattern.tsx` (app-level, outside the protected `components/ui/*`) and composes the shadcn Dialog primitives.
- `app/editor/layout.tsx` is the client-side editor shell: it owns `isSidebarOpen` (default `true`) and renders the canvas slot between the navbar and the floating sidebar. The sidebar overlays the canvas, so page content never shifts.
- New routes require `npx next typegen` before `npx tsc --noEmit`; otherwise a stale `.next/types` union rejects the new route in `LayoutProps<...>`.

## Session Notes

- Feature 01 was implemented against the shadcn v4 CLI; `shadcn` is a runtime dependency because `globals.css` imports `shadcn/tailwind.css`.
- Radius base is `--radius: 0.75rem`, so shadcn's `rounded-lg` is 0.75rem (small UI) and `rounded-xl` is 1.05rem (~cards/modals).
- Next session should start from the next file in `context/feature-specs/`.
- Feature 02 spec names `PaneLeftOpen` / `PaneLeftClose`; Lucide React 1.86 exports these as `PanelLeftOpen` / `PanelLeftClose`, which is what the navbar uses. The toggle shows the action icon: close when open, open when closed.
- Feature 02 was verified against the running dev server with a temporary `app/design-check` route, which was deleted after screenshots. No feature-specific dialogs or workspace pages were created.
- `/editor` is the first real consumer of the editor chrome; its page is an intentional canvas placeholder. Dev SSR briefly dropped icon classes after the route was added until the modules recompiled — a fresh server render has no hydration warnings.
- Type-check workflow for new routes: `npx next typegen && npx tsc --noEmit`.
