// GET /graph — every note as a node (with its link count) and every link as an edge.
const express = require('express');
const { db } = require('../db');
const { requireAuth } = require('../auth');

const router = express.Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const userId = req.user.id;
  const nodes = db
    .prepare(`
      SELECT n.id, n.title,
        (SELECT COUNT(*) FROM links l WHERE l.note_a_id = n.id OR l.note_b_id = n.id) AS link_count
      FROM notes n
      WHERE n.user_id = ?
      ORDER BY n.title COLLATE NOCASE ASC
    `)
    .all(userId);

  const links = db
    .prepare('SELECT id, note_a_id AS source, note_b_id AS target FROM links WHERE user_id = ? ORDER BY created_at ASC, rowid ASC')
    .all(userId);

  res.json({ nodes, links });
});

module.exports = router;
