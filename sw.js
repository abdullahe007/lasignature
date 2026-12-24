// Opens the app at once from the phone, then looks for a newer version for the next opening.
// Only the files of the app are kept here. Bookings, clients and money are never stored by this file.
const KEEP = 'la-signature-v1', PAGE = 'index.html';
const FILES = [PAGE, 'config.js', 'app-equipe.webmanifest', 'app-clients.webmanifest', 'app-creatifs.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-apple.png'];
const at = f => new URL(f, self.registration.scope).href;
const fresh = async f => { const r = await fetch(at(f), { cache: 'no-cache' }); if (r.ok && !r.redirected) await (await caches.open(KEEP)).put(at(f), r.clone()); return r; };
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(Promise.all(FILES.map(fresh))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('la-signature-') && k !== KEEP).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const f = u.pathname === new URL(self.registration.scope).pathname ? PAGE : FILES.find(x => at(x) === u.origin + u.pathname); if (!f) return;
  const net = fresh(f); e.waitUntil(net.catch(() => { }));
  e.respondWith(caches.open(KEEP).then(c => c.match(at(f))).then(k => k || net));
});
