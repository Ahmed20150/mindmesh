// Holds the signed-in user and their access token.
// The token lives in localStorage so the session survives reloads.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/client.js';

const TOKEN_KEY = 'mindmesh_token';
const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const navigate = useNavigate();
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setAccessToken(null);
    setUser(null);
  }, []);

  // Called by the API client on any 401: drop the token and go to /login.
  const handleUnauthorized = useCallback(() => {
    clearSession();
    navigate('/login', { replace: true });
  }, [clearSession, navigate]);

  // On first load, confirm a saved token is still valid.
  useEffect(() => {
    const saved = localStorage.getItem(TOKEN_KEY);
    if (!saved) {
      setLoading(false);
      return;
    }
    authApi
      .me(saved)
      .then((data) => setUser(data.user))
      .catch(() => clearSession())
      .finally(() => setLoading(false));
  }, [clearSession]);

  function startSession({ access_token, user }) {
    localStorage.setItem(TOKEN_KEY, access_token);
    setAccessToken(access_token);
    setUser(user);
  }

  async function signIn(email, password) {
    startSession(await authApi.login(email, password));
  }

  async function signUp(email, password) {
    startSession(await authApi.signup(email, password));
  }

  // Log out is client-side only (there is no logout endpoint).
  function signOut() {
    clearSession();
  }

  const session = accessToken && user ? { accessToken, user } : null;
  const value = { session, user, accessToken, loading, signIn, signUp, signOut, handleUnauthorized };

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  return useContext(SessionContext);
}
