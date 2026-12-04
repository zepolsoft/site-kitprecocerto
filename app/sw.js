// Service worker: guarda a "casca" do app para abrir rápido. Dados do Supabase nunca passam pelo cache.
const VERSAO = 'pcu-v14';
const CASCA = ['/app/', '/app/app.css?v=11', '/app/js/main.js?v=11', '/app/js/calc.js', '/app/js/artes.js', '/app/js/estudio.js', '/app/js/fotos.js', '/app/js/pro.js', '/app/js/ignorar.js', '/app/js/supa.js', '/app/js/config.js', '/app/manifest.webmanifest', '/app/icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(CASCA)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith('/app/')) return;
  // Rede primeiro (sempre a versão mais nova); cache só se estiver sem internet.
  e.respondWith(fetch(e.request).then(r => {
    const copia = r.clone(); caches.open(VERSAO).then(c => c.put(e.request, copia)); return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('/app/'))));
});
