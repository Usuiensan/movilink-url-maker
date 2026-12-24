// PWA assets for go.usuiensan.dev / mapcode.usuiensan.dev.
// Scope is the whole origin: link generator, grid, route and mapcode
// choice pages share one installable app per host. The service worker
// is network-first for navigations so stale HTML is never served when
// online; offline it falls back to the cached shell ("/"). API calls
// are network-only.

export const PWA_HEAD = `
  <link rel="manifest" href="/manifest.webmanifest">
  <meta name="theme-color" content="#174ea6">
  <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
  <link rel="apple-touch-icon" href="/icon-192.png">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="default">
  <script>
    if ("serviceWorker" in navigator) {
      addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
    }
  </script>`;

export function pwaManifest(hostname) {
  const isMapcode = hostname === "mapcode.usuiensan.dev";
  return {
    name: isMapcode ? "マップコードで開く" : "ルート・目的地リンク生成",
    short_name: isMapcode ? "マップコード" : "ルートリンク",
    description: isMapcode
      ? "マップコードの場所を各種の地図・ナビアプリで開く"
      : "ルート表示・目的地のGoogleマップ表示・ストリートビュー表示のリンクを生成",
    lang: "ja",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#174ea6",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

export const SERVICE_WORKER_JS = `
const CACHE = "go-pwa-v1";
const SHELL = ["/", "/manifest.webmanifest", "/icon-192.png", "/icon-512.png"];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return; // network only
  if (event.request.mode === "navigate") {
    // Network-first: never serve stale HTML while online.
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put("/", copy));
          return res;
        })
        .catch(() => caches.match("/"))
    );
    return;
  }
  // Manifest / icons: cache-first, refreshed in the background.
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const network = fetch(event.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(event.request, copy));
        return res;
      });
      return cached || network;
    })
  );
});
`;

const ICON_192_B64 =
  "iVBORw0KGgoAAAANSUhEUgAAAMAAAADACAIAAADdvvtQAAAE8klEQVR42u3dK25VYRSG4QMBg0E2NSQoHAJBMJ0AokNgCmhGgGYKCIbABDAEgahDkWDQGEwNjpC29LRn/5e11v+8DujllL751vr25ew7R6cfdrjEt/cvr/+AB19f/PvH388+3/yLP3n1scx/1F2ugECj4wcEmkal+UWgA9myAEkg8wsEAoFAIBs0gSxAEggqGIFAIPOLQFhqgyYQCGR+ESgvi1cwAm3t8CCQ+UUgFYxAIJD5RSCAQMMqmA5PIBs0gSxABAKBQCDzCwQKWMEKb9AEwlbumV9T+PL97d6Pef74DYFwC2Ou/5SYPhGoL79OTr60VjCUSYsKNGB+/To56RpmQTSSQJnUCagRgVp2+DHqhNJoRYF6zK/x6gTRyHGg9PZsKXoEYs9kh+xARdSZNc6WS6BWC1BMe8ZHkRF2SAULbs9IhwhULXsGO7SWQNvn18/X93P9yL0dkkCV7RngEIFAoCHzK2n89A4hCVTfnq4OEWh/hy9gTz+HVhHIDRhGmOEVMYQIBAJ1m1+JDjrPCiEJhE24nGNy/Dw6O7v8lz+ePu0dQq2u9yDQHK705vK/9jZpO3eOTj9YgEbGz/XqXEknjZqEkB0oUPC0/Sw7EHUufnrAiVY8gYLMr1YR0jaKmvR5IwwEKj28gu9DlQWKcAK1x+87lEMSCARqSsMNul9UtPrK2/fosgK5AEgCgUDKV9qvv7RA5heBQCAQCFhOIAsQgUCg5el97U6Qa4OqCWR+EWgyDz99WueH3X5ZNIFSTpk417aWEsj8IpAQyhQ/BLqCC2/qG+33He3GjDoCNZxfx+/ObdASqOAgC3hfmBsLhzp08EU8YW+SL5JAzftXpyl2mAc97PHuHEtEUfx35yDQfyvY8bvzfm+Q+NeMKe8P1PBhUAQqsl/bgQItQH8peV6s7bPo1HgQqCfFQqj5ozDTC+QEqgSKWMF2u93vZ5+LhVCPJ/ESaJVB1uk5zrkFGjm/UjvU7yngEggEEkKT4ie3QFP6VzqHutojgYo71NseAu3v8HkdGmBPYoGmHz8M7tAYe3bOxh/Mk1cfd4/f7Ho+UTu+PUZYst9WwNdDIKwnULQTqHFCaPwrkUC3rmAgUIsNOl4ITXkN+QRyAZAEUsfqfHcCYSWBgs+vWTEwMfwk0EX2VrDLG7QE0uETh8Hc3SuTQPqXBFLHSsUPgbCMQEHm1w036DHBEOHwtwQCgdpVsIanUXvHQ5BLACQQFhAoaYHvFxJxrkCSQO03aAmE0FER6irsBAI5AC2Blqtg/QIj2k0gRhhKC1RjfrWKjWjxI4FUMAItE0IB4ye6QPqXBEKbCIkZP0sL5G7U4gKFml+tNujDgiRs/BhhIFD1TShy/BAIRQWqXeBvHirB42fdBLpVBXMMmkApQyh+/AQVyAFoCYStIZQifgiEcgJFm19dN+j/xUyW+JFA+ysYCLSnw0fbhBLFTziB9C8JhE0hlCt+CDRzg5ZA5lfjEEoXPxIIBNpWweJ0+IzxI4FQRSAFnkAqGIGAjAKZXwRSwQgEZBQo5vyyQUsgEAgE0r8IBBDoNh3eBp1DIPOLQCAQQCAsJ1DYBcgGLYE2VTAQCNUFUuAJBBDIBp1RIPOLQLlRwQi0qcMjsUDmF4EAAqlgGQUyvwgELCaQ06gEAoHCL0A2aAkEAoFACjyBVDAQyAZdRiDzqzB/AHMVxduH7uaRAAAAAElFTkSuQmCC";

const ICON_512_B64 =
  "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";

function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export function pwaAssetResponse(url, headOnly = false) {
  const headers = { "Cache-Control": "public, max-age=86400" };
  if (url.pathname === "/manifest.webmanifest") {
    return new Response(
      headOnly ? null : JSON.stringify(pwaManifest(url.hostname)),
      { headers: { ...headers, "Content-Type": "application/manifest+json; charset=utf-8" } }
    );
  }
  if (url.pathname === "/sw.js") {
    return new Response(headOnly ? null : SERVICE_WORKER_JS, {
      headers: {
        "Content-Type": "text/javascript; charset=utf-8",
        "Cache-Control": "no-cache",
        "Service-Worker-Allowed": "/",
      },
    });
  }
  if (url.pathname === "/icon-192.png" || url.pathname === "/icon-512.png") {
    const bytes = base64ToBytes(url.pathname === "/icon-192.png" ? ICON_192_B64 : ICON_512_B64);
    return new Response(headOnly ? null : bytes, {
      headers: { ...headers, "Content-Type": "image/png" },
    });
  }
  return null;
}
