/* Service worker: guarda os arquivos do app para abrir sem internet.
 * Mude VERSAO quando publicar uma atualização, para forçar o recarregamento. */
const VERSAO = "v1";
const CACHE = "leitor-" + VERSAO;
const ARQUIVOS = [
  "./", "./index.html", "./config.js", "./manifest.webmanifest",
  "./html5-qrcode.min.js", "./icon-192.png", "./icon-512.png",
  "./icon-maskable-512.png", "./apple-touch-icon.png", "./favicon.png"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("leitor-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // Google (login, Drive, Sheets) sempre direto da rede
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(emCache => {
      const rede = fetch(req).then(resp => {
        if (resp && resp.ok) { const copia = resp.clone(); caches.open(CACHE).then(c => c.put(req, copia)); }
        return resp;
      }).catch(() => emCache);
      return emCache || rede;
    })
  );
});
