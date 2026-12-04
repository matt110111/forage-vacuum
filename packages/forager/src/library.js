// Library integration — trigger a library scan after downloads complete.

export async function scanLibrary(graphqlUrl) {
  const res = await fetch(graphqlUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: 'mutation{ metadataScan { ... on MutationMetadataScanResult { errors } } }' })
  });
  const data = await res.json().catch(() => ({}));
  return data;
}

export async function libraryStats(graphqlUrl) {
  const res = await fetch(graphqlUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: '{ findScenes(filter:{}){count} findImages(filter:{}){count} findEntries(filter:{}){count} }' })
  });
  return res.json().catch(() => ({}));
}
