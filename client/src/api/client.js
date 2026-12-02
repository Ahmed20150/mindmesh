// Every call to the backend goes through this file.
// Endpoints match docs/api-contract.md exactly.
import { useMemo } from 'react';
import { useSession } from '../auth/SessionProvider.jsx';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Error thrown for any non-2xx response. `message` is the backend's message.
export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request(method, path, { body, token, onUnauthorized } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'network_error', 'Could not reach the server.');
  }

  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    // On a 401 from a protected call, the session is gone: clear it.
    if (res.status === 401 && token && onUnauthorized) onUnauthorized();
    throw new ApiError(res.status, data.error, data.message || 'Something went wrong.');
  }
  return data;
}

// Public auth calls (used by SessionProvider).
export const authApi = {
  signup: (email, password) => request('POST', '/auth/signup', { body: { email, password } }),
  login: (email, password) => request('POST', '/auth/login', { body: { email, password } }),
  me: (token, onUnauthorized) => request('GET', '/auth/me', { token, onUnauthorized }),
};

// Protected calls, bound to a token.
export function createApi(token, onUnauthorized) {
  const opts = (body) => ({ body, token, onUnauthorized });
  return {
    listNotes: () => request('GET', '/notes', opts()),
    getNote: (id) => request('GET', `/notes/${id}`, opts()),
    createNote: (fields = {}) => request('POST', '/notes', opts(fields)),
    updateNote: (id, fields) => request('PUT', `/notes/${id}`, opts(fields)),
    deleteNote: (id) => request('DELETE', `/notes/${id}`, opts()),
    createLink: (noteId, targetNoteId) =>
      request('POST', '/links', opts({ note_id: noteId, target_note_id: targetNoteId })),
    deleteLink: (id) => request('DELETE', `/links/${id}`, opts()),
    getGraph: () => request('GET', '/graph', opts()),
  };
}

// Hook for page components: the API bound to the current session's token.
export function useApi() {
  const { accessToken, handleUnauthorized } = useSession();
  return useMemo(
    () => createApi(accessToken, handleUnauthorized),
    [accessToken, handleUnauthorized]
  );
}
