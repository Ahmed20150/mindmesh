import { Navigate, Route, Routes } from 'react-router-dom';
import { useSession } from './auth/SessionProvider.jsx';
import ProtectedRoute from './auth/ProtectedRoute.jsx';
import LoginPage from './auth/LoginPage.jsx';
import SignupPage from './auth/SignupPage.jsx';
import NotesPage from './pages/NotesPage.jsx';
import GraphPage from './pages/GraphPage.jsx';

// "/" sends signed-in users to their notes and everyone else to /login.
function Home() {
  const { session, loading } = useSession();
  if (loading) return <p className="loading">Loading…</p>;
  return <Navigate to={session ? '/notes' : '/login'} replace />;
}

// Login and signup are skipped when already signed in.
function PublicOnly({ children }) {
  const { session, loading } = useSession();
  if (loading) return <p className="loading">Loading…</p>;
  return session ? <Navigate to="/notes" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<PublicOnly><LoginPage /></PublicOnly>} />
      <Route path="/signup" element={<PublicOnly><SignupPage /></PublicOnly>} />
      <Route path="/notes" element={<ProtectedRoute><NotesPage /></ProtectedRoute>} />
      <Route path="/notes/:id" element={<ProtectedRoute><NotesPage /></ProtectedRoute>} />
      <Route path="/graph" element={<ProtectedRoute><GraphPage /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
