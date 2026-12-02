# Mindmesh API (server)

Express API for Mindmesh: notes, undirected links between notes, and a graph view. Data lives in a local SQLite file (`server/data.db`). **No account, no keys, and no `.env` are needed.**

## Run it

```bash
cd server
npm install
npm run seed     # creates the schema and the demo account (safe to re-run)
node index.js    # http://localhost:3001
```

The seed prints the demo login:

- email: `maya.okafor@northbridge.edu`
- password: `canopy-2026`

That account has 15 notes on urban climate research joined by 20 links. Re-running the seed resets the demo account to that state and leaves other accounts alone.

## How it fits together

- `index.js` starts Express on port 3001, allows CORS from `http://localhost:5173`, and creates the tables if they are missing.
- `db.js` opens `data.db` and holds the schema (`users`, `notes`, `links`).
- `auth.js` signs and checks login tokens (JWT, 7 days). The secret comes from `JWT_SECRET` and defaults to `sprint-zero-dev-secret`.
- `routes/` has one file per resource: `auth`, `notes`, `links`, `graph`. Every route except signup and login requires `Authorization: Bearer <token>`.
- `seed.js` creates the demo account.

All endpoints follow `docs/api-contract.md`.

## Optional settings

You don't have to set any of these: `PORT` (default 3001), `CLIENT_ORIGIN` (default `http://localhost:5173`), `JWT_SECRET`, `DB_PATH` (default `server/data.db`).
