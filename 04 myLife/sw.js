/**
 * my life — Service Worker (오프라인 PWA 지원)
 * Created by Monk studio · v1.0.0
 */

const CACHE_NAME = "mylife-cache-v1.0.0";
const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/style.css",
  "./css/print.css",
  "./js/app.js",
  "./js/storage.js",
  "./js/export.js",
  "./js/tools/wheel.js",
  "./js/tools/mindmap.js",
  "./js/tools/graph.js",
  "./js/tools/value.js",
  "./js/tools/energy.js",
  "./js/tools/future.js",
  "./assets/icon.svg",
  "./assets/piano.mp3"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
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
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return (
        cached ||
        fetch(event.request).catch(() => caches.match("./index.html"))
      );
    })
  );
});