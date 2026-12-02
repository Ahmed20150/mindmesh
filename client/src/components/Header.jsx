// Top bar shared by the notes and graph screens.
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSession } from '../auth/SessionProvider.jsx';
import { useApi } from '../api/client.js';
import ThemeToggle from './ThemeToggle.jsx';

export default function Header() {
  const { signOut, user } = useSession();
  const api = useApi();
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  // "New note" creates an "Untitled" note right away, then opens it.
  async function handleNewNote() {
    setCreating(true);
    setError('');
    try {
      const { note } = await api.createNote({});
      navigate(`/notes/${note.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  }

  function handleLogout() {
    signOut();
    navigate('/login');
  }

  return (
    <header className="header">
      <Link to="/notes" className="wordmark">Mindmesh</Link>
      <nav className="header-actions">
        <button
          type="button"
          className="primary"
          data-testid="new-note-button"
          onClick={handleNewNote}
          disabled={creating}
        >
          New note
        </button>
        <NavLink to="/graph" className="nav-link" data-testid="nav-graph">Graph</NavLink>
        {error && <span className="error">{error}</span>}
      </nav>
      <div className="header-user">
        <span className="muted">{user?.email}</span>
        <ThemeToggle />
        <button type="button" data-testid="logout-button" onClick={handleLogout}>
          Log out
        </button>
      </div>
    </header>
  );
}
