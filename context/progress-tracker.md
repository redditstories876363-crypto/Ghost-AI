# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Phase 1 — Foundation

## Current Goal

- Feature 09 complete. Awaiting the next feature spec.
- The workspace Share button opens a share dialog backed by `/api/projects/[projectId]/collaborators`. Owners can invite by email, view the Clerk-enriched list, remove collaborators, and copy the project link with temporary "Copied!" feedback; collaborators get a read-only list. Ownership is enforced server-side, and no local user table was added.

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
- Feature 06 — Project APIs (`context/feature-specs/06-project-apis.md`):
  - [x] `GET /api/projects` lists projects where `ownerId` is the authenticated Clerk user ID, newest first (`createdAt desc`), as `{ projects: Project[] }`.
  - [x] `POST /api/projects` creates a project owned by the Clerk user ID as `{ project }` (`201`). A missing, `null`, or blank name defaults to `"Untitled Project"`; the schema's `cuid()` default generates the ID when no client ID is supplied (Feature 07 adds client-supplied room IDs).
  - [x] `PATCH /api/projects/[projectId]` renames an owned project as `{ project }`; `DELETE /api/projects/[projectId]` deletes an owned project as `{ project }`.
  - [x] `lib/projects.ts` owns project persistence: owner-scoped listing/creation plus `renameOwnedProject` / `deleteOwnedProject`, which resolve `not_found` → `404`, non-owner → `403`, and translate a concurrent `P2025` delete/update into `404`.
  - [x] `lib/project-input.ts` parses request bodies at the boundary: empty body → `{}`, non-object or malformed JSON → `400`, and name validation shared by create/rename.
  - [x] `lib/api-response.ts` provides the single error shape (`{ error: string }`) used by both route handlers and the proxy.
  - [x] `proxy.ts` now answers unauthenticated `/api/*` requests with `401` JSON (via `apiError`) while document routes keep the `auth.protect()` sign-in redirect. Handlers re-check `auth()` themselves.
  - [x] Owner checks are enforced before any mutation: a second Clerk user received `403` for PATCH and DELETE on another user's project and saw only their own (empty) list.
  - [x] Verified with `npx next typegen`, `npx tsc --noEmit`, `npm run lint`, and `npm run build` (both routes listed as `ƒ` dynamic). Runtime checks against a production server on port 3100 covered unauthenticated `401` for every method/route, create defaults/trimming/validation, owner rename/delete, `404` for unknown IDs, and `403` for non-owner mutations. Temporary Clerk test users and test projects were deleted afterwards; the database is empty again.

- Feature 07 — Wire editor home (`context/feature-specs/07-wire-editor-home.md`):
  - [x] `app/editor/page.tsx` and `app/editor/[projectId]/page.tsx` are server components. `lib/editor-projects.ts` resolves the Clerk viewer (cached per request) and loads owned + shared projects through `lib/projects.ts`, passing both lists into `EditorWorkspace` → `ProjectSidebar`. There is no client-side initial fetch.
  - [x] `app/editor/layout.tsx` was removed; each editor page composes the shell so navigation and `router.refresh()` always re-read the database lists.
  - [x] `hooks/use-project-dialogs.tsx` now performs real mutations: create → `POST /api/projects` then `router.push("/editor/{roomId}")`; rename → `PATCH /api/projects/[id]` then `router.refresh()`; delete → `DELETE /api/projects/[id]` then `router.push("/editor")` when the active workspace was removed, otherwise refresh. Failures keep the dialog open with an inline `role="alert"` message.
  - [x] Room IDs are `${slugify(name)}-${6-char random suffix}` (`lib/slug.ts`). The suffix is generated once per create dialog, previewed live, and sent as the project `id`, so the Prisma `Project.id` and the Liveblocks room ID are the same value and survive renames.
  - [x] `POST /api/projects` accepts an optional client `id`, validates it (`lib/project-input.ts`: lowercase alphanumerics + single hyphens, max 100 chars), and returns `409` for a duplicate. Feature 06's server-side `cuid()` default still applies when no ID is supplied.
  - [x] Sidebar lists real projects, shows the room ID as the subtitle, links each name to `/editor/[projectId]`, keeps rename/delete on owned projects only, and renders shared projects from collaborator-email matches. Create / rename / delete dialogs preview the room ID, prefill the current name, and show the project name respectively.
  - [x] `app/editor/[projectId]/page.tsx` verifies owner-or-collaborator access via `findAccessibleProject` and `notFound()`s unknown/unshared IDs; it renders a placeholder workspace header until the canvas feature lands.
  - [x] Removed `lib/mock-projects.ts`; project summaries use `types/project.ts`.
  - [x] Verified with `npx next typegen`, `npx tsc --noEmit`, `npm run lint`, and `npm run build`. Runtime checks on a production server covered the empty state, create (room ID preview → navigation → sidebar/workspace), rename (prefill → heading + sidebar refresh, room ID unchanged), active-workspace delete (redirect to `/editor`), non-active delete (refresh without navigation), the shared tab with a seeded collaborator row, collaborator workspace access, `404` for unknown IDs, and API `409` / `400` / `404` responses. Temporary Clerk test user, test projects, and collaborator rows were deleted afterwards.

- Feature 08 — Editor workspace shell (`context/feature-specs/08-editor-workspace-shell.md`):
  - [x] `app/editor/[roomId]/page.tsx` is a server component; the route segment was renamed from `[projectId]` to `[roomId]` so the URL parameter matches the Liveblocks room ID. `hooks/use-project-dialogs.tsx` reads `params.roomId` for the active workspace.
  - [x] `lib/project-access.ts` owns editor identity and room access: `getViewerIdentity()` returns the Clerk `userId`, primary email, and every email address (redirecting unauthenticated visitors to `/sign-in`); `getProjectAccess(roomId)` returns the project when the viewer is the owner or a collaborator, and `null` for missing and inaccessible rooms alike.
  - [x] `lib/editor-projects.ts` resolves owned/shared lists through `getViewerIdentity()`, so one cached helper supplies the Clerk identity for the editor.
  - [x] `components/editor/access-denied.tsx` renders the centered lock-icon screen with a short message and a `/editor` link; the workspace page renders it for nonexistent and unauthorized rooms instead of `notFound()`.
  - [x] `EditorWorkspace` accepts an optional `activeProject`; `EditorNavbar` shows the project name plus Share (disabled until sharing ships) and AI-sidebar actions; `ProjectSidebar` highlights `activeProjectId` with `bg-accent-dim`, a brand-colored room ID, and `aria-current="page"`; `WorkspaceCanvas` fills the center with the dark placeholder; `AiSidebar` is a right slide-over placeholder toggled from the navbar and closed by default.
  - [x] `/editor` (home) keeps the chrome-only navbar with no project name, Share, or AI toggle because no active project is passed.
  - [x] Spec path typos were normalized to `lib/project-access.ts` and `components/editor/access-denied.tsx`; the exported `AccessDenied` component name is unchanged.
  - [x] Verified with `npx next typegen`, `npx tsc --noEmit`, `npm run lint`, and `npm run build`. Runtime checks on a production server covered unauthenticated redirect to `/sign-in`, owner and collaborator workspace rendering, AccessDenied for unknown and unauthorized rooms, sidebar highlight, navbar name/actions, AI sidebar toggle, canvas placeholder, 390px no-overflow, and active-workspace delete redirection. The test project, collaborator row, and temporary Clerk test user were removed afterwards.

- Feature 09 — Share dialog (`context/feature-specs/09-share-dialog.md`):
  - [x] `components/editor/share-dialog.tsx` composes `DialogPattern`: owners get an invite-by-email form, the collaborator list, per-row remove buttons, a project-link row with "Copy link" → temporary "Copied!" feedback (2s), and a Done action; collaborators get the list only. The dialog is mounted only while open, so each opening fetches a fresh list.
  - [x] `hooks/use-project-collaborators.ts` owns the client controller: mount fetch with `AbortController`, retry, invite/remove mutations with inline `role="alert"` errors, clipboard copy with fallback, and copied-state timeout.
  - [x] `lib/clerk-users.ts` enriches collaborator emails through the Clerk Backend API (`clerkClient().users.getUserList`, 100-email batches, exact case-insensitive matching); missing users or failed lookups fall back to the email. `lib/collaborators.ts` owns persistence and summary mapping — no local user table.
  - [x] `GET /api/projects/[projectId]/collaborators` lists for the owner or a collaborator (`404` when neither); `POST` invites and `DELETE /api/projects/[projectId]/collaborators/[collaboratorId]` removes, both owner-only (`403` for collaborators, `404` for missing projects/collaborators). Invitations are trimmed/lowercased and duplicate emails return `409`; invalid emails return `400`.
  - [x] `findProjectRole` and the exported `findProjectWriteFailure` live in `lib/projects.ts`; `getOptionalViewerIdentity` in `lib/project-access.ts` lets routes answer `401` instead of redirecting, and `getProjectAccess` now returns the viewer role used to render the dialog.
  - [x] `EditorNavbar` enables the Share action via `onOpenShare`; `EditorWorkspace` owns the dialog open state and passes `activeProject.viewerRole` from the server page.
  - [x] Verified with `npx next typegen`, `npx tsc --noEmit`, `npm run lint`, and `npm run build`. Runtime checks on a production server covered the owner dialog (invite a Clerk user with avatar and no name, invite a named user, duplicate `409`, remove, Copy link → "Copied!" → revert after 2s), the collaborator read-only dialog, API `200`/`403`/`404`/`400` responses, and DevTools `fetch` calls bypassing the UI. All temporary Clerk users, the test project, and its collaborator rows were deleted afterwards; the real owner account was left intact.

## In Progress

- None.

## Next Up

- Remaining feature units from `context/feature-specs/` (to be scheduled after Feature 09).

## Open Questions

- None.

## Architecture Decisions

- shadcn/ui uses the `radix` base with the `nova` preset (Lucide icons, Geist fonts), matching the UI context.
- `components/ui/*` are protected foundation components — do not edit; apply project styling in app-level components or via tokens in `globals.css`.
- Dark-only theme: all palette values live in `:root` in `app/globals.css`; `<html>` carries the `dark` class so shadcn `dark:` variants apply. No light palette exists.
- `bg-base` is a custom `@utility` rather than a `--color-base` theme entry, because `--color-base` makes Tailwind's `text-base` resolve to a color instead of the base font size. It does not support opacity modifiers (`bg-base/40` is inert); use theme-color tokens such as `bg-subtle/40` when a translucent surface is needed.
- Editor chrome is controlled: the workspace owns `isSidebarOpen`; `EditorNavbar` receives `isSidebarOpen` / `onToggleSidebar`, and `ProjectSidebar` receives `isOpen`, `onClose`, `ownedProjects`, `sharedProjects`, `onNewProject`, `onRenameProject`, and `onDeleteProject`.
- `ProjectSidebar` is `absolute inset-y-0 left-0` so it overlays a `relative` workspace container without pushing canvas content; it is `inert` while closed.
- The shared dialog shell lives at `components/dialog-pattern.tsx` (app-level, outside the protected `components/ui/*`) and composes the shadcn Dialog primitives.
- Editor pages compose the chrome directly: `app/editor/page.tsx` and `app/editor/[roomId]/page.tsx` are async server components that call `getEditorProjects()` (via `lib/editor-projects.ts`) and render `EditorWorkspace` with real lists. There is no `app/editor/layout.tsx`; page-level composition guarantees a fresh sidebar after navigation and `router.refresh()`. `EditorWorkspace` wraps the client chrome in `ProjectDialogsProvider`, which owns the dialog state and `isSidebarOpen` render boundary.
- New routes require `npx next typegen` before `npx tsc --noEmit`; otherwise a stale `.next/types` union rejects the new route in `LayoutProps<...>`.
- Auth route strings live in `lib/auth-routes.ts`. `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `NEXT_PUBLIC_CLERK_SIGN_UP_URL` are normalized to pathnames with `/sign-in` / `/sign-up` fallbacks so the proxy, provider, and Clerk components share one source of truth.
- `proxy.ts` is the Next.js 16 middleware convention and the only route-protection layer: `clerkMiddleware` protects every non-public path, using `auth.protect()` for document routes and a `401` JSON response for `/api/*` (see the Feature 06 decision), with `signInUrl` / `signUpUrl` passed through the middleware options. `createRouteMatcher` is not used because it is deprecated in `@clerk/nextjs` 7.
- Clerk theming lives in `lib/clerk-appearance.ts` and uses the Core 3 appearance shape (`appearance={{ theme: dark, variables }}` from `@clerk/ui/themes`), not the legacy `baseTheme` key.
- Auth pages live in the `app/(auth)` route group with optional catch-all segments (`[[...sign-in]]`, `[[...sign-up]]`) so Clerk's multi-step flows resolve under the same URLs.
- Cache Components is enabled: `app/loading.tsx` gives the auth-gated `/` page its Suspense boundary, and the Clerk `SignIn` / `SignUp` components are wrapped in `Suspense` because they read the URL on the client.
- Project dialog state and mutations live in one client controller (`ProjectDialogsProvider` in `hooks/use-project-dialogs.tsx`) mounted by `EditorWorkspace`; the editor home, sidebar, and dialog host consume it through `useProjectDialogs`, so the sidebar stays a controlled presentational component.
- The project ID doubles as the Liveblocks room ID. The client builds `${slugify(name)}-${sixCharacterSuffix}` when the create dialog opens, sends it as `id` to `POST /api/projects`, and navigates to `/editor/{id}`. The server validates the format (`lowercase alphanumerics + single hyphens`, max 100 chars) and returns `409` on a duplicate; renames keep the ID stable.
- Shared projects are the projects where the viewer's Clerk email addresses match a `ProjectCollaborator.email` (case-insensitive), excluding projects they own. The sidebar renders them in the Shared tab without rename/delete actions.
- Collaborator persistence lives in `lib/collaborators.ts`; Clerk enrichment lives in `lib/clerk-users.ts`. There is no local user table: only emails are stored, and list responses resolve display names/avatars through the Clerk Backend API, falling back to the email when no account matches or the lookup fails.
- Collaborator API contract: `GET` is allowed for the owner or any collaborator; `POST` (invite) and `DELETE` (remove) are owner-only. Routes reuse `findProjectWriteFailure` from `lib/projects.ts` so missing projects return `404` and non-owner members get `403`. Invite emails are trimmed and lowercased at the boundary so the `(projectId, email)` unique constraint also blocks case-variant duplicates; duplicates return `409`.
- The share dialog is mounted only while open (`EditorWorkspace` owns `isShareDialogOpen` and passes `activeProject.viewerRole` from the server). Mounting per open gives fresh data without a reset effect, which also satisfies the React hooks lint rule against synchronous `setState` in effects. Clipboard copy uses `lib/clipboard.ts` and keeps the "Copied!" label for 2 seconds.
- Mutations reconcile through the server: create navigates to the new workspace, rename calls `router.refresh()`, and delete either redirects to `/editor` (active workspace) or refreshes in place. No optimistic client list is kept.
- The mobile sidebar scrim is an `md:hidden`, `aria-hidden` overlay rendered only while the sidebar is open; it sits below the sidebar (`z-30` vs `z-40`) and covers the workspace area under the navbar.
- Prisma is multi-file: `prisma/schema.prisma` keeps the `prisma-client` generator and the `postgresql` datasource, while domain models live under `prisma/models/`. `prisma.config.ts` points `schema` at the whole `prisma/` directory.
- `prisma.config.ts` loads `.env.local` first and falls back to `.env`; Next.js already reads `.env.local`, so the CLI and the app share one `DATABASE_URL` without duplicating the secret.
- The Prisma CLI is pinned to `7.10.1` (same release as `@prisma/client` and `@prisma/adapter-pg`). The Prisma 8 RC CLI on npm `latest` refuses the Prisma 7 `migrate` / `generate` commands and redirects to `@prisma/prisma7`.
- `lib/prisma.ts` is the only place a `PrismaClient` is constructed. URLs starting with `prisma+postgres://` use `accelerateUrl`; all others use `new PrismaPg({ connectionString })`. The instance is cached on `globalThis` in development and kept module-scoped in production.
- `ProjectCollaborator.createdByEmail` captures the "creation email" from the spec: the email of the user who added the collaborator, as opposed to the collaborator's own `email`.
- `lib/projects.ts` is the only module that reads or writes project rows. Ownership failures are modeled as `ProjectMutationResult` (`{ ok: true, project }` or `{ ok: false, reason: "not_found" | "forbidden" }`) instead of thrown errors, so route handlers map outcomes to `404` / `403` explicitly. A Prisma `P2025` from a concurrent delete/update is translated to `not_found`.
- `proxy.ts` answers unauthenticated `/api/*` requests with `401` JSON. Clerk's `auth.protect()` redirects document requests and returns `404` for non-document requests, so it cannot satisfy the API contract; document routes keep `auth.protect()` and its sign-in redirect. Route handlers still verify `auth()` themselves (defense in depth per `code-standards.md`).
- Project API response shapes: `{ projects }` for list, `{ project }` for create/rename/delete, `{ error: string }` for failures. `POST` returns `201`; `DELETE` returns `200` with the deleted project (matching `PATCH`) rather than `204`.
- Create treats a missing, `null`, or whitespace-only name as absent and stores `"Untitled Project"`; rename requires a non-blank string and returns `400` otherwise. Request bodies are parsed with `request.text()` + `JSON.parse` so an empty body is `{}` while malformed JSON is a `400`.
- The project list contains only projects the user owns (`ownerId` filter). Feature 07 adds the collaborator list by email; ordering remains `createdAt desc`, which uses the existing `@@index([createdAt])`.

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
- Feature 06 was verified against a production build on port 3100 with two temporary `+clerk_test` users (`feature06-owner@…`, `feature06-other@…`; test OTP `424242`). Authenticated checks ran as same-origin `fetch` calls from the signed-in browser session. Both users and every test project were deleted afterwards, so the `projects` table is empty.
- Feature 06 validates the request body before the ownership lookup, so a non-owner sending an invalid body receives `400` rather than `403`; with a valid body they receive `403`. This matches `code-standards.md` (validate input first, then enforce ownership before the mutation).
- UI wiring landed in Feature 07: `hooks/use-project-dialogs.tsx` calls the project API and the editor pages load real data server-side; `lib/mock-projects.ts` was deleted.
- Feature 07 was verified against a production build on port 3100 with a temporary Clerk user created through the Backend API and a sign-in token; a seeded collaborator row exercised the Shared tab. The user, projects, and collaborator rows were deleted afterwards, so the `projects` and `project_collaborators` tables are empty.
- The hosted database intermittently returned Prisma `ETIMEDOUT` during Feature 07 verification. Retrying the same action succeeded, so the timeouts are infrastructure-side; the UI keeps the dialog open and shows the API error on a failed mutation instead of discarding input.
- The workspace route segment is `[roomId]` (renamed from `[projectId]` in Feature 08) to mirror the Liveblocks room model. The Prisma project ID is still the room ID, so sidebar and dialog links stay `/editor/{project.id}`.
- `lib/project-access.ts` is the only editor module that reads Clerk identity: `getViewerIdentity()` is request-cached and returns the user ID, primary email, and every email address (collaborator matching still checks all addresses, per `architecture-context.md`); `getProjectAccess(roomId)` delegates to `findAccessibleProject` and returns `{ project, role }` or `null` for both unknown and unauthorized rooms so the page cannot enumerate them. `getOptionalViewerIdentity()` is the non-redirecting variant used by collaborator route handlers.
- The workspace page renders `AccessDenied` as a standalone full-viewport screen instead of calling `notFound()`, so missing and unshared rooms produce the same response. `AccessDenied` is a server component with a lock icon, a short message, and a link to `/editor`.
- `EditorWorkspace` takes an optional `activeProject`; the AI sidebar and share dialog open states live in `WorkspaceChrome` next to `isSidebarOpen`, and `EditorNavbar` only renders the Share and AI actions when a project is active. The `/editor` home therefore keeps the chrome-only navbar without extra props.
- The Share action opens `ShareDialog`; the right-hand AI pane and the canvas remain placeholders with no Liveblocks or AI calls.
- Active-room styling is prop-driven: `ProjectSidebar` receives `activeProjectId` and applies `bg-accent-dim` plus `text-brand` to the room ID, with `aria-current="page"` on the link. The sidebar stays presentational and does not read the route itself.
- The local `DATABASE_URL` uses `sslmode=verify-full` instead of `require`. `pg` currently treats `require` as `verify-full`, so behavior is unchanged while the `pg-connection-string` deprecation warning is silenced. Restart the dev server after changing `.env.local` so the new URL is loaded.
- Next.js 16 instant-navigation validation flagged the editor routes because `getViewerIdentity()` calls `currentUser()`. Both `app/editor/page.tsx` and `app/editor/[roomId]/page.tsx` export `instant = false`: access and per-viewer project lists must resolve before any workspace UI renders, so blocking navigation is intentional. Revisit streaming (`Suspense` + `use cache: private`) if instant editor navigation becomes a requirement.
- Feature 09 was verified against a production build on port 3100 with two temporary Clerk users created through the Backend API and sign-in tokens; the real owner email was invited only as a collaborator row to confirm the avatar-only fallback, then removed again. Temporary users were deleted by exact ID (never by email filter), the test project cascaded its collaborator rows, and the real owner account (`user_3MzC0ovHcuQu2NT22nZlf45iWlR`) was read back to confirm it was untouched.
- The long-running dev server kept a stale Turbopack module graph after `findProjectRole` was added to `lib/projects.ts` (the export resolved to `undefined` in every route), so it was restarted. Production builds and a fresh dev server resolve the export; restart the dev server if the same stale-module error appears after adding exports.
