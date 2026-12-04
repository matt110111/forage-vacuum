<script>
  // Library — what's downloaded + Library index counts.
  import { onMount, onDestroy } from 'svelte';
  import { api } from '$lib/api.js';

  let stats = null;
  let queue = 0;
  let active = null;
  let error = null;
  let interval = null;

  async function refresh() {
    try {
      [stats, { queue: q, active: a }] = await Promise.all([api.library(), api.status()]);
      queue = q;
      active = a;
      error = null;
    } catch (e) {
      error = String(e?.message || e);
    }
  }

  onMount(() => {
    refresh();
    // Stream active-job progress while a download runs.
    interval = setInterval(refresh, 3000);
  });
  onDestroy(() => clearInterval(interval));
</script>

<div class="panel">
  <div class="row" style="justify-content:space-between">
    <h2>Library</h2>
    <button class="secondary" on:click={refresh}>Refresh</button>
  </div>
  {#if error}
    <p class="error">Couldn't reach the forager — {error}</p>
  {:else if stats}
    <div class="row">
      <span class="badge">scenes {stats.data?.findScenes?.count ?? 0}</span>
      <span class="badge">images {stats.data?.findImages?.count ?? 0}</span>
      <span class="badge">entries {stats.data?.findEntries?.count ?? 0}</span>
      <span class="badge">queued {queue}</span>
    </div>
  {:else}
    <p class="muted">Loading…</p>
  {/if}
  {#if active}
    <div class="panel" style="margin-top:1rem;background:var(--panel-2)">
      <div class="mono">{active.title}</div>
      <div class="status {active.status}">{active.status}</div>
      {#if active.results}
        <ul class="mono">
          {#each active.results as r}<li>{r.host}: {r.status}</li>{/each}
        </ul>
      {/if}
      {#if active.error}<p class="error">{active.error}</p>{/if}
    </div>
  {/if}
</div>
