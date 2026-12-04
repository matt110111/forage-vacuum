// Host adapters — one module per mirror provider.
// Each adapter knows how to turn a mirror URL into downloadable files.
// Adding a new host = add a module here (modular by design).

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const execFileP = promisify(execFile);

export const HOSTS = {
  hostA: {
    match: (url) => /hostA\.nz\/(folder|file)\//.test(url),
    async download(url, dest) {
      // `hostAtools` is in the Debian/Alpine repos; `hostAdl` used if hostA_BIN set.
      if (process.env.hostA_BIN === 'hostAdl') {
        await execFileP('hostAdl', ['--path', dest, url], { maxBuffer: 1 << 24 });
      } else {
        await execFileP('hostAtools', ['dl', '--no-progress', '--path', dest, url], { maxBuffer: 1 << 24 });
      }
    }
  },
  'hostB': {
    match: (url) => /hostB\.com\/\?/.test(url),
    async download(url, dest) {
      // Direct HTTPS download; hostB serves the file at the ?id URL.
      const { default: dl } = await import('./fetch-dl.js');
      await dl(url, dest);
    }
  },
  hostC: {
    match: (url) => /hostC\.io\//.test(url),
    async download(url, dest) {
      const { default: dl } = await import('./fetch-dl.js');
      await dl(url, dest);
    }
  },
  hostD: {
    match: (url) => /hostD\.com\//.test(url),
    async download(url, dest) {
      const { default: dl } = await import('./fetch-dl.js');
      await dl(url, dest);
    }
  },
  hostE: {
    match: (url) => /hostE\.com\//.test(url),
    async download(url, dest) {
      const { default: dl } = await import('./fetch-dl.js');
      await dl(url, dest);
    }
  }
};

export function adapterFor(url) {
  return Object.entries(HOSTS).find(([, a]) => a.match(url))?.[1] ?? null;
}
