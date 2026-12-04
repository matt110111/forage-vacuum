// JobStore — persists the queue to disk so it survives restarts/redeploys.
//
// The queue was previously in-memory only: an in-flight download silently
// vanished on a NAS reboot. Now every change is written to a JSON file under
// the data dir, and non-terminal jobs are re-queued on startup.

import fs from 'node:fs';
import path from 'node:path';

const TERMINAL = new Set(['done', 'error']);
const HISTORY_CAP = 100; // keep recent finished jobs for the UI, prune the rest

export class JobStore {
  constructor(file) {
    this.file = file;
    this.jobs = new Map(); // id -> job (queue holds references to the same objects)
    this.queue = []; // array of job objects awaiting processing
    this.load();
  }

  load() {
    try {
      const raw = JSON.parse(fs.readFileSync(this.file, 'utf8'));
      for (const job of raw.jobs || []) {
        this.jobs.set(job.id, job);
        // Re-queue anything still in flight; keep finished jobs as recent history.
        if (!TERMINAL.has(job.status)) this.queue.push(job);
      }
    } catch {
      /* fresh start — no state file yet */
    }
  }

  save() {
    try {
      fs.mkdirSync(path.dirname(this.file), { recursive: true });
      let jobs = [...this.jobs.values()];
      // Prune old terminal jobs so the file doesn't grow without bound.
      const terminal = jobs.filter((j) => TERMINAL.has(j.status));
      if (terminal.length > HISTORY_CAP) {
        const drop = new Set(terminal.slice(0, terminal.length - HISTORY_CAP).map((j) => j.id));
        jobs = jobs.filter((j) => !drop.has(j.id));
        for (const id of drop) this.jobs.delete(id);
      }
      fs.writeFileSync(this.file, JSON.stringify({ jobs }));
    } catch (e) {
      console.error('jobstore: save failed —', e.message);
    }
  }

  add(job) {
    this.jobs.set(job.id, job);
    this.queue.push(job);
    this.save();
    return job;
  }

  shift() {
    const job = this.queue.shift();
    this.save();
    return job;
  }

  get(id) {
    return this.jobs.get(id);
  }
}
