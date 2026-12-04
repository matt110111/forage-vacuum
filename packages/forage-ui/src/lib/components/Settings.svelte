<script>
  // Settings — service endpoints + download layout.
  // Persisted to localStorage; read by the app on load.
  export let config = { layout: 'name.date.title', forager: '', library: '' };

  function commit() {
    localStorage.setItem('forage-config', JSON.stringify(config));
  }
</script>

<div class="panel">
  <h2>Settings</h2>
  <div class="row" style="flex-direction:column;align-items:stretch;gap:0.75rem">
    <label>
      <span class="muted">Download layout</span>
      <select bind:value={config.layout} on:change={commit} style="display:block;margin-top:0.3rem;width:100%">
        <option value="name.date.title">name.date.title</option>
        <option value="flat">flat</option>
      </select>
    </label>
    <label>
      <span class="muted">Forager API</span>
      <input bind:value={config.forager} on:input={commit} placeholder="https://host.example/x" style="display:block;margin-top:0.3rem;width:100%" />
    </label>
    <label>
      <span class="muted">Library GraphQL</span>
      <input bind:value={config.library} on:input={commit} placeholder="https://host.example/x" style="display:block;margin-top:0.3rem;width:100%" />
    </label>
  </div>
  <p class="muted">Values are stored locally in your browser.</p>
</div>
