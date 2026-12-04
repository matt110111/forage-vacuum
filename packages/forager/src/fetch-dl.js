// Minimal streaming downloader used by the simple HTTPS hosts.
// Kept separate from the hostA adapter so each host module stays small.

import { pipeline } from 'node:stream/promises';
import fs from 'node:fs';
import path from 'node:path';

export default async function fetchDl(url, destDir) {
  const res = await fetch(url, {
    redirect: 'follow',
    headers: { 'User-Agent': 'Mozilla/5.0' },
    signal: AbortSignal.timeout(5 * 60_000)
  });
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status} for ${url}`);

  const cd = res.headers.get('content-disposition') || '';
  // Match quoted (filename="a b.txt") or bare (filename=a b.txt) values without
  // capturing a trailing quote. `filename*=` (RFC 5987) is tolerated too.
  const m = cd.match(/filename\*?=(?:"([^"]*)"|([^;]+))/i);
  const raw = m ? (m[1] ?? m[2]) : '';
  const name = raw ? sanitize(raw) : `file-${Math.random().toString(36).slice(2, 8)}`;

  const root = path.resolve(destDir);
  const out = path.resolve(destDir, name);
  // Keep the resolved filename strictly inside destDir (traversal guard).
  if (out !== root && !out.startsWith(root + path.sep)) {
    throw new Error(`unsafe filename: ${raw}`);
  }

  // Atomic write: download to a .part file, rename on success, clean up on error.
  const tmp = out + '.part';
  try {
    await pipeline(res.body, fs.createWriteStream(tmp));
    await fs.promises.rename(tmp, out);
  } catch (e) {
    await fs.promises.rm(tmp, { force: true }).catch(() => {});
    throw e;
  }
  return out;
}

function sanitize(n) {
  return n.replace(/[^\w.\- ]+/g, '_').replace(/\s+/g, ' ').trim();
}
