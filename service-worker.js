const NOME_CACHE = 'aureus-app-v5';
const ARQUIVOS_APP = [
  './',
  './index.html',
  './Style.css',
  './calculadora.css',
  './js.js',
  './configuracao-api.js',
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
  if (url.pathname.startsWith('/api/')) {
    evento.respondWith(fetch(requisicao).catch(() => new Response(JSON.stringify({erro:'Você está offline.'}), {status:503,headers:{'Content-Type':'application/json'}})));
    return;
  }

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
