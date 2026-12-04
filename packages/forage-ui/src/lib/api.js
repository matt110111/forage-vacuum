// Thin API client for the forager + Library services.
// All network access lives here so components stay UI-only.
//
// The browser talks only to the UI's own origin; the UI's server proxies /api/*
// to the forager and library over the internal compose network. Endpoints are
// resolved at RUNTIME: localStorage (Settings) can override the base origin,
// which is useful when browsing the UI at a custom address.

import { browser } from '$app/environment';

function saved() {
  if (!browser) return {};
  try { return JSON.parse(localStorage.getItem('forage-config') || '{}'); } catch { return {}; }
}

// Settings can override the base origin (e.g. a different UI host). Everything
// else is relative, so the proxy handles service resolution server-side.
function base() {
  const s = saved();
  return s.forager || ''; // e.g. "https://host.example/x" — empty = same origin
}

async function call(path, { method = 'GET', body } = {}) {
  const r = await fetch(`${base()}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  if (!r.ok) throw new Error(`HTTP ${r.status} from ${path}`);
  return r.json();
}

export const api = {
  download: (payload) => call('/api/download', { method: 'POST', body: payload }),
  scan: () => call('/api/scan', { method: 'POST' }),
  status: () => call('/api/status'),
  library: () => call('/api/library'),
  libraryQuery: (query) => call('/api/library-query', { method: 'POST', body: { query } })
};
