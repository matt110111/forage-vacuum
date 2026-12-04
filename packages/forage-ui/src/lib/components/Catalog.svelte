<script>
  // Catalog — browse available packs with sample thumbnails.
  // Packs come from a curated catalog file (see $lib/catalog.js).
  // This module is UI-only: it never touches the actual media files.
  export let packs = [];
  export let onSelect;
</script>

<div class="panel">
  <h2>Catalog</h2>
  <p class="muted">Pick a pack to view samples and queue a download.</p>
  <div class="grid">
    {#each packs as pack (pack.id)}
      <div class="card">
        <div class="thumb">{pack.initials}</div>
        <div class="body">
          <div class="title">{pack.title}</div>
          <div class="muted">{pack.parts || 1} part(s)</div>
          <div class="row" style="margin-top:0.6rem">
            <button class="secondary" on:click={() => onSelect?.(pack, 'samples')}>Samples</button>
            <button on:click={() => onSelect?.(pack, 'download')} disabled={!pack.source}>Download</button>
          </div>
        </div>
      </div>
    {/each}
  </div>
</div>
