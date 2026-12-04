# Forage

Self-hosted download forager — queue content from a source (an official API, your
own storage, or a direct link you have rights to), download it into a media
library, and browse everything from a modular web frontend. Designed to run on a
NAS as Docker Compose.

## Services (`docker-compose.yml`)

| Service    | Port | Role                                                        |
|------------|------|-------------------------------------------------------------|
| `library`  | 9999 | media library (GraphQL) — indexes the shared dataset        |
| `forager`  | 8787 | source URL → mirrors → download into the dataset            |
| `forage-ui`| 5173 | modular SvelteKit frontend + API                            |

All three share one media dataset (set `MEDIA_HOST_PATH` in the `.env`). The
library scans it; the forager writes into it; the UI shows the result.

## Quick start (local)

```bash
cp packages/forager/config.example.json packages/forager/config.json
MEDIA_HOST_PATH=/mnt/Media docker compose up --build
# open https://host.example/x
```

## Layout

```
packages/
  forager/     Node download service (modular host adapters, persistent queue)
  forage-ui/   SvelteKit frontend (Catalog / Downloader / Library / Settings)
```

### Forager modules
- `src/hosts.js` — one adapter per host/provider (add a host = add a module)
- `src/resolver.js` — turns a job's source URL into the mirror URLs to download
- `src/download.js` — mirrors → files, laid out `name.date.title`
- `src/library.js` — triggers a library scan after download
- `src/state.js` — persists the queue to disk so it survives restarts

### Frontend modules (`src/lib/components`)
- `Catalog.svelte` — browse packs
- `Downloader.svelte` — paste a URL / pick a pack, queue it
- `Library.svelte` — download queue + library index counts
- `Settings.svelte` — endpoints + layout

## The "vacuum" (for a bigger model to improve the code)

The frontend keeps pack metadata abstract (`src/lib/catalog.js`) and never
touches real media. To hand the codebase to a reviewing model without exposing
sensitive content, generate a sanitized snapshot:

```bash
scripts/vacuum.mjs /path/to/repo /tmp/forage-vacuum
```

This rewrites brand names, pack titles and mirror URLs into neutral tokens so the
model improves *plumbing* in a clean environment. See `scripts/vacuum.mjs`.
