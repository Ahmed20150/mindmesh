# API contract

_Sprint Zero build. Stack: node-react. Data layer: local. Level: MVP._

## Auth

The backend exposes `POST /auth/signup`, `POST /auth/login`, and `GET /auth/me`. Signup and login return `{ access_token, user }`. The access token is a JWT the backend signs itself (secret from `JWT_SECRET`, defaulting to `"sprint-zero-dev-secret"`), valid for 7 days. The client stores the token in `localStorage` and sends it as `Authorization: Bearer <token>` on every protected call; the backend verifies it with the same secret.

Log out is client-side only: the client deletes the stored token and returns to `/login`. There is no logout endpoint.

Missing, invalid, or expired tokens return `401` with `{ "error": "unauthorized", "message": "Please log in." }`. On any 401 the client clears the token and redirects to `/login`.

Every note and link is scoped to the authenticated user by `user_id`. List endpoints return only the current user's records. Ownership is checked on every read and write; another user's record returns `404 not_found` (never 403, so record existence is not revealed).

## Base URL

`http://localhost:3001` (node-react backend). The frontend runs on `http://localhost:5173`; the backend enables CORS for that origin. The frontend reads the base URL from `VITE_API_URL`, defaulting to `http://localhost:3001`.

## Entities

- `User` — an account: email and hashed password. Only `id` and `email` are ever returned.
- `Note` — a user's note: a title and a plain-text body.
- `Link` — an undirected connection between two of the same user's notes. Stored with `note_a_id` < `note_b_id` (string comparison) so each pair exists once.

## Endpoints

### POST /auth/signup

**Purpose:** create an account and sign in.
**Auth:** public
**Request body:**
```json
{ "email": "maya.okafor@northbridge.edu", "password": "canopy-2026" }
```
**Response:** `201 Created`
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "id": "6f1c2a9e-3b7d-4c55-9a1e-0d2f8b7c4e10", "email": "maya.okafor@northbridge.edu" }
}
```
**Error responses:**
- `400` `{ "error": "invalid_input", "message": "Email and password are required." }`
- `400` `{ "error": "weak_password", "message": "Password must be at least 8 characters" }`
- `409` `{ "error": "email_taken", "message": "Email already registered" }`
**Notes:** email is trimmed and lowercased before storing and comparing. Password hashed with `bcryptjs`.

### POST /auth/login

**Purpose:** sign in with email and password.
**Auth:** public
**Request body:**
```json
{ "email": "maya.okafor@northbridge.edu", "password": "canopy-2026" }
```
**Response:** `200 OK` — same shape as signup.
**Error responses:**
- `400` `{ "error": "invalid_input", "message": "Email and password are required." }`
- `401` `{ "error": "invalid_credentials", "message": "Invalid email or password" }`
**Notes:** the same 401 is returned for unknown email and wrong password.

### GET /auth/me

**Purpose:** return the signed-in user; used on app load to confirm the stored token is still valid.
**Auth:** required
**Request body:** none
**Response:** `200 OK`
```json
{ "user": { "id": "6f1c2a9e-3b7d-4c55-9a1e-0d2f8b7c4e10", "email": "maya.okafor@northbridge.edu" } }
```
**Error responses:** `401 unauthorized`

### GET /notes

**Purpose:** list the current user's notes for the sidebar.
**Auth:** required
**Request body:** none
**Response:** `200 OK` — ordered by `updated_at` descending. Body is omitted to keep the list light.
```json
{
  "notes": [
    {
      "id": "b3e1f0a2-5c4d-4e8f-9a2b-7c6d5e4f3a21",
      "title": "Tree canopy cover",
      "created_at": "2026-11-28T09:14:00Z",
      "updated_at": "2026-11-30T16:42:00Z"
    },
    {
      "id": "c9a8b7d6-1e2f-4a3b-8c4d-5e6f7a8b9c0d",
      "title": "Urban heat islands",
      "created_at": "2026-11-27T11:02:00Z",
      "updated_at": "2026-11-29T08:30:00Z"
    }
  ]
}
```

### GET /notes/:id

**Purpose:** fetch one note with its linked notes.
**Auth:** required
**Request body:** none
**Response:** `200 OK`
```json
{
  "note": {
    "id": "b3e1f0a2-5c4d-4e8f-9a2b-7c6d5e4f3a21",
    "title": "Tree canopy cover",
    "body": "Canopy cover above 40% lowers street-level temperatures by 2-4 C in mid-latitude cities.",
    "created_at": "2026-11-28T09:14:00Z",
    "updated_at": "2026-11-30T16:42:00Z",
    "links": [
      {
        "id": "e1d2c3b4-a5f6-4789-8abc-def012345678",
        "note": { "id": "c9a8b7d6-1e2f-4a3b-8c4d-5e6f7a8b9c0d", "title": "Urban heat islands" }
      }
    ]
  }
}
```
**Error responses:** `401 unauthorized`; `404` `{ "error": "not_found", "message": "Note not found" }`
**Notes:** `links` lists every link involving this note, in either direction. `links[].note` is always the *other* note. Ordered by the other note's title ascending.

### POST /notes

**Purpose:** create a note.
**Auth:** required
**Request body:** both fields optional.
```json
{ "title": "Tree canopy cover", "body": "" }
```
**Response:** `201 Created` — same shape as `GET /notes/:id` (with `"links": []`).
**Error responses:** `401 unauthorized`
**Notes:** a missing or blank (after trimming) title is stored as `"Untitled"`. A missing body is stored as `""`. The "New note" button calls this with `{}`.

### PUT /notes/:id

**Purpose:** update a note's title and/or body.
**Auth:** required
**Request body:** either field may be omitted; omitted fields are unchanged.
```json
{ "title": "Tree canopy cover", "body": "Canopy cover above 40% lowers street-level temperatures by 2-4 C." }
```
**Response:** `200 OK` — same shape as `GET /notes/:id`.
**Error responses:** `401 unauthorized`; `404 not_found`
**Notes:** a blank title is stored as `"Untitled"`. `updated_at` is set to now.

### DELETE /notes/:id

**Purpose:** delete a note and all links involving it.
**Auth:** required
**Request body:** none
**Response:** `204 No Content`
**Error responses:** `401 unauthorized`; `404 not_found`

### GET /links

**Purpose:** list all of the current user's links.
**Auth:** required
**Request body:** none
**Response:** `200 OK`
```json
{
  "links": [
    {
      "id": "e1d2c3b4-a5f6-4789-8abc-def012345678",
      "note_a_id": "b3e1f0a2-5c4d-4e8f-9a2b-7c6d5e4f3a21",
      "note_b_id": "c9a8b7d6-1e2f-4a3b-8c4d-5e6f7a8b9c0d",
      "created_at": "2026-11-30T16:45:00Z"
    }
  ]
}
```

### POST /links

**Purpose:** link two of the current user's notes.
**Auth:** required
**Request body:**
```json
{ "note_id": "b3e1f0a2-5c4d-4e8f-9a2b-7c6d5e4f3a21", "target_note_id": "c9a8b7d6-1e2f-4a3b-8c4d-5e6f7a8b9c0d" }
```
**Response:** `201 Created`
```json
{
  "link": {
    "id": "e1d2c3b4-a5f6-4789-8abc-def012345678",
    "note_a_id": "b3e1f0a2-5c4d-4e8f-9a2b-7c6d5e4f3a21",
    "note_b_id": "c9a8b7d6-1e2f-4a3b-8c4d-5e6f7a8b9c0d",
    "created_at": "2026-11-30T16:45:00Z"
  }
}
```
**Error responses:**
- `400` `{ "error": "invalid_input", "message": "A note cannot link to itself." }` (also when either id is missing)
- `401 unauthorized`
- `404` `{ "error": "not_found", "message": "Note not found" }` (either note missing or not the user's)
- `409` `{ "error": "link_exists", "message": "These notes are already linked." }`
**Notes:** the backend sorts the two ids so that `note_a_id` < `note_b_id` before storing; the response reflects the stored order. After success the frontend re-fetches `GET /notes/:id`.

### DELETE /links/:id

**Purpose:** remove a link (the "Unlink" button).
**Auth:** required
**Request body:** none
**Response:** `204 No Content`
**Error responses:** `401 unauthorized`; `404` `{ "error": "not_found", "message": "Link not found" }`
**Notes:** links have no `GET /links/:id` or `PUT`: a link has no editable fields, and no story needs to fetch one on its own.

### GET /graph

**Purpose:** everything the graph view needs in one call.
**Auth:** required
**Request body:** none
**Response:** `200 OK`
```json
{
  "nodes": [
    { "id": "b3e1f0a2-5c4d-4e8f-9a2b-7c6d5e4f3a21", "title": "Tree canopy cover", "link_count": 4 },
    { "id": "c9a8b7d6-1e2f-4a3b-8c4d-5e6f7a8b9c0d", "title": "Urban heat islands", "link_count": 1 }
  ],
  "links": [
    {
      "id": "e1d2c3b4-a5f6-4789-8abc-def012345678",
      "source": "b3e1f0a2-5c4d-4e8f-9a2b-7c6d5e4f3a21",
      "target": "c9a8b7d6-1e2f-4a3b-8c4d-5e6f7a8b9c0d"
    }
  ]
}
```
**Error responses:** `401 unauthorized`
**Notes:** every note appears in `nodes`, including notes with no links (`link_count: 0`). `source`/`target` are `note_a_id`/`note_b_id`. The frontend sizes each circle by `link_count`.

## Conventions

- All request and response bodies are JSON (`Content-Type: application/json`).
- Successful single resources are wrapped in a named key (`{ "note": ... }`, `{ "link": ... }`, `{ "user": ... }`); lists in a plural key (`{ "notes": [...] }`).
- Timestamps are ISO 8601 UTC strings (e.g. `"2026-11-30T16:42:00Z"`).
- IDs are UUID v4 strings, generated by the backend.
- The backend never returns `user_id` or `password_hash` in response bodies.
- `POST` returns `201 Created` with the created resource.
- `PUT` returns `200 OK` with the updated resource.
- `DELETE` returns `204 No Content` with an empty body.
- Error responses use the shape `{ "error": "short_code", "message": "Human readable." }`. Messages quoted in `docs/user-stories.md` ("Email already registered", "Password must be at least 8 characters", "Invalid email or password", "Note not found") are shown to the user verbatim.
- Unknown routes return `404` `{ "error": "not_found", "message": "Route not found." }`.

## What agents must NOT do

- Do not add or remove endpoints without updating this file first.
- Do not change response shapes. The frontend and backend engineers build against this document in parallel — shape drift breaks the build.
- Do not skip JWT middleware on protected routes. Only the two `/auth/signup` and `/auth/login` routes are public.
- Do not add features listed as excluded in `docs/scope.md` (search, tags, folders, wikilink parsing, and so on).
