# User stories

_Level: MVP. Expanded from `docs/prd.md`._

Screens and labels used throughout, so engineers and QA share one vocabulary:

- `/login` — "Email" and "Password" fields, a "Log in" button, and a "Sign up" link.
- `/signup` — "Email" and "Password" fields, a "Sign up" button, and a "Log in" link.
- `/notes` — the notes screen: a sidebar list of note titles, a "New note" button, a "Graph" link, and a "Log out" button in the header. With no note open, the main area shows "Select a note or create a new one".
- `/notes/:id` — the same screen with one note open: a "Title" field, a "Body" text box, "Save" and "Delete" buttons, a "Linked notes" list with an "Unlink" button per item, and a "Link to…" picker.
- `/graph` — the graph screen with the same header.

## Must-have

### Story 1 — Sign up

**Story:** As a new user, I want to sign up with email and password so that I can access the product.

**Acceptance criteria:**

- Given I am on `/signup`, when I enter a new email and a password of at least 8 characters and click "Sign up", then I land on `/notes`, the sidebar shows no notes, and the "Log out" button is visible.
- Given I am on `/signup`, when I submit an email that is already registered, then I stay on `/signup` and see "Email already registered".
- Given I am on `/signup`, when I submit a password shorter than 8 characters, then I stay on `/signup` and see "Password must be at least 8 characters".

**Priority:** Must-have
**Effort:** Small

### Story 2 — Log in

**Story:** As a returning user, I want to log in so that I can see my own data.

**Acceptance criteria:**

- Given I have an account, when I enter my email and password on `/login` and click "Log in", then I land on `/notes` and the sidebar lists only my notes.
- Given I enter a wrong password, when I click "Log in", then I stay on `/login` and see "Invalid email or password".
- Given I am on `/`, when I am not signed in, then I am redirected to `/login`.

**Priority:** Must-have
**Effort:** Small

### Story 3 — Session persists across reload

**Story:** As a signed-in user, I want my session to persist across reloads so that I don't have to log in every time.

**Acceptance criteria:**

- Given I am signed in on `/notes`, when I reload the page, then I am still on `/notes` and my notes are listed.
- Given I am not signed in, when I open `/notes`, `/notes/1`, or `/graph` directly, then I am redirected to `/login`.
- Given a request to the notes API without a valid session, then the API responds with 401.

**Priority:** Must-have
**Effort:** Small

### Story 4 — Log out

**Story:** As a signed-in user, I want to log out so that my session ends.

**Acceptance criteria:**

- Given I am signed in, when I click "Log out", then I land on `/login`.
- Given I have just logged out, when I open `/notes` directly, then I am redirected to `/login`.

**Priority:** Must-have
**Effort:** Small

### Story 5 — Create a note

**Story:** As a signed-in user, I want to create a note with a title and body so that I can capture an idea.

**Acceptance criteria:**

- Given I am on `/notes`, when I click "New note", then a new note named "Untitled" is created, the URL changes to `/notes/:id`, and "Untitled" appears in the sidebar.
- Given the new note is open, when I type "Tree canopy cover" in "Title", text in "Body", and click "Save", then the sidebar shows "Tree canopy cover" and I see "Saved".
- Given I saved a note, when I log out and log back in, then the note is still listed with the same title and body.

**Priority:** Must-have
**Effort:** Small

### Story 6 — Notes list

**Story:** As a signed-in user, I want to see a list of my notes so that I can open any of them.

**Acceptance criteria:**

- Given I have notes, when I open `/notes`, then the sidebar lists every note title, most recently updated first.
- Given I click a title in the sidebar, then the URL changes to `/notes/:id` and that note's title and body are shown.
- Given another user has notes, when I am signed in, then none of their titles appear in my sidebar, and opening their note's URL shows "Note not found".

**Priority:** Must-have
**Effort:** Small

### Story 7 — Edit a note

**Story:** As a signed-in user, I want to edit a note's title and body and save it so that my notes stay current.

**Acceptance criteria:**

- Given a note is open, when I change "Title" and "Body" and click "Save", then I see "Saved", the sidebar shows the new title, and after a reload the new title and body are shown.
- Given I clear the title and click "Save", then the note is saved as "Untitled".

**Priority:** Must-have
**Effort:** Small

### Story 8 — Delete a note

**Story:** As a signed-in user, I want to delete a note so that I can remove what I no longer need.

**Acceptance criteria:**

- Given a note is open, when I click "Delete" and accept the confirm dialog, then I land on `/notes` and the title is gone from the sidebar.
- Given the deleted note was linked to other notes, then it no longer appears in their "Linked notes" lists or on `/graph`.
- Given I click "Delete" and cancel the confirm dialog, then nothing changes.

**Priority:** Must-have
**Effort:** Small

### Story 9 — Link notes

**Story:** As a signed-in user, I want to link the open note to another of my notes so that I can connect related ideas.

**Acceptance criteria:**

- Given note A is open and I have note B, when I choose B in the "Link to…" picker, then B appears in A's "Linked notes" list without a page reload.
- Given A is linked to B, when I open B, then A appears in B's "Linked notes" list.
- Given A is linked to B, then the "Link to…" picker on A does not offer B or A itself.
- Given A is linked to B, when I reload, then the link is still there.

**Priority:** Must-have
**Effort:** Medium

### Story 10 — View and remove links

**Story:** As a signed-in user, I want to see and remove the links on a note so that I can correct connections.

**Acceptance criteria:**

- Given a note is open, then the "Linked notes" list shows the title of every note connected to it; clicking a title opens that note.
- Given a note has no links, then the list shows "No linked notes yet".
- Given A is linked to B, when I click "Unlink" next to B on A, then B disappears from A's list, A disappears from B's list, and the line is gone from `/graph`.

**Priority:** Must-have
**Effort:** Small

### Story 11 — Graph view

**Story:** As a signed-in user, I want a graph view showing all my notes as nodes and links as lines so that I can see how my ideas connect.

**Acceptance criteria:**

- Given I am signed in, when I click "Graph" in the header, then the URL is `/graph` and I see one labelled circle per note and one line per link.
- Given I have notes with no links, then they appear as unconnected circles.
- Given I have no notes, then `/graph` shows "No notes yet. Create one to see your graph."
- Given another user has notes, then none of them appear on my graph.

**Priority:** Must-have
**Effort:** Medium

## Should-have

### Story 12 — Open a note from the graph

**Story:** As a signed-in user, I want to click a node in the graph to open that note so that I can move from the overview to the detail.

**Acceptance criteria:**

- Given I am on `/graph`, when I click a note's circle, then the URL changes to `/notes/:id` and that note is open.

**Priority:** Should-have
**Effort:** Small

### Story 13 — Bigger nodes for more-linked notes

**Story:** As a signed-in user, I want notes with more links to appear larger in the graph so that I can spot my central ideas.

**Acceptance criteria:**

- Given note A has 4 links and note B has 1, when I open `/graph`, then A's circle is drawn larger than B's.

**Priority:** Should-have
**Effort:** Small

### Story 14 — Demo account with realistic notes

**Story:** As a first-time visitor, I want a demo account with realistic linked notes so that I can see the graph working right away.

**Acceptance criteria:**

- Given the seed has been run, when I log in with the demo credentials, then I see around 15 realistic notes and the graph shows them connected by around 20 links.

**Priority:** Should-have
**Effort:** Small

## Nice-to-have

- As a writer, I want to type `[[Note name]]` to create a link (not built).
- As a researcher, I want a backlinks panel (not built).
- As a user with many notes, I want a local graph for the open note (not built).

## Edge cases to discuss

- Two browser tabs edit the same note: last save wins. Acceptable at MVP.
- Navigating away with unsaved edits loses them. Acceptable at MVP; Save is explicit.
- A note with a very long title should be truncated in the sidebar and graph label, not break layout.
- An expired session token: the app should send the user to `/login` on the next 401.

## Questions for the team

1. Should "New note" create the note immediately (as specified) or only on first Save? Specified as immediate so that it can be linked right away.
2. Should the seeded demo password be shown on the login screen for demos? Not blocking.
