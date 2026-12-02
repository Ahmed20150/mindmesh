// Light/dark theme. The choice lives on <html data-theme="..."> and in
// localStorage; index.html applies it before first paint so there is no flash.
import { useEffect, useState } from 'react';

const KEY = 'mindmesh_theme';
const EVENT = 'mindmesh-theme-change';

export function currentTheme() {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem(KEY, theme); } catch { /* storage blocked: still works for this visit */ }
  window.dispatchEvent(new Event(EVENT));
}

// Returns the active theme and a function that flips it.
export function useTheme() {
  const [theme, setTheme] = useState(currentTheme);
  useEffect(() => {
    const sync = () => setTheme(currentTheme());
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  return [theme, () => applyTheme(theme === 'dark' ? 'light' : 'dark')];
}
