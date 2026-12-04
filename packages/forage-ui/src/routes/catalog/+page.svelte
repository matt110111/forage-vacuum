<script>
  import Catalog from '$components/Catalog.svelte';
  import Downloader from '$components/Downloader.svelte';
  import { packs } from '$lib/catalog.js';

  let chosen = null;
  let mode = 'download';
  function select(pack, m) { chosen = pack; mode = m; }
</script>

<svelte:head><title>Catalog — Forage</title></svelte:head>

<Catalog {packs} onSelect={select} />
{#if chosen && mode === 'download'}
  <Downloader pack={chosen} onDone={() => (chosen = null)} />
{/if}
