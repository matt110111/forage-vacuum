<script>
  import Catalog from '$components/Catalog.svelte';
  import Downloader from '$components/Downloader.svelte';

  // Curated catalog — the only place pack metadata lives in the UI.
  // Kept tiny and abstract so a reviewing model never sees real files.
  import { packs } from '$lib/catalog.js';

  let chosen = null;
  let mode = 'download';

  function select(pack, m) {
    chosen = pack;
    mode = m;
  }
</script>

<svelte:head><title>Forage</title></svelte:head>

<h1>Forage</h1>
<p class="muted">Queue packs from the catalog, download them to Library, and browse the indexed library.</p>

{#if chosen && mode === 'samples'}
  <div class="panel">
    <h2>{chosen.title}</h2>
    <p class="muted">Samples are shown to you only — the indexing model never receives them.</p>
    <button class="secondary" on:click={() => (chosen = null)}>Back</button>
  </div>
{:else if chosen && mode === 'download'}
  <Downloader pack={chosen} onDone={() => (chosen = null)} />
{:else}
  <Catalog {packs} onSelect={select} />
{/if}
