// Server-side proxy: the browser talks only to the UI origin (:5173); the UI
// forwards /api/* to the right service over the internal compose network. This
// keeps the forager and library off the host/LAN (no published ports) and
// centralizes their addresses as server runtime vars.

import { env } from '$env/dynamic/private';

const FORAGER = env.FORAGER_UPSTREAM || env.PUBLIC_FORAGER_API || 'https://host.example/x';
const LIBRARY = env.LIBRARY_UPSTREAM || env.PUBLIC_LIBRARY_API || 'https://host.example/x';

async function forward({ request, slug }) {
  const url = new URL(request.url);
  // /api/library-query -> the library GraphQL endpoint; everything else -> forager.
  const target = slug === 'library-query'
    ? LIBRARY
    : `${FORAGER}/api/${slug}?${url.searchParams.toString()}`;
  const body = ['GET', 'HEAD'].includes(request.method) ? undefined : await request.text();
  const res = await fetch(target, {
    method: request.method,
    headers: { 'Content-Type': 'application/json' },
    body
  });
  return new Response(res.body, {
    status: res.status,
    headers: { 'Content-Type': 'application/json' }
  });
}

export const GET = ({ request, params }) => forward({ request, slug: params.slug ?? '' });
export const POST = ({ request, params }) => forward({ request, slug: params.slug ?? '' });
