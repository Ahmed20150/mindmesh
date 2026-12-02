// /notes and /notes/:id — sidebar on the left, the open note on the right.
import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useApi } from '../api/client.js';
import Header from '../components/Header.jsx';
import Sidebar from '../components/Sidebar.jsx';
import NoteEditor from '../components/NoteEditor.jsx';

export default function NotesPage() {
  const { id } = useParams();
  const api = useApi();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshNotes = useCallback(async () => {
    try {
      const data = await api.listNotes();
      setNotes(data.notes);
      setError('');
    } catch (err) {
      if (err.status !== 401) setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [api]);

  // Reload the list whenever the open note changes (e.g. after "New note").
  useEffect(() => {
    refreshNotes();
  }, [refreshNotes, id]);

  return (
    <div className="app">
      <Header />
      <div className="workspace">
        <Sidebar notes={notes} loading={loading} />
        <main className="main">
          {error && <p className="error" role="alert">{error}</p>}
          {id ? (
            <NoteEditor key={id} noteId={id} allNotes={notes} onNotesChanged={refreshNotes} />
          ) : (
            <p className="empty-state">Select a note or create a new one</p>
          )}
        </main>
      </div>
    </div>
  );
}
