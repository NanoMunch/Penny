// Penny Sense offline support: always try the network first so updates arrive straight away,
// and fall back to the last saved copy when there's no signal. Money data is never cached here.
const CACHE = 'penny-sense-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith('http') || /supabase\.co|anthropic\.com/.test(r.url)) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || Response.error()))
  );
});
