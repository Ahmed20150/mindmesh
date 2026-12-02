// The list of the user's note titles, most recently updated first.
import { NavLink } from 'react-router-dom';

export default function Sidebar({ notes, loading }) {
  return (
    <aside className="sidebar" data-testid="notes-sidebar">
      {loading && notes.length === 0 && <p className="muted">Loading…</p>}
      {!loading && notes.length === 0 && <p className="muted">No notes yet</p>}
      <ul>
        {notes.map((note) => (
          <li key={note.id}>
            <NavLink
              to={`/notes/${note.id}`}
              className="sidebar-item"
              data-testid="note-list-item"
              title={note.title}
            >
              {note.title}
            </NavLink>
          </li>
        ))}
      </ul>
    </aside>
  );
}
