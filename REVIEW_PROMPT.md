# Review prompt for `forage`

Paste this to the reviewing model together with the contents of this snapshot.
The code is generic scaffolding — a modular frontend you can wire up to real
services later — so treat the descriptions below as the intended shape, not a
finished product.

---

You are reviewing **forage**, a self-hosted "media forager" that will run on a NAS
as Docker Compose. It queues content packs from a source, resolves their mirrors,
downloads the files into a media library, and exposes a modular web UI. The code is
intentionally generic scaffolding — the concrete services and content are abstract,
and are meant to be wired up later.

## Architecture
- `packages/forager` — Node service. `src/hosts.js` has one adapter per mirror
  provider (pluggable); `src/resolver.js` turns a job's source URL into the mirror
  URLs to download; `src/download.js` lays downloaded files out in a folder-per-pack
  structure; `src/library.js` triggers a re-scan on an external media-library
  service (GraphQL); `src/state.js` persists the queue so it survives restarts;
  `src/index.js` is the Express API.
- `packages/forage-ui` — SvelteKit frontend. Modular, independent components in
  `src/lib/components/` (`Catalog`, `Downloader`, `Library`, `Settings`), a thin API
  client in `src/lib/api.js`, and curated placeholder metadata in
  `src/lib/catalog.js` so the UI has something to render before real data is wired up.
- `docker-compose.yml` — three services (a media library, the forager, the UI)
  sharing one host dataset.
- The snapshot is sanitized (neutral brand/host tokens, placeholder pack names) so
  you can review the plumbing without any real-world specifics.

## Design goals (optimize for these)
1. **Modularity** — each mirror host and each UI feature is an independent module.
   Adding a host or a UI feature should be a self-contained change.
2. **Wire-up-later** — the UI renders from placeholder/catalog data today; swapping in
   real data should be a config change, not a rewrite. Keep UI and data decoupled.
3. **Robustness** — the resolve + download flow must survive flaky hosts, partial
   downloads, and queue errors without wedging.
4. **Deployability** — clean NAS/Docker Compose operation.

## What I want from you
Give concrete, actionable feedback, ordered by impact. For each item: the problem,
why it matters, and the fix. Prefer small, reviewable changes. Specifically cover:
- **Bugs / edge cases** in the resolve, download, and queue logic (error handling,
  retries, partial failures, concurrency).
- **Modularity** — where module boundaries leak or could be cleaner; any module that
  should be split, merged, or abstracted.
- **Frontend** — component design and state management; whether the modules are truly
  independent and whether UI is cleanly decoupled from data.
- **Security** — secrets handling, SSR/localhost assumptions, container escape,
  file-path safety when writing into the shared dataset.
- **Docker/NAS** — volume mounts, restart policies, networking, anything that would
  break in production.
- **Any improvement** that makes the code easier for another model to review and
  improve later.

Where helpful, provide the change as a **unified diff** or a **new module file**.
Treat the placeholder names, hosts and URLs as opaque scaffolding — assume your
proposals must stay within the existing module structure.
