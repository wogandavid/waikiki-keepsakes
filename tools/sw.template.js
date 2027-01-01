// Made by tools/offline.mjs from tools/sw.template.js; do not edit docs/sw.js by hand.
// Keeps every file of the game on the device, each under its own fingerprint, so an update fetches only what changed and versions never mix.
// It touches nothing but its own cache: saved players live elsewhere, and other sites on this address are left alone.
const FILES = __FILES__;
const CACHE = 'waikiki-keepsakes', BASE = new URL('./', self.location).href, key = f => `${BASE}${f}?v=${FILES[f]}`;
const print = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 20);
async function keep(c, f) {
  if (await c.match(key(f))) return;
  for (const cache of ['default', 'reload']) { const r = await fetch(BASE + f, { cache }); if (!r.ok) continue; const b = await r.arrayBuffer(); if (await print(b) !== FILES[f]) continue; return c.put(key(f), new Response(b, { headers: { 'content-type': r.headers.get('content-type') ?? 'application/octet-stream' } })); }
  throw new Error('not the expected file: ' + f); // the browser drops this attempt and tries again on a later visit; what arrived is kept
}
self.addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open(CACHE), L = Object.keys(FILES); await Promise.all(Array.from({ length: 4 }, async () => { while (L.length) await keep(c, L.shift()); })); })()));
self.addEventListener('activate', e => e.waitUntil((async () => { const c = await caches.open(CACHE), want = new Set(Object.keys(FILES).map(key)); for (const q of await c.keys()) if (!want.has(q.url)) await c.delete(q); await self.clients.claim(); })()));
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = e.request.url.split(/[?#]/)[0]; if (e.request.method !== 'GET' || !u.startsWith(BASE)) return; const f = decodeURI(u.slice(BASE.length)) || 'index.html'; if (!Object.hasOwn(FILES, f)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(key(f))).then(r => r ?? fetch(e.request)));
});
