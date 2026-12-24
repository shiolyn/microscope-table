// Lets the page itself open without a connection. The network always comes first, so updates are never held back.
const NAME = 'microscope-page', FILES = ['./', './firebase-config.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(NAME).then(x => x.put(key, c))); } return r; }).catch(async () => (await caches.match(key)) || Response.error()));
});
// A click on "your turn" brings the table to the front.
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = e.notification.data?.url;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => { const c = l.find(x => x.url === url) || l[0]; return c ? c.focus() : url && self.clients.openWindow(url); }));
});
