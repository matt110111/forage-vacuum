// Curated catalog of available packs.
//
// NOTE: this is the ONLY pack metadata in the UI. It uses display titles and
// abstract ids — real files, names and mirror URLs are resolved by
// the forager service at download time, never stored here. This keeps the
// frontend "clean" for a reviewing model.
//
// Add entries here to expose packs in the Catalog tab.

export const packs = [
  {
    id: 'pack_002',
    title: 'pack_001',
    initials: 'P01',
    parts: 1,
    source: 'https://host.example/x',
    postId: '9898'
  },
  {
    id: 'pack_002',
    title: 'pack_001',
    initials: 'P02',
    parts: 2,
    source: 'https://host.example/x',
    postId: '9093'
  }
];
