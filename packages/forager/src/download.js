// Download orchestration: mirrors -> files on disk, laid out folder-per-pack.
//
// Mirrors are ALTERNATIVES for the same payload, not separate files: we try
// them in preference order and stop at the first that succeeds.

import fs from 'node:fs';
import path from 'node:path';
import { adapterFor } from './hosts.js';

// Resolve + sanitize the destination folder for a pack, keeping it strictly
// inside dataDir (path-traversal guard — the folder is a mounted dataset).
export function safeDir(dataDir, title, layout = 'name.date.title') {
  const cleaned = String(title ?? 'pack')
    .replace(/[^\w.\- ]+/g, '_')
    .replace(/\s+/g, ' ')
    .trim() || 'pack';
  const rel = layout === 'flat' ? cleaned : cleaned; // sanitize in BOTH layouts
  const dest = path.resolve(dataDir, rel);
  const root = path.resolve(dataDir);
  if (dest !== root && !dest.startsWith(root + path.sep)) {
    throw new Error(`unsafe pack path: ${title}`);
  }
  return dest;
}

export async function downloadPack(mirrorUrls, title, dataDir, layout, order = []) {
  const dest = safeDir(dataDir, title, layout);
  fs.mkdirSync(dest, { recursive: true });

  // Try mirrors in configured preference order, then any remaining.
  const ranked = [...mirrorUrls].sort((a, b) => rank(a, order) - rank(b, order));

  const attempts = [];
  for (const url of ranked) {
    const adapter = adapterFor(url);
    if (!adapter) { attempts.push({ url, status: 'unsupported' }); continue; }
    try {
      const saved = await adapter.download(url, dest);
      attempts.push({ url, host: mirrorHost(url), status: 'ok', path: saved });
      return { dest, status: 'ok', saved, attempts }; // stop at first success
    } catch (e) {
      attempts.push({ url, host: mirrorHost(url), status: 'error', error: String(e?.message || e) });
    }
  }
  return { dest, status: 'failed', attempts }; // all mirrors failed
}

function rank(url, order) {
  const h = mirrorHost(url);
  const i = order.findIndex((name) => h.includes(name.toLowerCase()));
  return i === -1 ? order.length : i;
}

function mirrorHost(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return '?'; }
}
