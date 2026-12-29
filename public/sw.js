/* V (versão) e L (arquivos) entram em server.js. Só cuida do Modo Estrada; o resto do site passa direto pela internet. */
self.addEventListener('install', (e) => e.waitUntil(caches.open('estrada-' + V).then((c) => c.addAll(L.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('estrada-') && k !== 'estrada-' + V).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (L.includes(u.pathname) && u.pathname !== '/icon.svg') e.respondWith(caches.match(u.pathname).then((r) => r || fetch(e.request)));
  else if (e.request.mode === 'navigate' && u.pathname === '/') e.respondWith(fetch(e.request).catch(() => Response.redirect('/estrada?sem=1'))); // sem sinal, a página inicial leva para o que funciona
});
