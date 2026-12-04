// Forager API server — a general downloader.
//
// POST /api/download  { url, title? }  -> resolve mirrors + download
//   `url` is the source: a single mirror/host URL, or a comma-separated list.
// GET  /api/status                     -> service + queue status
// GET  /api/job/:id                    -> a single job by stable id
// GET  /api/library                    -> Library counts
// POST /api/scan                       -> trigger Library scan

import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { resolveMirrors } from './resolver.js';
import { downloadPack } from './download.js';
import { scanLibrary, libraryStats } from './library.js';
import { JobStore } from './state.js';

const CONFIG = JSON.parse(fs.readFileSync(process.env.FORAGER_CONFIG || './config.json', 'utf8'));
const app = express();
app.use(express.json());

// Persist the queue under the data dir so jobs survive restarts/redeploys.
const STATE_FILE = CONFIG.stateFile || path.join(CONFIG.dataDir, 'forage-jobs.json');
const store = new JobStore(STATE_FILE);
let active = null; // the in-flight job (shifted out of the queue, kept in the store)

// Express 4 does not catch async throws; wrap handlers so a rejection becomes a
// typed error response instead of an unhandled rejection that hangs the client.
const h = (fn) => (req, res) => fn(req, res).catch((e) =>
  res.status(502).json({ error: String(e?.message || e) }));

app.post('/api/download', (req, res) => {
  const { url, postId, title } = req.body;
  if (!url) return res.status(400).json({ error: 'url required' });
  const job = store.add({
    id: randomUUID(),
    url,
    postId,
    title: title || deriveTitle(url),
    status: 'queued',
    createdAt: Date.now()
  });
  res.json({ queued: true, id: job.id });
  processQueue();
});

app.get('/api/job/:id', (req, res) => {
  const job = store.get(req.params.id);
  if (!job) return res.status(404).json({ error: 'not found' });
  res.json(job);
});

async function processQueue() {
  if (active || store.queue.length === 0) return;
  active = store.shift();
  try {
    active.status = 'resolving';
    const { hosts } = await resolveMirrors(active, CONFIG);
    active.mirrors = hosts;
    active.status = 'downloading';
    const dl = await downloadPack(
      hosts.map((h) => h.url), active.title, CONFIG.dataDir, CONFIG.layout,
      CONFIG.hosts?.preferredOrder ?? []);
    active.dest = dl.dest;
    active.results = dl.attempts;
    if (dl.status !== 'ok') throw new Error('all mirrors failed');
    active.status = 'scanning';
    if (CONFIG.library?.scanAfterDownload && LIBRARY_URL) {
      await scanLibrary(LIBRARY_URL);
      active.stats = await libraryStats(LIBRARY_URL);
    }
    active.status = 'done';
  } catch (e) {
    active.status = 'error';
    active.error = String(e.message || e);
  } finally {
    active = null;
    store.save();
    processQueue();
  }
}

const LIBRARY_URL = CONFIG.library?.graphqlUrl;

app.get('/api/status', (req, res) => res.json({
  queue: store.queue.length, active, config: { layout: CONFIG.layout }
}));
app.get('/api/library', h(async (req, res) =>
  res.json(LIBRARY_URL ? await libraryStats(LIBRARY_URL) : { data: {} })));
app.post('/api/scan', h(async (req, res) =>
  res.json(LIBRARY_URL ? await scanLibrary(LIBRARY_URL) : {})));

function deriveTitle(url) { try { return new URL(url).pathname.slice(1).replace(/\/$/, ''); } catch { return 'pack'; } }

const port = process.env.PORT || 8787;
app.listen(port, () => console.log(`forager listening on :${port}`));
