<script>
  import Settings from '$components/Settings.svelte';
  import { onMount } from 'svelte';

  let config = { layout: 'name.date.title', forager: '', library: '' };
  onMount(() => {
    const saved = JSON.parse(localStorage.getItem('forage-config') || '{}');
    config = { ...config, ...saved };
  });
</script>

<svelte:head><title>Settings — Forage</title></svelte:head>

<Settings bind:config={config} />
