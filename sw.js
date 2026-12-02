// Nexus Lite — "porteiro" que guarda o app no celular para abrir sem internet.
// Ao mudar o app, troque a versão abaixo (v1 -> v2) para o celular baixar a nova.
const VERSAO = 'nexus-lite-v1';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icone-180.png', './icone-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // Páginas: tenta a internet primeiro (pega atualizações); sem internet, usa a cópia guardada
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => {
      const c = r.clone(); caches.open(VERSAO).then(k => k.put('./index.html', c)); return r;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  // Resto (ícones, fontes): usa a cópia guardada; se não tiver, baixa e guarda
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSAO).then(k => k.put(req, c)); }
    return r;
  })));
});
