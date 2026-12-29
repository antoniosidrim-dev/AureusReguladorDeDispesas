const NOME_CACHE = 'aureus-app-v7';
const ARQUIVOS_APP = [
  './',
  './index.html',
  './Style.css',
  './calculadora.css',
  './aureus-intelligence.js',
  './js.js',
  './manifest.webmanifest',
  './icons/aureus.svg'
];

self.addEventListener('install', evento => {
  evento.waitUntil(caches.open(NOME_CACHE).then(cache => cache.addAll(ARQUIVOS_APP)));
  self.skipWaiting();
});

self.addEventListener('activate', evento => {
  evento.waitUntil(
    caches.keys().then(chaves => Promise.all(
      chaves.filter(chave => chave !== NOME_CACHE).map(chave => caches.delete(chave))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', evento => {
  const requisicao = evento.request;
  const url = new URL(requisicao.url);

  if (requisicao.method !== 'GET') return;
  evento.respondWith(
    fetch(requisicao)
      .then(resposta => {
        if (resposta.ok && url.origin === self.location.origin) {
          const copia = resposta.clone();
          caches.open(NOME_CACHE).then(cache => cache.put(requisicao,copia));
        }
        return resposta;
      })
      .catch(() => caches.match(requisicao).then(resposta => resposta || caches.match('./index.html')))
  );
});
