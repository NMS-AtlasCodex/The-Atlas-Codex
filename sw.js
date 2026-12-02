/* Atlas Codex v19 — installed app shell */
const BASE = self.registration.scope;
const CACHE = `atlas-codex:${BASE}:v19.04`;
const FILES = [
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./sigil-96.png"
];

const urls = FILES.map(path => new URL(path, BASE).href);
const indexURL = urls[0];
const shellURLs = new Set(urls);
const entryURLs = new Set([new URL("./", BASE).href, indexURL]);

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(
      urls.map(url => new Request(url, { cache: "reload" }))
    );
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const prefix = `atlas-codex:${BASE}:`;
    const names = await caches.keys();
    await Promise.all(
      names
        .filter(name => name.startsWith(prefix) && name !== CACHE)
        .map(name => caches.delete(name))
    );
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  url.search = "";
  const isEntry = request.mode === "navigate" && entryURLs.has(url.href);
  const key = isEntry ? indexURL : request.url;

  if (!isEntry && !shellURLs.has(key)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(key);
    return saved || fetch(request);
  })());
});
