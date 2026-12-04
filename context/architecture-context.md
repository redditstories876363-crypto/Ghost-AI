# Architecture Context

## Stack

| Layer            | Technology              | Role                                                           |
| ---------------- | ----------------------- | -------------------------------------------------------------- |
| Framework        | Next.js 16 + TypeScript | Full-stack app with server/client boundaries                   |
| UI               | Tailwind + shadcn/ui    | Component composition and styling                              |
| Auth             | Clerk                   | User identity and route protection                             |
| Database         | Prisma + PostgreSQL     | Relational metadata: projects, collaborators, specs, task runs |
| Canvas           | Liveblocks + React Flow | Real-time collaborative canvas, presence, and cursors          |
| Background tasks | Trigger.dev             | Durable AI generation workflows                                |
| Artifact storage | Vercel Blob             | Canvas snapshots and generated Markdown specs                  |

## System Boundaries

- `app/api` — Authenticated request handlers: input validation, ownership checks, task triggering, and persistence.
- `trigger` — Long-running background jobs: AI design generation and spec generation.
- `lib` — Shared infrastructure: Prisma client, access control helpers, and utilities.
- `components` — UI composition: canvas surfaces, sidebars, dialogs, and interactive elements.
- `prisma` — Database schema, migrations, and generator configuration. The generated client is emitted to `app/generated/prisma` (gitignored).
- `data` — Legacy local directory. Not used for new artifacts.

## Storage Model

- **Database**: metadata, ownership, relationships, and task run records.
- **Vercel Blob**: generated artifacts — canvas snapshots at `canvas/{projectId}.json` and specs at `specs/{projectId}/{specId}.md`.
- Project records, spec records, and task run records belong in PostgreSQL.
- Canvas content and Markdown output are stored in and retrieved from Vercel Blob.
- The blob URL is stored in the database (`canvasJsonPath`, `filePath`) as the reference to the artifact.

## Auth and Collaboration Model

- Every project has a single owner (Clerk user ID).
- A project's database ID doubles as its Liveblocks room ID. Room IDs are built once at creation from the slugified project name plus a short random suffix and are never changed by renames.
- Projects can include additional collaborators.
- Collaborator records store only an email address. Display names and avatars are resolved per request through the Clerk Backend API and fall back to the email; there is no local user table.
- Any project member can list collaborators. Inviting and removing collaborators are owner-only operations.
- Shared project visibility is resolved by matching the viewer's Clerk email addresses against `ProjectCollaborator.email`.
- Only authenticated users can access protected routes.
- Only the owner or a collaborator can mutate project resources.
- Liveblocks room tokens are issued only after verifying project membership.
- Liveblocks UserMeta carries the Clerk user ID, display name, avatar URL, and a deterministic cursor color; Presence carries the cursor in React Flow canvas coordinates (`null` when outside the canvas) and a `thinking` flag.
- Presence is ephemeral: collaborator avatars and live cursors are derived from connected clients, never persisted. The current Clerk user is excluded from both lists, and duplicate connections for one user collapse to a single avatar.

## Starter System Designs

- Prebuilt templates are static canvas snapshots stored in the codebase (`components/editor/starter-templates.ts`).
- Templates are loaded into the active Liveblocks room when a user imports one.
- Import can occur from within the editor at any time through the navbar Templates action.
- Import replaces the current canvas: existing nodes and edges are deleted from the room before the template's nodes and edges are added, then the view fits the imported diagram.
- Template data follows the same node/edge schema as user-created canvas content.
- Templates do not require a separate database record; they are resolved by template ID at import time.

## AI Generation Model

### Design Generation

- Input: user prompt, project context, and current canvas state.
- Execution: durable background task via Trigger.dev.
- Output: structured node and edge updates written into the shared Liveblocks room.

### Spec Generation

- Input: current canvas graph and project context.
- Execution: durable background task via Trigger.dev.
- Output: Markdown technical spec saved to the filesystem and linked to the project in the database.

## Invariants

1. Request handlers do not run long-lived AI work — that belongs in background tasks.
2. Metadata and large generated artifacts are stored in separate layers.
3. Auth and ownership are enforced at every mutation boundary.
4. Client components are used only where browser interactivity or real-time state requires them.
5. The canvas schema must remain consistent between user-created content and imported templates.
