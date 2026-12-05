// Small localStorage helpers for frontend-only features (favourites, notifications, settings, recent searches).
export function read(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return v ?? fallback;
  } catch {
    return fallback;
  }
}
export function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or blocked */ }
}

const RECENT = "parkly_recent_searches";
export const recentSearches = () => read(RECENT, []);
export function addRecentSearch(q) {
  const t = (q || "").trim();
  if (!t) return;
  write(RECENT, [t, ...recentSearches().filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 6));
}
export const clearRecentSearches = () => write(RECENT, []);
