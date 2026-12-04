<script>
  // Downloader — paste a source URL (a mirror/host URL, or a comma-separated
  // list) or pick a catalog pack, then queue it. Talks only to the forager API
  // (api.js); never reads media directly.
  import { api } from '$lib/api.js';

  export let pack = null;
  export let onDone;

  let url = '';
  let title = '';
  let busy = false;
  let msg = '';
  let seededFor = null; // seed the inputs once per pack selection, not on every re-render

  $: if (pack && pack.id !== seededFor) {
    seededFor = pack.id;
    url = pack.source || '';
    title = pack.title || '';
  }

  async function queue() {
    if (!url) return;
    busy = true; msg = 'Queued…';
    try {
      await api.download({ url, title });
      msg = 'Download started — check the Library tab.';
      onDone?.();
    } catch (e) {
      msg = 'Error: ' + e.message;
    } finally {
      busy = false;
    }
  }
</script>

<div class="panel">
  <h2>Downloader</h2>
  <div class="row">
    <input bind:value={url} placeholder="source URL (mirror/host, or comma-separated list)" style="flex:1;min-width:260px" />
  </div>
  <div class="row" style="margin-top:0.6rem">
    <input bind:value={title} placeholder="title (name.date.title)" style="flex:1" />
    <button on:click={queue} disabled={busy || !url}>{busy ? 'Queuing…' : 'Queue download'}</button>
  </div>
  <p class="muted" style="margin-top:0.5rem">The forager downloads straight from the source.</p>
  {#if msg}<p class="muted" style="margin-top:0.6rem">{msg}</p>{/if}
</div>
