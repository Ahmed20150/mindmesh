# Sprint Zero — Scope

## Reference

- **Company URL:** https://obsidian.md
- **Repo URL:** not provided

## Build configuration

- **Project type:** web-app
- **Stack profile:** node-react
- **Data layer:** local

A React+Vite UI talking to an Express API, with notes, links, and accounts stored locally in SQLite (no external account needed).

## Build level

**MVP**

Real auth and real persisted data, with the one core loop working end-to-end for a logged-in user.

## Core loop

A logged-in user creates a note, edits it, links it to other notes, and sees those connections in a graph view; everything is saved to their account and is still there after logging out and back in.

## In scope (the complete feature list)

- Create, edit, and delete notes
- Link notes together
- A graph view showing notes and their connections
- Notes saved to the user's account
- Basic auth: log in and log out

## Excludes

Everything not listed under "In scope" is excluded. The user was explicit: "anything ELSE is OFF the table." Examples of reference features this rules out:

- Folders, tags, search, backlinks panel, and any other navigation beyond the note list and graph
- Plugins, themes, and settings screens
- Sync, publish, sharing, or collaboration
- Canvas, daily notes, templates, attachments, and file import/export
- Mobile or desktop apps
- Password reset, email verification, OAuth, or profile management

## Assumptions made during scoping

- [ASSUMED] Account creation is a minimal signup form (email + password) on the login screen. "Notes saved to my account" needs a way to create an account, and the MVP auth check (signup, session, logout, login, protected route, 401) needs it too. Nothing beyond that.
- [ASSUMED] A seeded demo user with realistic notes and links exists so the graph has something to show on first login.
- [ASSUMED] Note content is plain text; the editor is a simple textarea, not a rich-text or live-preview Markdown editor.
- [ASSUMED] Linking is done explicitly in the UI (pick another note to link to). Parsing `[[wikilinks]]` from note text is not required.
- [ASSUMED] Links are undirected for the graph view, and deleting a note removes its links.
