# UI Context

## Theme

Dark only. No light mode. The visual language is a dark technical workspace — near-black backgrounds, layered surfaces, and vivid accent colors for interactive elements.

All colors are defined as CSS custom properties in `globals.css` and mapped to Tailwind tokens via `@theme inline`. Components must use these tokens — no hardcoded hex values or raw Tailwind color classes like `zinc-*`.

| Role             | CSS Variable           | Hex / Value               |
| ---------------- | ---------------------- | ------------------------- |
| Page background  | `--bg-base`            | `#080809`                 |
| Surface          | `--bg-surface`         | `#111114`                 |
| Elevated surface | `--bg-elevated`        | `#18181c`                 |
| Subtle surface   | `--bg-subtle`          | `#1e1e23`                 |
| Default border   | `--border-default`     | `#2a2a30`                 |
| Subtle border    | `--border-subtle`      | `#3a3a42`                 |
| Primary text     | `--text-primary`       | `#f0f0f4`                 |
| Secondary text   | `--text-secondary`     | `#c0c0cc`                 |
| Muted text       | `--text-muted`         | `#808090`                 |
| Faint text       | `--text-faint`         | `#505060`                 |
| Brand accent     | `--accent-primary`     | `#00c8d4` (cyan)          |
| Brand dim        | `--accent-primary-dim` | `rgba(0, 200, 212, 0.12)` |
| AI accent        | `--accent-ai`          | `#6457f9` (indigo-purple) |
| AI text          | `--accent-ai-text`     | `#8b82ff`                 |
| Error            | `--state-error`        | `#ff4d4f`                 |
| Success          | `--state-success`      | `#34d399`                 |
| Warning          | `--state-warning`      | `#fbbf24`                 |

Tailwind utility names map to these variables. Use `bg-base`, `bg-surface`, `text-copy-primary`, `text-copy-muted`, `border-surface-border`, `text-brand`, `bg-accent-dim`, etc.

## Typography

| Role      | Font       | CSS Variable        |
| --------- | ---------- | ------------------- |
| UI text   | Geist Sans | `--font-geist-sans` |
| Code/mono | Geist Mono | `--font-geist-mono` |

Both fonts are loaded via `next/font/google` and applied as CSS variables on the `<html>` element. The base `body` uses Geist Sans with `antialiased`.

## Border Radius

Radius increases with surface depth — smaller for inner elements, larger for outer containers.

| Context           | Class         |
| ----------------- | ------------- |
| Inline / small UI | `rounded-xl`  |
| Cards / panels    | `rounded-2xl` |
| Modal / overlay   | `rounded-3xl` |

## Canvas

### Node Color Palette

8 defined color pairs. Each pair specifies a dark node fill and a vivid contrasting text color tuned for readability on the dark canvas. Defined in `types/canvas.ts` as `NODE_COLORS`.

| Node fill | Text color | Character              |
| --------- | ---------- | ---------------------- |
| `#1F1F1F` | `#EDEDED`  | Neutral dark (default) |
| `#10233D` | `#52A8FF`  | Blue                   |
| `#2E1938` | `#BF7AF0`  | Purple                 |
| `#331B00` | `#FF990A`  | Orange                 |
| `#3C1618` | `#FF6166`  | Red                    |
| `#3A1726` | `#F75F8F`  | Pink                   |
| `#0F2E18` | `#62C073`  | Green                  |
| `#062822` | `#0AC7B4`  | Teal                   |

Default node color: `#1F1F1F` with `#EDEDED` text. These pairs also power the node color toolbar (see Node Editing).

### Edge Style

Smooth-step path with an arrow marker. Default edge color: `#f8fafc`. Stroke width is thin — edges are visually secondary to nodes. Edges sit at reduced opacity at rest and brighten when hovered or selected; the hit area is wider than the visible line so edges stay easy to click.

### Edge Labels

- Double-clicking an edge (or its label) opens an inline label input at the path midpoint. The input grows with the text and saves on blur, Enter, or Escape.
- Saved labels render as small pill badges. A hovered or selected edge with no label shows a faint dashed `Add label` hint.
- Label interactions never drag or pan the canvas.

### Node Shapes

6 supported shapes, defined in `types/canvas.ts` as `NODE_SHAPES`. Complex shapes (diamond, hexagon, cylinder) are rendered as inline SVGs rather than CSS borders.

- `rectangle` — default general-purpose node
- `diamond` — decision / gateway
- `circle` — event / endpoint
- `pill` — service / process
- `cylinder` — database / storage
- `hexagon` — external system / boundary

### Connection Handles

Small white circular handles, hidden by default, revealed on node hover. Appear at all four sides of a node.

### Node Editing

- Selected nodes show subtle resize controls: 1px lines in `--border-subtle` and small `--bg-surface` handles bordered with `--text-muted`. Nodes cannot be resized below 80×48 flow units.
- Double-clicking a node's center/label area opens a transparent, centered textarea over the label. Typing updates the shared label live; blur or `Escape` closes the editor. Text interactions never drag the node or pan the canvas.
- Empty labels show an `Add label` placeholder in the same centered position, tinted from the node's palette text color via `color-mix` (no extra palette entries).
- Selected nodes show a floating color toolbar just above the node (screen-space, 12px gap): one swatch per palette pair, painted with its fill and an inactive text-colored dot. The active pair is ringed in its text color with a check; hovering a swatch adds a tight 5px glow in its text color. Choosing a swatch updates the node fill and paired text color through the shared canvas state. Toolbar interactions never drag nodes or pan the canvas.

### Canvas Background

React Flow `<Background>` component. Canvas sits on the base background color.

### Canvas Controls

A pill-shaped control bar floats at the bottom-left of the canvas, 24px from the edges, stacked above the shape panel. It groups animated zoom out / fit view / zoom in controls and Liveblocks undo / redo behind a thin vertical divider. Buttons reuse the shape panel's surface, border, blur, and shadow chrome, carry both `title` and `aria-label` text, and history actions dim to 50% opacity when there is nothing to undo or redo.

Keyboard shortcuts mirror the bar: `+` / `=` zoom in, `-` zoom out, `Cmd/Ctrl + Z` undo, and `Cmd/Ctrl + Shift + Z` or `Cmd/Ctrl + Y` redo. Shortcuts are ignored while a text field has focus.

### Presence

- The canvas room view floats a participant group in its top-right corner (`top-4 right-4`, above the canvas and below the sidebars). It is visually separate from the navbar actions and never appears on the editor home.
- The group shows up to five overlapping 28px collaborator avatars, each with a `--bg-surface` ring and a subtle border so it stays readable on the dark canvas. Profile photos come from Liveblocks user info; missing photos fall back to initials. Extra collaborators collapse into a `+N` chip.
- Collaborator avatars are display-only and exclude the current Clerk user. The current user is rendered separately with Clerk's `UserButton` at the same 28px size. A vertical divider separates the two only when at least one collaborator is present; with no collaborators the group is just the `UserButton`.
- In a canvas room the navbar hides its own `UserButton` so the current user is shown exactly once. The editor home navbar keeps the `UserButton` and gains no presence UI.
- Remote cursors render as a small pointer with a name badge attached, both filled with the participant's presence cursor color. The local cursor is never drawn. Cursor positions are stored in canvas coordinates, so panning and zooming move them with the canvas.
- When a participant has `thinking: true` in presence, a small spinner appears inside their cursor name badge; the spinner is hidden when the flag is false or missing.

## AI Sidebar

- The right-hand AI workspace is a floating slide-over (`w-80`, capped at `calc(100% - 3rem)`) that reuses the projects sidebar chrome: `bg-surface/95`, `border-surface-border`, backdrop blur, a large soft shadow, and a 300ms slide from off-screen right. It is controlled by the workspace and only mounted for an active project.
- Header: a bot-icon tile, `AI Workspace` title in `text-copy-primary`, `Collaborate with Ghost AI` subtitle in `text-copy-muted`, and a close button.
- A compact run-status strip sits directly above the AI Architect composer, inside the composer's top border, only while a generation is active. It shows the newest `ai-status-feed` message (falling back to `Ghost AI is working…`) beside a pulsing green dot on a `bg-subtle/40` base. It is `aria-live="polite"` and renders nothing when no run is active.
- Two shadcn `Tabs`: `AI Architect` and `Specs`. The active trigger uses `bg-accent-dim` and `text-brand`; inactive triggers use `text-copy-muted`.
- AI Architect: a scrollable room chat thread backed by the `ai-chat` feed. Each message shows the sender's display name and a short local time above a left-aligned bubble: `user` messages use the green chat pair (`bg-chat-user`, `text-chat-user-foreground`), while the `assistant` role uses `bg-elevated`, `border-surface-border`, and `text-ai-text`. Its empty state shows a bot icon, a one-line description, and three starter prompt pills (`bg-subtle`, `text-ai-text`). The composer uses an auto-resizing textarea (72px–160px) and a green send button (`bg-chat-user`, `text-chat-user-foreground`, dimmed when disabled); Enter sends, Shift+Enter inserts a newline, and submitted prompts start a design run. The draft clears only after the message reaches the feed, and a failed send shows a small `text-state-error` line under the composer.
- While a design run is active (locally, or via `thinking` presence from any participant), the textarea and starter chips are disabled and the send button shows a spinner in place of its send icon until the run's final result message is recorded. The chat thread, tabs, and Specs panel remain usable; the whole sidebar is never dimmed or blocked.
- Specs: a full-width brand `Generate Spec` button above a compact, scrollable list of the project's generated specs. The button sends the current canvas and `ai-chat` history to `POST /api/ai/spec`, swaps to a spinner with `Generating spec…` while the run is active, and is disabled until Storage and the chat feed are ready. Start/run failures appear in a small `text-state-error` line, success shows a faint status line, and the list reloads when the run completes. Each `bg-elevated` row shows a file-icon tile, the spec filename (`spec-{id}.md`), the localized `createdAt` timestamp, and an icon-only download action. Rows open a `DialogPattern` preview (`sm:max-w-2xl`) titled with the filename: the body renders the fetched Markdown through `ScrollArea` with scoped typography (headings, lists, code, tables), and the footer pairs a Close action with a labeled Download action. Loading, error (with retry), and empty ("No specs yet") states fill the list area. Radix provides Escape-to-close and focus management, and content is held only while the dialog is mounted.

## Component Library

shadcn/ui on top of Tailwind. No custom design system. Components live in `components/ui/`. Use the `shadcn` CLI to add new components rather than writing them from scratch.

Clerk components are themed through Clerk's `dark` base theme plus appearance variables in `lib/clerk-appearance.ts`. Every Clerk color, font, and radius value maps to an existing CSS variable — no hardcoded colors and no overrides of Clerk internals.

## Layout Patterns

- Editor workspace: full-viewport layout — floating sidebar overlay on the left, center canvas, slide-over AI sidebar on the right. The `/editor` route uses this shell, with the projects sidebar open by default.
- Editor chrome: `EditorNavbar`, `ProjectSidebar`, and `AiSidebar` are controlled presentational components; the workspace owns the open state for both sidebars.
- Auth pages: two-panel layout. Left panel holds a compact logo, tagline, and a short text-only feature list; it is hidden below the `lg` breakpoint. Right panel centers the Clerk form. No gradients, oversized heroes, feature cards, or scroll-heavy layouts.
- Navbar right section hosts Clerk's default `UserButton` for profile settings and sign-out on the editor home; in a canvas room the same button renders in the top-right presence group instead, so there is only one current-user avatar.
- Sidebars: floating overlay with dark semi-transparent background and subtle border. The projects sidebar is absolutely positioned inside a `relative` workspace container so it overlays the canvas without shifting content.
- Modals and dialogs: centered overlay, `rounded-3xl`, dark background with backdrop blur.
- Starter templates: the navbar `Templates` action opens a dialog with a scrollable two-column card grid; each card shows a fixed-height SVG diagram preview, the template name and description, and a primary Import action.
- Dialog pattern: all feature dialogs compose the shared `DialogPattern` shell (`components/dialog-pattern.tsx`) instead of styling shadcn `Dialog` primitives directly. The shell supports a title, optional description, optional body content, and footer actions, and styles itself with the global color tokens.
- Navbar: top bar with dark background and bottom border.

## Icons

Lucide React. Stroke-based icons only — no filled variants. Icon sizes: `h-4 w-4` for inline, `h-5 w-5` for buttons, `h-8 w-8` for feature icons in empty states.
