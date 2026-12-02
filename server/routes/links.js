// GET/POST /links, DELETE /links/:id — undirected links between a user's own notes.
const express = require('express');
const { db, now, newId } = require('../db');
const { requireAuth } = require('../auth');

const router = express.Router();
router.use(requireAuth);

const LINK_FIELDS = 'id, note_a_id, note_b_id, created_at';

router.get('/', (req, res) => {
  const links = db
    .prepare(`SELECT ${LINK_FIELDS} FROM links WHERE user_id = ? ORDER BY created_at ASC, rowid ASC`)
    .all(req.user.id);
  res.json({ links });
});

router.post('/', (req, res) => {
  const { note_id, target_note_id } = req.body || {};
  if (!note_id || !target_note_id || note_id === target_note_id) {
    return res.status(400).json({ error: 'invalid_input', message: 'A note cannot link to itself.' });
  }

  const owns = db.prepare('SELECT 1 FROM notes WHERE id = ? AND user_id = ?');
  if (!owns.get(String(note_id), req.user.id) || !owns.get(String(target_note_id), req.user.id)) {
    return res.status(404).json({ error: 'not_found', message: 'Note not found' });
  }

  // Store each pair once, smaller id first.
  const [a, b] = [String(note_id), String(target_note_id)].sort();
  if (db.prepare('SELECT 1 FROM links WHERE note_a_id = ? AND note_b_id = ?').get(a, b)) {
    return res.status(409).json({ error: 'link_exists', message: 'These notes are already linked.' });
  }

  const link = { id: newId(), note_a_id: a, note_b_id: b, created_at: now() };
  db.prepare('INSERT INTO links (id, user_id, note_a_id, note_b_id, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(link.id, req.user.id, a, b, link.created_at);
  res.status(201).json({ link });
});

router.delete('/:id', (req, res) => {
  const result = db.prepare('DELETE FROM links WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  if (result.changes === 0) return res.status(404).json({ error: 'not_found', message: 'Link not found' });
  res.status(204).end();
});

module.exports = router;
