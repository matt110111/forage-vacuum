// Resolver — turns a queued job into the set of mirror URLs to download.
//
// This is a general downloader: a job's `url` is treated as the source of the
// files — a single mirror/host URL, or a comma-separated list. There is no gate
// and no browser; the forager downloads straight from the source. Adding a new
// source type later is a self-contained change here.

export async function resolveMirrors(job, config) {
  const urls = String(job.url || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (urls.length === 0) throw new Error('no url provided');
  return { hosts: urls.map((url) => ({ url })), selected: urls[0] };
}
