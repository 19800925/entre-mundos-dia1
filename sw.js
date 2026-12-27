/* Entre Mundos: funcionamento sem internet.
   Com internet usa sempre a versão mais recente; sem internet usa a cópia guardada. */
const CACHE = 'entre-mundos-v5';
const FICHEIROS = [
  './',
  'index.html',
  'css/app.css',
  'data/oraculo.js',
  'data/diarias.js',
  'js/navegacao.js',
  'js/aviso.js',
  'js/partilha.js',
  'js/oraculo.js',
  'js/respiracao.js',
  'js/silencio.js',
  'js/mensagem-diaria.js',
  'js/escrita.js',
  'js/favoritos.js',
  'js/offline.js',
  'olho-de-ra.png',
  'apple-touch-icon.png',
  'manifest.json',
  'assets/icon-192.png',
  'assets/icon-512.png',
];
const LETRAS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(FICHEIROS.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes
        .filter((n) => n.startsWith('entre-mundos-') && n !== CACHE)
        .map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

async function guardar(pedido, resposta) {
  if (resposta.ok || resposta.type === 'opaque') {
    const cache = await caches.open(CACHE);
    await cache.put(pedido, resposta.clone());
  }
  return resposta;
}

self.addEventListener('fetch', (event) => {
  const pedido = event.request;
  if (pedido.method !== 'GET') return;
  const url = new URL(pedido.url);

  if (LETRAS.includes(url.hostname)) {
    event.respondWith(
      caches.match(pedido).then((c) => c || fetch(pedido).then((r) => guardar(pedido, r)))
    );
  } else if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(pedido, { cache: 'no-cache' })
        .then((r) => guardar(pedido, r))
        .catch(() => caches.match(pedido, { ignoreSearch: true }))
    );
  }
});
