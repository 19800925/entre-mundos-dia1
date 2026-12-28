/* Entre Mundos: funcionamento sem internet.
   Com internet usa sempre a versão mais recente; sem internet usa a cópia guardada. */
const CACHE = 'entre-mundos-v63';
const FICHEIROS = [
  'js/apoio.js',
  'js/router.js',
  'js/nativo.js',
  'js/motor.js',
  'js/hoje.js',
  'js/imagem.js',
  'privacidade.html',
  'js/audio.js',
  'css/envelope.css', 'js/envelope.js', 'envelope-fundo.webp', 'envelope-frente.webp', 'envelope-aba.webp', 'envelope-forro.webp', 'envelope-selo.webp',
  'carta.html',
  './',
  'index.html',
  'css/app.css',
  'data/oraculo.js',
  'data/diarias.js',
  'js/navegacao.js',
  'js/aviso.js',
  'js/partilha.js',
  'js/oraculo.js',
  'js/ecra.js',
  'js/respiracao.js',
  'js/silencio.js',
  'js/mensagem-diaria.js',
  'js/escrita.js',
  'js/favoritos.js',
  'js/checkin.js',
  'data/afirmacoes.js',
  'js/afirmacao.js',
  'js/livro.js',
  'js/paginas.js',
  'pergaminho.webp',
  'papel-carta.webp',
  'capa-livro.webp',
  'data/caminhos.js',
  'caminho-fundo.webp',
  'medalha-1.webp',
  'medalha-2.webp',
  'medalha-3.webp',
  'medalha-4.webp',
  'medalha-5.webp',
  'medalha-6.webp',
  'medalha-7.webp',
  'medalha-8.webp',
  'caminho-fundo-2.webp',
  'medalha2-1.webp',
  'medalha2-2.webp',
  'medalha2-3.webp',
  'medalha2-4.webp',
  'medalha2-5.webp',
  'medalha2-6.webp',
  'medalha2-7.webp',
  'medalha2-8.webp',
  'caminho-fundo-3.webp',
  'medalha3-1.webp',
  'medalha3-2.webp',
  'medalha3-3.webp',
  'medalha3-4.webp',
  'medalha3-5.webp',
  'medalha3-6.webp',
  'medalha3-7.webp',
  'medalha3-8.webp',
  'caminho-fundo-4.webp',
  'medalha4-1.webp',
  'medalha4-2.webp',
  'medalha4-3.webp',
  'medalha4-4.webp',
  'medalha4-5.webp',
  'medalha4-6.webp',
  'medalha4-7.webp',
  'medalha4-8.webp',
  'js/historico.js',
  'js/cartas.js',
  'js/caminho.js',
  'data/percursos.js',
  'js/biblioteca.js',
  'simbolo-calma.webp',
  'simbolo-gostar.webp',
  'simbolo-deixar.webp',
  'simbolo-proposito.webp',
  'simbolo-conhecer.webp',
  'simbolo-recomecar.webp',
  'simbolo-regresso.webp',
  'js/assinatura.js',
  'js/offline.js',
  'olho-de-ra.png',
  'apple-touch-icon.png',
  'manifest.json',
  'assets/icon-maskable-512.png',
  'assets/icon-192.png',
  'assets/icon-512.png',
];
/* Os sons ficam numa cópia à parte, para não voltarem a ser descarregados a cada versão */
const SONS = 'entre-mundos-sons-1';
/* Chuva, mar e música só se descarregam quando são escolhidos pela primeira vez */
const FICHEIROS_SOM = ['sounds/abertura-2.mp3', 'sounds/taca.mp3', 'sounds/taca-3.mp3'];
const LETRAS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(FICHEIROS.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => caches.open(SONS))
      .then((sons) => Promise.all(FICHEIROS_SOM.map((f) =>
        sons.match(f).then((c) => c || sons.add(f)).catch(() => {}))))
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'atualizar') self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes
        .filter((n) => n.startsWith('entre-mundos-') && n !== CACHE && n !== SONS)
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

/* O iPhone pede o áudio aos bocados: responde com o bocado pedido */
async function som(pedido) {
  const sons = await caches.open(SONS);
  const endereco = pedido.url.split('?')[0];
  let completo = await sons.match(endereco);
  if (!completo) {
    completo = await fetch(endereco);
    if (completo.status !== 200) return completo;
    await sons.put(endereco, completo.clone()).catch(() => {});
  }
  const intervalo = /bytes=(\d+)-(\d*)/.exec(pedido.headers.get('range') || '');
  if (!intervalo) return completo;
  const dados = await completo.blob();
  const inicio = Number(intervalo[1]);
  const fim = Math.min(intervalo[2] ? Number(intervalo[2]) : dados.size - 1, dados.size - 1);
  return new Response(dados.slice(inicio, fim + 1), {
    status: 206,
    headers: {
      'Content-Type': 'audio/mpeg',
      'Content-Range': `bytes ${inicio}-${fim}/${dados.size}`,
      'Content-Length': String(fim - inicio + 1),
      'Accept-Ranges': 'bytes'
    }
  });
}

self.addEventListener('fetch', (event) => {
  const pedido = event.request;
  if (pedido.method !== 'GET') return;
  const url = new URL(pedido.url);

  if (url.origin === self.location.origin && url.pathname.endsWith('.mp3')) {
    event.respondWith(som(pedido));
  } else if (LETRAS.includes(url.hostname)) {
    event.respondWith(
      caches.match(pedido).then((c) => c || fetch(pedido).then((r) => guardar(pedido, r)))
    );
  } else if (url.origin === self.location.origin) {
    /* Primeiro a cópia guardada, toda da mesma versão. O que não estiver vai à rede */
    event.respondWith(
      caches.open(CACHE).then((cache) => cache.match(pedido, { ignoreSearch: true })
        .then((c) => c || fetch(pedido).then((r) => guardar(pedido, r))))
    );
  }
});
