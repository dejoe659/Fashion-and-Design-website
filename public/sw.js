// Peezy Empire service worker.
// - Static build files and photos: cache-first (they never change under the same URL)
// - Pages: network-first, falling back to the last copy, then to /offline.html
// - Private areas (/admin, /account, /order) and any non-GET request are never cached
const VERSION = "v1";
const STATIC = `peezy-static-${VERSION}`;
const PAGES = `peezy-pages-${VERSION}`;
const OFFLINE_URL = "/offline.html";
const PRIVATE = ["/admin", "/account", "/order", "/login", "/register"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC)
      .then((c) => c.addAll([OFFLINE_URL, "/logo.jpg", "/icon-192.png"]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => ![STATIC, PAGES].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

const isPrivate = (path) => PRIVATE.some((p) => path === p || path.startsWith(p + "/"));

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Static assets and uploaded photos
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/api/img/") || /\.(png|jpg|jpeg|svg|ico|webp|woff2?)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(STATIC).then((c) => c.put(req, copy));
            }
            return res;
          })
      )
    );
    return;
  }

  // Other API routes: leave alone
  if (url.pathname.startsWith("/api/")) return;

  // Page navigations
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && !isPrivate(url.pathname) && !res.redirected) {
            const copy = res.clone();
            caches.open(PAGES).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(async () => {
          if (!isPrivate(url.pathname)) {
            const hit = await caches.match(req);
            if (hit) return hit;
          }
          return (await caches.match(OFFLINE_URL)) || Response.error();
        })
    );
  }
});
