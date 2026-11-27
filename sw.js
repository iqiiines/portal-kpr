// Naikkan versi ini setiap kali ada file yang diubah.
const CACHE = 'portal-kpr-v3';
const SHELL = ['/', 'manifest.json', 'pk_group.png', '42_90.png', 'icon-192.png', 'icon-512.png'];
const CDN = [
  'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.28/jspdf.plugin.autotable.min.js'
];

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(SHELL);
  await Promise.allSettled(CDN.map(async u => c.put(u, await fetch(u, { mode: 'no-cors' }))));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (CDN.includes(req.url)) {
    e.respondWith(caches.match(req.url).then(hit => hit || fetch(req)));
  } else if (new URL(req.url).origin === self.location.origin) {
    // Online: ambil versi terbaru. Offline: pakai cache.
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try {
        const res = await fetch(req);
        if (res.ok) c.put(req, res.clone());
        return res;
      } catch {
        return (await c.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' ? c.match('/') : Response.error());
      }
    })());
  }
});
