/* José y Jessika V - Service Worker PWA (cache offline y actualizaciones limpias) */
const CACHE_NAME = "jose-jessika-v-pwa-v5";
const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-maskable-512.png",
  "./assets/icons/apple-touch-icon.png",
  "./assets/css/base.css",
  "./assets/css/layout.css",
  "./assets/css/components.css",
  "./assets/css/game.css",
  "./assets/css/animations.css",
  "./assets/css/responsive.css",
  "./assets/js/core/config.js",
  "./assets/js/core/profile.js",
  "./assets/js/data/themes.js",
  "./assets/js/data/gifts.js",
  "./assets/js/data/skins.js",
  "./assets/js/core/dom.js",
  "./assets/js/core/storage.js",
  "./assets/js/core/monetization.js",
  "./assets/js/core/utils.js",
  "./assets/js/game/state.js",
  "./assets/js/game/world.js",
  "./assets/js/services/audio.js",
  "./assets/js/services/pwa.js",
  "./assets/js/game/entities.js",
  "./assets/js/game/missions.js",
  "./assets/js/game/retention.js",
  "./assets/js/game/scenery.js",
  "./assets/js/game/props.js",
  "./assets/js/game/characters.js",
  "./assets/js/game/engine.js",
  "./assets/js/services/input.js",
  "./assets/js/ui/theme-ui.js",
  "./assets/js/ui/gifts-ui.js",
  "./assets/js/ui/viral-ui.js",
  "./assets/js/ui/share-card.js",
  "./assets/js/ui/store-ui.js",
  "./assets/js/ui/site.js",
  "./assets/js/main.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first para HTML (siempre obtiene la última versión online, con respaldo offline)
  if (req.mode === "navigate" || url.pathname.endsWith(".html")) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match("./index.html")))
    );
    return;
  }

  // Stale-while-revalidate para assets estáticos
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return res;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
