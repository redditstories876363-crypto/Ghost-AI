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
- `src/trigger` — Long-running background jobs: AI design generation and spec generation. Tasks are registered by `trigger.config.ts` (`dirs: ["./src/trigger"]`).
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

### Canvas Persistence

- Liveblocks Storage remains the live, real-time canvas state. Autosave is a background snapshot of that state, not a second source of truth.
- After any change to nodes or edges, the client serializes a stable snapshot (no selection, dragging, hover, or measurement fields) and debounces writes for 800ms.
- `PUT /api/projects/[projectId]/canvas` validates the snapshot, verifies the viewer is an owner or collaborator, writes `canvas/{projectId}.json` with `@vercel/blob` (overwriting the same path), and stores the returned URL on `Project.canvasJsonPath`.
- `GET /api/projects/[projectId]/canvas` returns the saved snapshot for a project member, or `null` when the project has never been saved.
- An empty room hydrates from the saved snapshot on open. A room that already contains nodes or edges skips the load so active collaboration is never overwritten.
- Blob access follows the store's creation-time type: writes default to `access: "public"` and reads fetch the stored URL; `BLOB_CANVAS_ACCESS=private` switches writes to `access: "private"` and reads to the SDK's authenticated `get`. `BLOB_READ_WRITE_TOKEN` must be set for the app runtime.

### Spec Persistence and Download

- `ProjectSpec` stores metadata only: `id`, `projectId` (cascade relation to `Project`), `filePath` (the Vercel Blob URL), and `createdAt`. The Markdown content never enters PostgreSQL.
- The `generate-spec` task uploads its generated document immediately after generation. `lib/spec-storage.ts` generates a UUID spec ID, writes `specs/{projectId}/{specId}.md` to Vercel Blob, then creates the `ProjectSpec` row. The task returns the Markdown as run output and records `specId` in run metadata.
- Specs are immutable: each generation gets a new ID and pathname, unlike the single overwritten canvas snapshot.
- Blob access uses the same store mode as canvas persistence. `BLOB_SPEC_ACCESS` overrides when set and otherwise falls back to `BLOB_CANVAS_ACCESS`.
- `GET /api/projects/[projectId]/specs/[specId]/download` requires authentication, verifies project membership, verifies the spec belongs to that project, reads the blob through its stored `filePath`, and returns it as a Markdown attachment. Missing projects and specs return `404`; an existing project the viewer cannot access returns `403`; unauthenticated requests return `401`.
- `GET /api/projects/[projectId]/specs` lists spec metadata only (`id`, `filename`, `createdAt`) newest first for a project member. `GET /api/projects/[projectId]/specs/[specId]` returns one spec's metadata plus its Markdown content for preview. Both routes apply the same auth and ownership rules as the download route and read the blob server-side, so Blob URLs never reach the browser.
- The AI sidebar Specs tab loads the list from these endpoints, mounts a preview dialog that fetches one document on demand, and points each download action at the download route. Content is held only while the preview dialog is open.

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
- Presence is ephemeral: collaborator avatars and live cursors are derived from connected clients, never persisted. The current Clerk user is excluded from both lists, and duplicate connections for one user collapse to a single avatar. Cursor badges show a spinner while a participant's presence has `thinking: true`.
- The Liveblocks providers wrap the entire editor workspace (`components/editor/workspace-room.tsx`), so the canvas and the AI sidebar share one room connection. Presence, Storage, and feeds are read from that single room rather than from parallel client state.
- Each room has two durable, room-scoped feeds. `ai-status-feed` carries shared AI activity: the sidebar creates it lazily if missing, subscribes with `useFeedMessages`, and displays only the newest valid message; full feed history is never rendered. `ai-chat` carries collaborative chat: the AI Architect thread subscribes to it and renders validated messages in chronological order. Both feeds are created lazily and payloads are validated through `types/tasks.ts` before display; the two feeds are never mixed.
- Chat messages are `ai-chat` feed payloads, not presence or Storage: `{ sender, role, content, timestamp }`, validated with a Zod schema before rendering. Sending uses the current Liveblocks display name, and the composer clears its draft only after the write succeeds.
- "AI is working" is ephemeral presence (`thinking`), not a persisted status: the AI agent sets it while a run is active, and the composer/send button and cursor spinners read it from `useOthers`.

## Starter System Designs

- Prebuilt templates are static canvas snapshots stored in the codebase (`components/editor/starter-templates.ts`).
- Templates are loaded into the active Liveblocks room when a user imports one.
- Import can occur from within the editor at any time through the navbar Templates action.
- Import replaces the current canvas: existing nodes and edges are deleted from the room before the template's nodes and edges are added, then the view fits the imported diagram.
- Template data follows the same node/edge schema as user-created canvas content.
- Templates do not require a separate database record; they are resolved by template ID at import time.

## AI Generation Model

### Design Generation

- Input: user prompt plus the current canvas state read from Liveblocks Storage.
- Execution: a durable Trigger.dev task calls OpenCode Go through `@ai-sdk/openai-compatible` and validates the returned JSON action plan.
- Supported actions: add, move, resize, update data, and delete a node; add and delete an edge.
- Output: validated actions are applied atomically with `mutateFlow` (`@liveblocks/react-flow/node`) into the shared Liveblocks room, so AI edits follow the same Storage pipeline as user edits.
- Progress: the task broadcasts typed `ai-activity` room events (`thinking`, `generating`, `applying`, `complete`, `error`) and sets ephemeral AI presence (`cursor`, `thinking`) under a dedicated agent user. Presence is cleared when the run ends, including failures.
- Client flow: the AI Architect composer posts the prompt into `ai-chat`, starts the run through `POST /api/ai/design`, mints the run-scoped read token through `POST /api/ai/design/token`, and tracks the run with `useRealtimeRun(runId, { accessToken })`. The run's final output or error is written back into `ai-chat` as a `Ghost AI` assistant message, then local run state resets.
- Canvas updates are never written by the client: AI edits land in Liveblocks Storage through the task's `mutateFlow` call and render automatically through `useLiveblocksFlow`.
- Shared status UI: the AI sidebar's composer reads the room's `ai-status-feed` for a compact strip shown only while a run is active, while the ephemeral `thinking` presence drives the "AI is working" state and composer lock. The feed payload contract lives in `types/tasks.ts` and is available to design and spec workflows.
- Constraints: allowed node shapes, palette colors, handle names, layout spacing, and role-based styling are encoded in the prompt and re-validated before any mutation. Invalid actions are dropped, coordinates/sizes are clamped, and dangling edges are removed.

### Task Runs and Tokens

- `POST /api/ai/design` validates the prompt plus `roomId` / `projectId`, verifies project membership, triggers the `design-agent` task with `{ prompt, roomId }`, records a `TaskRun`, and returns the run ID.
- `TaskRun` stores the Trigger.dev run ID (primary key), project ID, owner Clerk user ID, and creation time. Runs cascade-delete with their project, and `(userId, projectId)` is indexed for ownership lookups.
- `POST /api/ai/design/token` accepts a run ID, resolves it only for the owning user, and mints a Trigger.dev public token scoped to that single run.
- The design task is implemented in `src/trigger/design-agent.ts`; it needs `OPENCODE_API_KEY` and `LIVEBLOCKS_SECRET_KEY` in the Trigger.dev environment.

### Spec Generation

- Input: the client sends `{ roomId, chatHistory, nodes, edges }` to `POST /api/ai/spec`; project access is resolved from `roomId`, and a client-supplied project ID is never trusted.
- Execution: the route verifies membership, triggers the durable `generate-spec` task, records a `TaskRun`, and returns the run ID. `POST /api/ai/spec/token` mints a one-hour public token scoped to that run for its owner.
- Task: `src/trigger/generate-spec.ts` validates its Zod payload, calls OpenCode Go through `@ai-sdk/openai-compatible`, persists the document to Vercel Blob with a `ProjectSpec` metadata row, updates run metadata (`generating` / `complete` / `error`, plus `specId`), and returns the generated Markdown as the run output.
- Output target: the Markdown technical spec is stored at `specs/{projectId}/{specId}.md`, linked to the project through `ProjectSpec.filePath`, and can be downloaded through the authenticated project-scoped download route. The task fails the run if persistence fails.
- UI: the Specs tab reads the shared canvas through a non-suspending `useLiveblocksFlow` (the sidebar shares the workspace `RoomProvider`) plus up to 50 `ai-chat` messages, starts the run through `POST /api/ai/spec`, mints the run token, and tracks it with `useRealtimeRun`. Success reloads the spec list; the Markdown is previewed from the list, not taken from run output.

## Invariants

1. Request handlers do not run long-lived AI work — that belongs in background tasks.
2. Metadata and large generated artifacts are stored in separate layers.
3. Auth and ownership are enforced at every mutation boundary.
4. Client components are used only where browser interactivity or real-time state requires them.
5. The canvas schema must remain consistent between user-created content and imported templates.
