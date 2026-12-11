// Service worker: app shell w cache, działa offline. Podbij VERSION po każdej zmianie plików.
const VERSION = 'bothanzi-v118';
const STROKES_PRECACHE = 700;
const SHELL = [
  './', 'index.html', 'manifest.webmanifest',
  'css/styles.css', 'css/themes.css',
  'js/app.js', 'js/data.js', 'js/store.js', 'js/srs.js', 'js/search.js', 'js/ui.js', 'js/quiz.js', 'js/strokes.js', 'js/sentences.js', 'js/themes.js', 'js/sync.js', 'js/speak.js', 'js/words.js', 'js/listen.js', 'js/write.js', 'js/config.js', 'js/avatar.js', 'js/wordlearn.js', 'js/pinyin.js', 'js/recap.js', 'js/fx.js', 'js/sentquiz.js', 'js/topics.js', 'js/grammar.js', 'js/books.js', 'js/hskx.js', 'js/bookart.js', 'js/family.js', 'js/voice.js', 'js/charx.js', 'js/names.js', 'js/zdania.js', 'js/sentx.js',
  'icons/logo.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSION)
      .then(async (c) => {
        // Zawsze świeże pliki z serwera (z pominięciem pamięci podręcznej przeglądarki), a brak jednego pliku
        // nie blokuje całej aktualizacji.
        await Promise.all(SHELL.map(async (u) => {
          try { const r = await fetch(new Request(u, { cache: 'reload' })); if (r.ok) await c.put(u, r); } catch { /* pomiń */ }
        }));
        // Dane kresek (lista z tools/build-strokes.mjs): pierwsze STROKES_PRECACHE z listy od razu (animacje offline), reszta przy pierwszym użyciu.
        try {
          const res = await fetch('strokes/index.json');
          const list = await res.clone().json();
          await c.put('strokes/index.json', res);
          await c.addAll(list.slice(0, STROKES_PRECACHE).map((h) => `strokes/${h}.json`));
        } catch { /* brak danych kresek nie blokuje instalacji */ }
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copy));
        return res;
      }).catch(() => caches.match('index.html'));
    })
  );
});
