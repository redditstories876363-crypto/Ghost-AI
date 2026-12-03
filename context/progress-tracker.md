# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Phase 1 — Foundation

## Current Goal

- Feature 05 complete. Awaiting the next feature spec.
- Prisma data models, the cached client singleton, and the first migration are in place against the hosted PostgreSQL database.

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
  - [x] `components/editor/editor-navbar.tsx` — fixed-height (`h-14`) navbar with left/center/right grid sections, sidebar toggle wired to `isSidebarOpen` / `onToggleSidebar`; the right section now hosts Clerk's `UserButton` (Feature 03).
  - [x] `components/editor/project-sidebar.tsx` — absolutely positioned, floating overlay that slides in from the left, accepts `isOpen`, exposes `onClose`, and is inert while closed.
  - [x] Sidebar header with `Projects` title + close button; shadcn `Tabs` for `My projects` / `Shared` with empty placeholder states; full-width `New project` button with `Plus` icon at the bottom.
  - [x] `components/dialog-pattern.tsx` — reusable controlled `DialogPattern` shell supporting `title`, `description`, body content, and `footer` actions, styled exclusively with the Ghost AI tokens.
  - [x] Validation: `npx tsc --noEmit`, `npm run lint`, and a temporary dev preview (sidebar open/closed, both tabs, New project, dialog) pass with no console errors; preview route removed afterwards.
  - [x] Route integration: `app/editor/layout.tsx` composes `EditorNavbar` + `ProjectSidebar` around page content with the sidebar open by default; `app/editor/page.tsx` provides the canvas placeholder.
- Feature 03 — Authentication (`context/feature-specs/03-auth.md`):
  - [x] `@clerk/ui` installed; `lib/clerk-appearance.ts` composes Clerk's `dark` theme with appearance variables that point at the Ghost AI CSS variables (colors, fonts, radius). No hardcoded colors.
  - [x] `app/layout.tsx` wraps the document in `ClerkProvider` with the shared appearance plus `signInUrl` / `signUpUrl` from `lib/auth-routes.ts`.
  - [x] `proxy.ts` at the project root runs `clerkMiddleware` and protects every route by default; only `SIGN_IN_ROUTE` and `SIGN_UP_ROUTE` (from `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `NEXT_PUBLIC_CLERK_SIGN_UP_URL`, with `/sign-in` / `/sign-up` fallbacks) and their subpaths are public. Unauthenticated requests redirect to the app sign-in page with a `redirect_url`.
  - [x] `components/auth/auth-shell.tsx` + `app/(auth)/layout.tsx` provide the two-panel layout: brand panel (compact logo, tagline, text-only feature list) hidden below `lg`, centered Clerk form on the right. No gradients, hero sections, cards, or long scroll.
  - [x] `app/(auth)/sign-in/[[...sign-in]]/page.tsx` and `app/(auth)/sign-up/[[...sign-up]]/page.tsx` render Clerk's `SignIn` / `SignUp` inside `Suspense` (required by Cache Components).
  - [x] `app/page.tsx` reads `auth()` and redirects authenticated users to `/editor` and unauthenticated users to the sign-in route; `app/loading.tsx` supplies the Suspense boundary required by Cache Components.
  - [x] `EditorNavbar` right section renders Clerk's default `UserButton`; the built-in user menu (Manage account / Sign out) is unchanged.
  - [x] Verified with `npx next typegen`, `npx tsc --noEmit`, `npm run lint`, and `npm run build`. Runtime checks: `/` and `/editor` redirect unauthenticated users to `/sign-in` (307), `/sign-in` and `/sign-up` return 200, sign-up + email verification lands on `/editor`, sign-in with an existing password returns to `/editor`, `/` redirects signed-in users to `/editor`, sign-out returns to `/sign-in`, and the auth layout has no horizontal overflow at 390px.
- Feature 04 — Project dialogs (`context/feature-specs/04-project-dialogs.md`):
  - [x] `app/editor/page.tsx` renders `components/editor/editor-home.tsx` — centered heading, description, and `New Project` button with a `Plus` icon, no cards.
  - [x] `components/editor/project-dialogs.tsx` composes Create / Rename / Delete dialogs on the shared `DialogPattern` shell. Create shows a live slug preview; rename prefills the input, auto-focuses it, shows the current name in the description, and submits on Enter; delete is input-free with a destructive confirm button.
  - [x] `hooks/use-project-dialogs.tsx` provides `ProjectDialogsProvider` + `useProjectDialogs` — dialog mode/project, form name, derived slug, `canSubmit`, pending state, and mock create/rename/delete mutations in one controller.
  - [x] Name validation requires a non-empty slug: a name made only of punctuation (`*!!!!*`) trims to a truthy string but slugifies to `""`, so create and rename stay disabled, the input is flagged `aria-invalid`, and the dialog shows "Include at least one letter or number." — the same rule guards `submit()`.
  - [x] `components/editor/project-sidebar.tsx` renders mock owned/shared projects with rename/delete actions only on owned projects, and adds an `md:hidden` backdrop scrim that closes the sidebar on tap outside.
  - [x] `components/editor/editor-workspace.tsx` keeps the existing navbar/sidebar composition and sidebar open state while wiring sidebar create/rename/delete and the dialog host.
  - [x] Mock data in `lib/mock-projects.ts`, slug helper in `lib/slug.ts`; no API calls or persistence.
  - [x] Verified with `npx tsc --noEmit` and `npm run lint`; browser checks covered create (live slug, Enter submit, loading), rename (prefill, focus, Enter), delete (destructive confirm), shared-tab action hiding, and mobile scrim/tap-outside behaviour.
- Feature 05 — Prisma (`context/feature-specs/05-prisma.md`):
  - [x] `prisma/models/project.prisma` adds `Project` (Clerk `ownerId`, `name`, optional `description`, `ProjectStatus` `DRAFT` / `ARCHIVED` defaulting to `DRAFT`, optional `canvasJsonPath`, `createdAt` / `updatedAt`, indexes on `ownerId` and `createdAt`) and `ProjectCollaborator` (cascade-deleting `project` relation, `email`, `createdByEmail`, `createdAt`, unique `projectId` + `email`, indexes on `email` and `projectId` + `createdAt`).
  - [x] `lib/prisma.ts` exports one cached `PrismaClient`: `prisma+postgres://` URLs use Accelerate via `accelerateUrl`, every other URL uses `@prisma/adapter-pg` with `new PrismaPg({ connectionString })`; the instance is cached on `globalThis` outside production for hot reloads.
  - [x] Prisma CLI pinned to `7.10.1` to match `@prisma/client` 7.10.1 and `@prisma/adapter-pg` 7.10.1 — the previously installed Prisma 8 RC CLI rejects the Prisma 7 `migrate` / `generate` commands.
  - [x] `prisma7.config.ts` renamed to the conventional `prisma.config.ts` and loads `.env.local` before `.env`, so the CLI reads the same `DATABASE_URL` as Next.js.
  - [x] Migration `20261203205247_add_project_models` created and applied to the hosted PostgreSQL database; `prisma migrate status` reports the schema up to date.
  - [x] `postinstall` runs `prisma generate` because the generated client at `app/generated/prisma` is gitignored.
  - [x] Verified with `npx prisma validate`, `npx tsc --noEmit`, `npm run lint`, and `npm run build`; a temporary public route returned `{ projectCount: 0 }` from the running production build, proving the generated client, pg adapter, and database connection work inside Next.js. The route and temporary proxy bypass were removed afterwards.

## In Progress

- None.

## Next Up

- Remaining feature units from `context/feature-specs/` (to be scheduled after Feature 05).

## Open Questions

- None.

## Architecture Decisions

- shadcn/ui uses the `radix` base with the `nova` preset (Lucide icons, Geist fonts), matching the UI context.
- `components/ui/*` are protected foundation components — do not edit; apply project styling in app-level components or via tokens in `globals.css`.
- Dark-only theme: all palette values live in `:root` in `app/globals.css`; `<html>` carries the `dark` class so shadcn `dark:` variants apply. No light palette exists.
- `bg-base` is a custom `@utility` rather than a `--color-base` theme entry, because `--color-base` makes Tailwind's `text-base` resolve to a color instead of the base font size. It does not support opacity modifiers (`bg-base/40` is inert); use theme-color tokens such as `bg-subtle/40` when a translucent surface is needed.
- Editor chrome is controlled: the workspace owns `isSidebarOpen`; `EditorNavbar` receives `isSidebarOpen` / `onToggleSidebar`, and `ProjectSidebar` receives `isOpen`, `onClose`, `projects`, `onNewProject`, `onRenameProject`, and `onDeleteProject`.
- `ProjectSidebar` is `absolute inset-y-0 left-0` so it overlays a `relative` workspace container without pushing canvas content; it is `inert` while closed.
- The shared dialog shell lives at `components/dialog-pattern.tsx` (app-level, outside the protected `components/ui/*`) and composes the shadcn Dialog primitives.
- `app/editor/layout.tsx` mounts `ProjectDialogsProvider` around the client `EditorWorkspace`, which owns `isSidebarOpen` (default `true`) and renders the page slot between the navbar and the floating sidebar. The sidebar overlays the canvas, so page content never shifts.
- New routes require `npx next typegen` before `npx tsc --noEmit`; otherwise a stale `.next/types` union rejects the new route in `LayoutProps<...>`.
- Auth route strings live in `lib/auth-routes.ts`. `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `NEXT_PUBLIC_CLERK_SIGN_UP_URL` are normalized to pathnames with `/sign-in` / `/sign-up` fallbacks so the proxy, provider, and Clerk components share one source of truth.
- `proxy.ts` is the Next.js 16 middleware convention and the only route-protection layer: `clerkMiddleware` protects every path by default via `auth.protect()`, with `signInUrl` / `signUpUrl` passed through the middleware options. `createRouteMatcher` is not used because it is deprecated in `@clerk/nextjs` 7.
- Clerk theming lives in `lib/clerk-appearance.ts` and uses the Core 3 appearance shape (`appearance={{ theme: dark, variables }}` from `@clerk/ui/themes`), not the legacy `baseTheme` key.
- Auth pages live in the `app/(auth)` route group with optional catch-all segments (`[[...sign-in]]`, `[[...sign-up]]`) so Clerk's multi-step flows resolve under the same URLs.
- Cache Components is enabled: `app/loading.tsx` gives the auth-gated `/` page its Suspense boundary, and the Clerk `SignIn` / `SignUp` components are wrapped in `Suspense` because they read the URL on the client.
- Project dialog state lives in one client controller (`ProjectDialogsProvider` in `hooks/use-project-dialogs.tsx`) mounted by `app/editor/layout.tsx`; the editor home, sidebar, and dialog host consume it through `useProjectDialogs`, so the sidebar stays a controlled presentational component.
- Feature 04 mutations are mocked: `lib/mock-projects.ts` seeds owned and collaborator projects, and the controller adds/renames/deletes them in local state after a 350ms simulated delay so the loading state is exercised without an API.
- Project slugs are derived with `lib/slug.ts` (`slugify`); the create dialog previews the slug live and falls back to a muted placeholder while the name is empty.
- Name validity is defined by the slug, not by `trim()`: create and rename require `name.trim().length > 0 && slug.length > 0`. `canSubmit` is computed once in the dialog controller so the button state, `aria-invalid`, and `submit()` cannot disagree, and no project can be persisted with an empty slug.
- The mobile sidebar scrim is an `md:hidden`, `aria-hidden` overlay rendered only while the sidebar is open; it sits below the sidebar (`z-30` vs `z-40`) and covers the workspace area under the navbar.
- Prisma is multi-file: `prisma/schema.prisma` keeps the `prisma-client` generator and the `postgresql` datasource, while domain models live under `prisma/models/`. `prisma.config.ts` points `schema` at the whole `prisma/` directory.
- `prisma.config.ts` loads `.env.local` first and falls back to `.env`; Next.js already reads `.env.local`, so the CLI and the app share one `DATABASE_URL` without duplicating the secret.
- The Prisma CLI is pinned to `7.10.1` (same release as `@prisma/client` and `@prisma/adapter-pg`). The Prisma 8 RC CLI on npm `latest` refuses the Prisma 7 `migrate` / `generate` commands and redirects to `@prisma/prisma7`.
- `lib/prisma.ts` is the only place a `PrismaClient` is constructed. URLs starting with `prisma+postgres://` use `accelerateUrl`; all others use `new PrismaPg({ connectionString })`. The instance is cached on `globalThis` in development and kept module-scoped in production.
- `ProjectCollaborator.createdByEmail` captures the "creation email" from the spec: the email of the user who added the collaborator, as opposed to the collaborator's own `email`.

## Session Notes

- Feature 01 was implemented against the shadcn v4 CLI; `shadcn` is a runtime dependency because `globals.css` imports `shadcn/tailwind.css`.
- Radius base is `--radius: 0.75rem`, so shadcn's `rounded-lg` is 0.75rem (small UI) and `rounded-xl` is 1.05rem (~cards/modals).
- Next session should start from the next file in `context/feature-specs/`.
- Feature 02 spec names `PaneLeftOpen` / `PaneLeftClose`; Lucide React 1.86 exports these as `PanelLeftOpen` / `PanelLeftClose`, which is what the navbar uses. The toggle shows the action icon: close when open, open when closed.
- Feature 02 was verified against the running dev server with a temporary `app/design-check` route, which was deleted after screenshots. No feature-specific dialogs or workspace pages were created.
- `/editor` is the first real consumer of the editor chrome; Feature 02 shipped it as a canvas placeholder and Feature 04 replaced that with the editor home. Dev SSR briefly dropped icon classes after the route was added until the modules recompiled — a fresh server render has no hydration warnings.
- Type-check workflow for new routes: `npx next typegen && npx tsc --noEmit`.
- Feature 03 runs against `@clerk/nextjs` 7.10.13 and `@clerk/ui` 1.47.1. `.env.local` only defines the publishable and secret keys, so the sign-in / sign-up URL env vars resolve through the fallbacks in `lib/auth-routes.ts`; no new env var names were introduced.
- Auth routing was verified against a production server on port 3100 using a temporary `+clerk_test` user (Clerk test OTP `424242`). The user was deleted through the Clerk Backend API after verification; no test credentials or sessions remain.
- Feature 04 was verified against the dev server on port 3000 with a temporary `feature04+clerk_test@example.com` Clerk test user (test OTP `424242`); the user was deleted through the Clerk Backend API afterwards.
- Feature 05 applied migration `20261203205247_add_project_models` to the hosted Prisma Postgres database referenced by `DATABASE_URL` in `.env.local` (`db.prisma.io`, `sslmode=require`). `pg` prints a forward-looking warning that `sslmode=require` will adopt libpq semantics in pg v9; it is a library warning, not a migration failure. Prefer `sslmode=verify-full` when the connection string is rotated.
- The generated client under `app/generated/prisma` is gitignored, so `package.json` runs `prisma generate` on `postinstall`; run `npx prisma generate` manually after pulling a schema change that has not been installed yet.
- With the Prisma 7 CLI, `migrate dev` does not regenerate the client; run `npx prisma generate` explicitly. Command sequence used: `npx prisma migrate dev --name add_project_models` then `npx prisma generate`.
