<div align="center">

# Mindmesh

### Write notes, link them together, and see how your ideas connect.

A small web version of [Obsidian](https://obsidian.md)'s core idea: linked notes and an interactive graph, saved to your own account.

![Stack](https://img.shields.io/badge/Stack-React%20%2B%20Express%20%2B%20SQLite-6d5bd0?style=for-the-badge)
&nbsp;
![Setup](https://img.shields.io/badge/Setup-No%20keys%2C%20no%20.env-2EA043?style=for-the-badge)
&nbsp;
![QA](https://img.shields.io/badge/QA-50%2F50%20API%20%C2%B7%2035%2F35%20browser-blue?style=for-the-badge)

</div>

---

## Demo

[![Watch the Mindmesh demo](media/graph-dark.png)](https://drive.google.com/file/d/1p_Htf2hZyytHyAU_KUR_0dtEur_4KsNy/view?usp=sharing)

**[Watch the 80-second demo video on Google Drive](https://drive.google.com/file/d/1p_Htf2hZyytHyAU_KUR_0dtEur_4KsNy/view?usp=sharing)** (or [the copy in this repo](media/mindmesh-demo.mp4)): sign up, create notes, link them, see them in the graph, then log out and back in to find everything still there.

![A note with its linked notes](media/note-dark.png)

---

## What it does

Mindmesh is for people who think in connected ideas, such as students, researchers, and writers. Each note can be linked to any other note, and the graph view shows the whole network at a glance.

- **Notes.** Create, edit, and delete notes with a title and a plain-text body.
- **Links.** Connect the open note to any other note with the "Link to…" picker. Links work both ways and appear on both notes.
- **Graph view.** Every note is a node and every link is a line. Notes with more links are bigger. Drag nodes, scroll to zoom, drag to pan, hover to highlight a note and its neighbours, and click a node to open it.
- **Your account.** Sign up with email and password. Your notes are private to you and still there after you log out and back in.
- **Dark mode.** A sun/moon button in the header. It follows your system setting until you pick one.

Deliberately left out: folders, tags, search, `[[wikilinks]]`, Markdown preview, backlinks panels, canvas, plugins, themes, sync, and sharing. The full list of cuts and the reasons for each are in [docs/decisions.md](docs/decisions.md).

---

## Quick start

You need Node.js 18 or newer. Nothing else: no account, no keys, no `.env`.

```bash
# 1. Backend (http://localhost:3001)
cd server
npm install
npm run seed      # creates the database and the demo account
node index.js

# 2. Frontend (http://localhost:5173), in a second terminal
cd client
npm install
npm run dev
```

Open http://localhost:5173 and log in with the demo account, or sign up for your own:

| | |
|---|---|
| Email | `maya.okafor@northbridge.edu` |
| Password | `canopy-2026` |

The demo account has 15 notes on urban climate research, joined by 20 links. Running `npm run seed` again resets it to that state and leaves other accounts alone.

---

## How it is built

| Part | Tech | Folder |
|---|---|---|
| Frontend | React + Vite, plain JavaScript | [`client/`](client) |
| Graph | [`react-force-graph-2d`](https://github.com/vasturiano/react-force-graph) on a canvas | [`client/src/components/GraphView.jsx`](client/src/components/GraphView.jsx) |
| Backend | Express, plain JavaScript | [`server/`](server) |
| Data | SQLite (`server/data.db`) via `better-sqlite3` | [`server/db.js`](server/db.js) |
| Auth | Email + password (bcrypt), 7-day JWT issued by the backend | [`server/auth.js`](server/auth.js) |

The frontend and backend only talk through the API described in [docs/api-contract.md](docs/api-contract.md): auth, notes, links, and one `GET /graph` endpoint that returns everything the graph view needs.

---

## Tests

With both servers running:

```bash
node server/tests/integration.test.js   # 50 API checks
node server/tests/e2e.mjs               # 35 browser checks (needs Playwright; see the file header)
```

They cover signup, login, logout, protected pages, an expired token, notes, links (including duplicate and self-links), the graph, and data surviving a logout. The tests create their own throwaway accounts.

---

## Specs

The app was specified before any code was written. The six documents, in the order they were produced:

1. [Scope](docs/scope.md): build level, core loop, and what is excluded
2. [Reference brief](docs/reference-brief.md): what Obsidian does and its full feature list
3. [PRD](docs/prd.md): problem, goals, users, and acceptance criteria
4. [Decisions](docs/decisions.md): every scope cut and technical choice, with reasons
5. [User stories](docs/user-stories.md): the stories the UI and tests are built from
6. [API contract](docs/api-contract.md): the one interface the frontend and backend share

---

## Made with Sprint Zero

Mindmesh was built with **[Sprint Zero](https://github.com/yousuf-labs/sprint-zero)**, a Claude Code kit that turns a reference URL and a few scoping answers into a spec set and a working app. Pointed at obsidian.md and scoped to an MVP, its sub-agent team (a tech lead, backend and frontend engineers working in parallel, and a QA engineer testing in a real browser) wrote the specs above, built the app, and tested it.

The kit itself is still in this repo (`.claude/`, `presenter/`, `examples/`, `CLAUDE.md`). Sprint Zero is by [Yousuf Alvi](https://github.com/yousuf-alvi) and [Hamza Farooq](https://www.linkedin.com/in/hamzafarooq/), MIT licensed. See [LICENSE](LICENSE).
