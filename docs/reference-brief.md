# Reference brief — Obsidian

**Company URL:** https://obsidian.md
**Repo URL:** not provided
**Language(s):** n/a

---

## What it does

Obsidian is a personal note-taking and knowledge-management app built around linked notes. Users write notes in Markdown, connect them to each other with internal links, and browse those connections in a visual graph. It is aimed at students, researchers, writers, and knowledge workers who want a "second brain": a growing network of ideas rather than a flat list of documents. Notes are stored as plain files in a local folder (a "vault"), and paid add-ons provide syncing across devices and publishing to the web.

## Core user flow

1. The user opens a vault and creates a new note with a title and some text.
2. They edit the note over time; changes are saved automatically.
3. While writing, they link the note to another note (in Obsidian, by typing `[[Other note]]`). Linking to a note that does not exist yet creates it.
4. They open the graph view, which draws every note as a circle and every link as a line. Notes with more connections appear larger.
5. They click a node in the graph to jump to that note, and keep writing and linking from there.
6. They delete notes they no longer need; the note and its connections disappear from the graph.

## How it works (high level)

- Local-first: each note is a Markdown file in a folder on the user's disk. There is no Obsidian account needed for the core app.
- Links are parsed from note text (wikilink syntax) and kept in an index, which powers backlinks, the graph, and link updates on rename.
- The graph view is a force-directed layout of that link index, with a global view (every note) and a local view (notes connected to the current one).
- Most features are "core plugins" maintained by Obsidian, with a large ecosystem of community plugins on top.

## Feature inventory

| Feature | What it does |
|---------|--------------|
| Create notes | New Markdown note with a title and body |
| Edit notes | Markdown editor with source mode and live preview, autosave |
| Delete notes | Remove a note (moves to trash) |
| Internal links | `[[Note name]]` links between notes, plus display text, heading, and block links |
| Graph view (global) | Visual map of every note and link; node size grows with inbound links; click to open |
| Graph view (local) | Graph of only the notes connected to the active note |
| Graph filters and groups | Hide orphans, filter by search, colour groups of nodes |
| Backlinks panel | Lists notes linking to the current note, including unlinked mentions |
| Outgoing links panel | Lists notes the current note links to |
| Auto-update links on rename | Renaming a note rewrites links to it across the vault |
| Folders and file explorer | Organise notes in nested folders |
| Tags | `#tag` labels and a tag pane |
| Search | Full-text search across the vault |
| Quick switcher | Keyboard jump to any note by name |
| Canvas | Infinite whiteboard for arranging notes, cards, and media |
| Daily notes and templates | Auto-created dated notes and reusable note templates |
| Attachments and embeds | Images, PDFs, and embedding one note inside another |
| Hover previews | Preview a linked note by hovering over the link |
| Themes and appearance | Light/dark themes, community themes, CSS snippets |
| Core and community plugins | Toggleable built-in plugins and thousands of third-party ones |
| Obsidian Sync (paid) | End-to-end encrypted sync across devices, version history |
| Obsidian Publish (paid) | Publish a vault, or part of one, as a website |
| Desktop and mobile apps | Windows, macOS, Linux, iOS, Android |
| Commercial license | Optional paid license for business use |
| Accounts | Only needed for paid add-ons (Sync, Publish, licenses) |

## Data model (if repo provided)

Not applicable — no repo was provided and Obsidian is closed source. Conceptually: a vault contains notes (files), and links are references from one note to another, derived from note text.

## Key files and folders (if repo provided)

Not applicable — no repo provided.

## Who it's for

The person setting it up is an individual who wants a private, long-term place for their notes and ideas. The end user is that same person, writing, linking, and revisiting their notes daily.

## Things worth flagging

- Obsidian has no login for its core app; notes live on disk. Our build swaps that for user accounts with server-side storage, which is a real change in model and worth stating in the PRD.
- In Obsidian, links are created by typing `[[wikilinks]]` into the text. Scope assumes explicit linking via the UI instead, which is simpler and more reliable for an MVP.
- The graph view is the signature feature. A clean, readable force-directed graph is what will make the demo feel like Obsidian; it likely needs a small graph-drawing library.
- The reference is extremely feature-rich (plugins, canvas, sync, publish). The user's scope keeps only create, edit, delete, link, graph, and login/logout, so most of the inventory above is a deliberate cut.
- No AI or LLM integration is part of the core product.
