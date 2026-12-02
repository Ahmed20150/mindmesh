// The open note: title, body, Save/Delete, and its linked notes.
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApi } from '../api/client.js';
import LinkedNotes from './LinkedNotes.jsx';

export default function NoteEditor({ noteId, allNotes, onNotesChanged }) {
  const api = useApi();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [status, setStatus] = useState(''); // '', 'saving', 'saved'
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getNote(noteId)
      .then(({ note }) => {
        setTitle(note.title);
        setBody(note.body);
        setLinks(note.links);
      })
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, [api, noteId]);

  // Re-fetch just the links, so unsaved title/body edits are kept.
  async function refreshLinks() {
    const { note } = await api.getNote(noteId);
    setLinks(note.links);
  }

  async function handleSave(e) {
    e.preventDefault();
    setStatus('saving');
    setError('');
    try {
      const { note } = await api.updateNote(noteId, { title, body });
      setTitle(note.title);
      setBody(note.body);
      setLinks(note.links);
      setStatus('saved');
      onNotesChanged();
    } catch (err) {
      setStatus('');
      setError(err.message);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this note? Its links will be removed too.')) return;
    setError('');
    try {
      await api.deleteNote(noteId);
      await onNotesChanged();
      navigate('/notes');
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p className="loading">Loading…</p>;
  if (loadError) {
    return (
      <div className="empty-state">
        <p className="error" role="alert">{loadError}</p>
        <Link to="/notes">Back to notes</Link>
      </div>
    );
  }

  return (
    <div className="editor">
      <form onSubmit={handleSave} className="note-form">
        <label>
          Title
          <input
            name="title"
            data-testid="note-title-input"
            value={title}
            onChange={(e) => { setTitle(e.target.value); setStatus(''); }}
          />
        </label>
        <label>
          Body
          <textarea
            name="body"
            data-testid="note-body-input"
            rows={14}
            value={body}
            onChange={(e) => { setBody(e.target.value); setStatus(''); }}
          />
        </label>
        <div className="editor-actions">
          <button type="submit" className="primary" data-testid="save-note" disabled={status === 'saving'}>
            Save
          </button>
          <button type="button" className="danger" data-testid="delete-note" onClick={handleDelete}>
            Delete
          </button>
          {status === 'saved' && <span className="saved" data-testid="saved-indicator">Saved</span>}
          {error && <span className="error" role="alert">{error}</span>}
        </div>
      </form>

      <LinkedNotes
        noteId={noteId}
        links={links}
        allNotes={allNotes}
        onLinksChanged={refreshLinks}
      />
    </div>
  );
}
