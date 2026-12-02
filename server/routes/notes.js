// GET/POST /notes, GET/PUT/DELETE /notes/:id — all scoped to the logged-in user.
const express = require('express');
const { db, now, newId } = require('../db');
const { requireAuth } = require('../auth');

const router = express.Router();
router.use(requireAuth);

const notFound = { error: 'not_found', message: 'Note not found' };

function cleanTitle(title) {
  const t = typeof title === 'string' ? title.trim() : '';
  return t || 'Untitled';
}

function findNote(id, userId) {
  return db
    .prepare('SELECT id, title, body, created_at, updated_at FROM notes WHERE id = ? AND user_id = ?')
    .get(id, userId);
}

// A note plus every link involving it; links[].note is always the *other* note.
function noteWithLinks(note, userId) {
  const links = db
    .prepare(`
      SELECT l.id AS link_id, other.id AS note_id, other.title AS note_title
      FROM links l
      JOIN notes other
        ON other.id = CASE WHEN l.note_a_id = @id THEN l.note_b_id ELSE l.note_a_id END
      WHERE l.user_id = @userId AND (l.note_a_id = @id OR l.note_b_id = @id)
      ORDER BY other.title COLLATE NOCASE ASC
    `)
    .all({ id: note.id, userId })
    .map((r) => ({ id: r.link_id, note: { id: r.note_id, title: r.note_title } }));
  return { ...note, links };
}

router.get('/', (req, res) => {
  const notes = db
    .prepare(`
      SELECT id, title, created_at, updated_at FROM notes
      WHERE user_id = ?
      ORDER BY updated_at DESC, created_at DESC, rowid DESC
    `)
    .all(req.user.id);
  res.json({ notes });
});

router.get('/:id', (req, res) => {
  const note = findNote(req.params.id, req.user.id);
  if (!note) return res.status(404).json(notFound);
  res.json({ note: noteWithLinks(note, req.user.id) });
});

router.post('/', (req, res) => {
  const body = req.body || {};
  const id = newId();
  const ts = now();
  db.prepare('INSERT INTO notes (id, user_id, title, body, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(id, req.user.id, cleanTitle(body.title), typeof body.body === 'string' ? body.body : '', ts, ts);
  res.status(201).json({ note: noteWithLinks(findNote(id, req.user.id), req.user.id) });
});

router.put('/:id', (req, res) => {
  const existing = findNote(req.params.id, req.user.id);
  if (!existing) return res.status(404).json(notFound);

  const body = req.body || {};
  const title = body.title !== undefined ? cleanTitle(body.title) : existing.title;
  const text = typeof body.body === 'string' ? body.body : existing.body;
  db.prepare('UPDATE notes SET title = ?, body = ?, updated_at = ? WHERE id = ? AND user_id = ?')
    .run(title, text, now(), existing.id, req.user.id);

  res.json({ note: noteWithLinks(findNote(existing.id, req.user.id), req.user.id) });
});

router.delete('/:id', (req, res) => {
  // Links referencing the note are removed by ON DELETE CASCADE.
  const result = db.prepare('DELETE FROM notes WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  if (result.changes === 0) return res.status(404).json(notFound);
  res.status(204).end();
});

module.exports = router;
