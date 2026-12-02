// Opens the SQLite database (server/data.db) and creates the tables if they are missing.
const path = require('path');
const crypto = require('crypto');
const Database = require('better-sqlite3');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data.db');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function createSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      body TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_notes_user ON notes(user_id);

    -- Undirected link: note_a_id < note_b_id so each pair is stored once.
    CREATE TABLE IF NOT EXISTS links (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      note_a_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
      note_b_id TEXT NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL,
      UNIQUE (note_a_id, note_b_id),
      CHECK (note_a_id < note_b_id)
    );
    CREATE INDEX IF NOT EXISTS idx_links_user ON links(user_id);
  `);
}

// ISO 8601 UTC without milliseconds, e.g. "2026-11-30T16:42:00Z".
function now(date = new Date()) {
  return date.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

function newId() {
  return crypto.randomUUID();
}

module.exports = { db, createSchema, now, newId };
