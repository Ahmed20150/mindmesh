# Decisions

_Sprint Zero build compared to Obsidian. Level: MVP._

## Why this document exists

Mindmesh is a small web version of Obsidian's core idea: write notes, link them, and see the links as a graph. Obsidian is a mature desktop app with dozens of built-in features and thousands of plugins. The user asked for an MVP that keeps only creating, editing, deleting, and linking notes, a graph view, and login and logout, and said everything else is off the table. This document lists what we left out or simplified, and why, so stakeholders can see exactly where Mindmesh differs from the reference.

## Scope decisions

### Notes are saved to an account, not files on disk

- **Reference does:** stores every note as a Markdown file in a local folder, no login needed.
- **We chose to:** store notes on our server under the signed-in user's account.
- **Reason:** the scope asks for "notes being saved to my account", and an MVP needs real persisted data per user.

### Links are made with a picker, not by typing `[[wikilinks]]`

- **Reference does:** creates links when you type `[[Note name]]`, including heading and block links, and auto-creates missing notes.
- **We chose to:** add a "Link to…" picker on each note that connects it to one of your existing notes.
- **Reason:** linking is part of the core loop, and an explicit picker is the simplest reliable way to make it work end-to-end at MVP.

### Links have no direction

- **Reference does:** tracks outgoing links and backlinks separately.
- **We chose to:** treat a link as a two-way connection between two notes.
- **Reason:** the core loop is about seeing connected notes; direction adds a concept without serving it.

### Plain-text editor instead of Markdown live preview

- **Reference does:** a Markdown editor with live preview, formatting, and embeds.
- **We chose to:** a plain title field and a plain text box, with an explicit Save button.
- **Reason:** editing notes is in scope; rich formatting is not, and "anything else is off the table".

### One global graph, no local graph or filters

- **Reference does:** global and local graphs, filters, orphan toggles, and colour groups.
- **We chose to:** one graph of all your notes; bigger circles for more-linked notes; click a circle to open the note.
- **Reason:** the graph view is the core loop's payoff; filters and local views are extras the user excluded.

### No backlinks or outgoing-links panels

- **Reference does:** side panels listing linked and unlinked mentions.
- **We chose to:** show a single "Linked notes" list on each note.
- **Reason:** that list covers seeing and removing connections, which is all the core loop needs.

### Delete is permanent

- **Reference does:** moves deleted notes to a trash folder.
- **We chose to:** delete immediately after a confirm prompt, along with the note's links.
- **Reason:** trash and restore are not in the in-scope list.

### No folders, tags, search, or quick switcher

- **Reference does:** nested folders, `#tags`, full-text search, and a keyboard note switcher.
- **We chose not to** build any of these.
- **Reason:** explicitly excluded in `docs/scope.md`; the notes list and graph are the only navigation.

### No canvas, daily notes, templates, attachments, or hover previews

- **Reference does:** whiteboards, dated notes, reusable templates, images and PDFs, and link previews.
- **We chose not to** build any of these.
- **Reason:** explicitly excluded in `docs/scope.md`.

### No plugins, themes, or settings

- **Reference does:** core and community plugins, themes, and CSS snippets.
- **We chose not to** build any of these.
- **Reason:** explicitly excluded in `docs/scope.md`.

### No sync, publish, sharing, or paid licences

- **Reference does:** paid Sync across devices, paid Publish to the web, and a commercial licence.
- **We chose not to** build any of these.
- **Reason:** explicitly excluded in `docs/scope.md`; one user, one account, one machine is enough for the MVP.

### Web app only

- **Reference does:** desktop apps for Windows, macOS, and Linux, plus iOS and Android.
- **We chose to:** ship a single web app in the browser.
- **Reason:** the scope sets the project type to web-app.

### Minimal account features

- **Reference does:** (for paid add-ons) account management, licences, and billing.
- **We chose to:** offer signup, login, and logout with email and password only; no password reset or profile page.
- **Reason:** the scope limits auth to "basic auth (login and log out)"; signup is kept only so accounts can exist.

## Technical decisions

### Stack: node-react with a local data layer

- **We chose:** React (Vite) frontend, Express backend, local SQLite database, and login sessions issued by our own backend (a signed token).
- **Reason:** the local data layer means the demo runs right after cloning, with no external account or keys. Sprint Zero ships from a small catalog of profiles so the build stays predictable.

### Graph drawing: a small force-directed graph library

- **We chose:** a lightweight off-the-shelf graph component in the frontend rather than hand-drawing the layout.
- **Reason:** the graph is the signature feature; a proven library gives a readable, interactive layout for little effort.
- **In practice (revised after the first demo):** `react-force-graph-2d` (pinned to 1.29.2) draws an interactive, Obsidian-style graph on a canvas: live physics, drag nodes (they stay where dropped), scroll to zoom, drag to pan, and hovering a note highlights it and its neighbours while fading the rest. It replaced the first version, a still SVG picture, because the user wanted a graph that looks and feels like the real thing.
- **Trade-off:** a canvas has no element per node, so a visually hidden list mirrors the graph (`data-testid="graph-node"` buttons with `data-note-id` and `data-link-count`, and `data-testid="graph-link"` items). Screen readers and the QA tests use it. Tests click those buttons with `dispatchEvent('click')`, because they sit under the canvas.

### Testing: Playwright via MCP

- **We chose:** Playwright driven by the QA sub-agent through the Playwright MCP, plus API checks against the backend.
- **Reason:** browser-driven tests catch the real user journey, including signup, login, logout, and the protected pages. MCP means the agent drives the browser without us wiring a test framework by hand.

### Build level: MVP

- **We chose:** MVP.
- **Reason:** the user wants to show the idea actually works: real accounts, real saved notes and links, and the full loop from writing to seeing the graph.

## What we'd add next

1. **`[[wikilink]]` linking in the text** — the most Obsidian-like behaviour and the biggest step up in feel for writers.
2. **Search across notes** — the first thing users miss once they have more than 20 notes.
3. **Markdown preview** — headings, lists, and bold make longer notes readable.
4. **Local graph for the open note** — helps when the global graph gets crowded.
5. **Backlinks with direction** — shows which notes point at the current one.

### Demo account

- **We chose:** a seeded researcher account, `maya.okafor@northbridge.edu` / `canopy-2026` (created by `cd server && npm run seed`), with 15 urban-climate notes and 20 links.
- **Reason:** the graph needs real-looking connected notes on first login; re-running the seed resets only this account.
