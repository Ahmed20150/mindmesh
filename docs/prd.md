# Mindmesh — PRD

_Built with Sprint Zero. Reference: Obsidian. Level: MVP._

## 1. Problem statement

People who think in connected ideas, such as students, researchers, and writers, end up with notes scattered across documents that never refer to each other. Obsidian solves this with linked notes and a graph, but it is a large, file-based desktop app with a learning curve. Mindmesh is a small web app that keeps only the essentials: write notes, link them, and see the connections as a graph, all saved to your own account.

## 2. Goals

- Enable a new user to sign up and create their first note in under 1 minute.
- Enable a signed-in user to link two notes in under 3 clicks.
- Enable a signed-in user to see every note and link in a graph view in one click from anywhere in the app.
- Ensure 100% of notes and links created in a session are still there after logging out and back in.

## 3. Non-goals

The user was explicit that anything beyond the core features is off the table. This build will not include:

- Folders, tags, search, backlinks panel, quick switcher, or hover previews
- Typing `[[wikilinks]]` inside note text to create links (links are made with a button instead)
- Rich text, Markdown preview, attachments, images, or embeds
- Canvas, daily notes, or templates
- Plugins, themes, or a settings screen
- Sync across devices, publishing, sharing, or collaboration
- Mobile or desktop apps
- Password reset, email verification, social login, or profile management
- Local graph view, graph filters, or graph colour groups

## 4. Users & use cases

Maya is a PhD student reading papers on urban heat islands. She creates a note for each paper and a note for each concept, then links each paper to the concepts it covers. When she opens the graph, she sees that "Tree canopy cover" connects to five papers and decides that is her literature review's anchor section.

Daniel is a product manager collecting customer interview notes. After each call he writes a note and links it to the problem themes it touches. A week later he logs back in on a different browser, finds all his notes and links intact, deletes a duplicate theme, and the graph updates immediately.

## 5. User stories

### Must-have

1. As a new user, I want to sign up with email and password so that I can access the product.
2. As a returning user, I want to log in so that I can see my own data.
3. As a signed-in user, I want my session to persist across reloads so that I don't have to log in every time.
4. As a signed-in user, I want to log out so that my session ends.
5. As a signed-in user, I want to create a note with a title and body so that I can capture an idea.
6. As a signed-in user, I want to see a list of my notes so that I can open any of them.
7. As a signed-in user, I want to edit a note's title and body and save it so that my notes stay current.
8. As a signed-in user, I want to delete a note so that I can remove what I no longer need.
9. As a signed-in user, I want to link the open note to another of my notes so that I can connect related ideas.
10. As a signed-in user, I want to see and remove the links on a note so that I can correct connections.
11. As a signed-in user, I want a graph view showing all my notes as nodes and links as lines so that I can see how my ideas connect.

### Should-have

12. As a signed-in user, I want to click a node in the graph to open that note so that I can move from the overview to the detail.
13. As a signed-in user, I want notes with more links to appear larger in the graph so that I can spot my central ideas.
14. As a first-time visitor, I want a demo account with realistic linked notes so that I can see the graph working right away.

### Nice-to-have

Out of scope for this build and listed only for the record: typing `[[wikilinks]]` to create links, a backlinks panel, and a local graph for the current note.

## 6. Acceptance criteria

**1. Sign up**
- Given I am on the login screen, when I switch to sign up and submit a new email and a password of at least 8 characters, then my account is created, I am signed in, and I land on my (empty) notes list.
- Given an email that already has an account, when I sign up with it, then I see a message that the email is already registered and no account is created.

**2. Log in**
- Given I have an account, when I enter the correct email and password, then I land on my notes list and see only my own notes.
- Given a wrong password, when I submit, then I see "Invalid email or password" and stay on the login screen.

**3. Session persistence**
- Given I am signed in, when I reload the page, then I am still signed in and see the same screen's data.
- Given I am not signed in, when I visit any notes or graph page directly, then I am sent to the login screen.

**4. Log out**
- Given I am signed in, when I click "Log out", then I am returned to the login screen, and going back to a notes page sends me to login again.

**5. Create a note**
- Given I am signed in, when I click "New note", enter a title and body, and save, then the note appears in my notes list and is still there after logging out and back in.
- Given I leave the title empty, when I save, then the note is saved as "Untitled".

**6. Notes list**
- Given I have notes, when I open the app, then I see all my notes listed by title, most recently updated first, and no other user's notes.

**7. Edit a note**
- Given a note is open, when I change its title or body and click "Save", then the change is stored and shows in the list and in the graph label after a reload.

**8. Delete a note**
- Given a note is open, when I click "Delete" and confirm, then the note disappears from the list and the graph, and any links to or from it are removed.

**9. Link notes**
- Given a note is open and I have at least one other note, when I choose another note from the "Link to…" picker, then the link appears in the note's linked-notes list and as a line in the graph, and it persists after reload.
- Given two notes are already linked, when I try to link them again, then no duplicate link is created. A note cannot link to itself.

**10. View and remove links**
- Given a note is open, when I look at its linked-notes list, then I see every note it is connected to, in either direction.
- Given a linked note, when I click "Unlink", then the link is removed from the note and from the graph.

**11. Graph view**
- Given I have notes and links, when I open "Graph", then each of my notes appears as a labelled circle and each link as a line between the two circles, and only my own notes appear.
- Given I have notes with no links, then they still appear as unconnected circles.

## 7. Risks & assumptions

- **Risks**
  - Graph layout can look cluttered or jittery with many notes; we rely on a small force-directed graph library and keep demo data to around 15 notes.
  - Data is stored in a local SQLite file, so it lives only on the machine running the server. That is fine for a demo but not for real multi-device use.
  - Auth is handled by our own backend with a self-issued token; it is demo-grade, not hardened.
- **Assumptions**
  - [ASSUMPTION] Notes are plain text edited in a simple text box.
  - [ASSUMPTION] Links are undirected: linking A to B is the same as linking B to A.
  - [ASSUMPTION] Saving is explicit (a "Save" button), not autosave.
  - [ASSUMPTION] Signup is limited to email and password, because accounts need to exist for notes to be saved to them.

## 8. Open questions

- Should links later be created by typing `[[Note name]]` in the text, as in Obsidian? Not needed for this build.

## 9. Success metrics

- **Leading:** a demo viewer can sign up, create two notes, link them, and see the line in the graph in under 2 minutes without help.
- **Lagging:** in a repeat session, users find 100% of their notes and links intact and return to the graph view at least once per session.
