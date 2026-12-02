// "Linked notes" list with Unlink buttons, plus the "Link to…" picker.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../api/client.js';

export default function LinkedNotes({ noteId, links, allNotes, onLinksChanged }) {
  const api = useApi();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // The picker offers every other note that is not already linked.
  const linkedIds = new Set(links.map((link) => link.note.id));
  const options = allNotes.filter((n) => n.id !== noteId && !linkedIds.has(n.id));

  async function run(action) {
    setBusy(true);
    setError('');
    try {
      await action();
      await onLinksChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function handlePick(e) {
    const targetId = e.target.value;
    if (targetId) run(() => api.createLink(noteId, targetId));
  }

  return (
    <section className="linked-notes" data-testid="linked-notes">
      <h3>Linked notes</h3>
      {links.length === 0 ? (
        <p className="muted">No linked notes yet</p>
      ) : (
        <ul>
          {links.map((link) => (
            <li key={link.id} data-testid="linked-note-item">
              <Link to={`/notes/${link.note.id}`} title={link.note.title}>{link.note.title}</Link>
              <button
                type="button"
                data-testid="unlink-button"
                onClick={() => run(() => api.deleteLink(link.id))}
                disabled={busy}
              >
                Unlink
              </button>
            </li>
          ))}
        </ul>
      )}

      <select
        aria-label="Link to…"
        data-testid="link-picker"
        value=""
        onChange={handlePick}
        disabled={busy || options.length === 0}
      >
        <option value="">Link to…</option>
        {options.map((n) => (
          <option key={n.id} value={n.id}>{n.title}</option>
        ))}
      </select>
      {error && <p className="error" role="alert">{error}</p>}
    </section>
  );
}
