const CACHE_NAME = "halaqa-shell-v1";
const CORE_ASSETS = ["/", "/index.html", "/manifest.json"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
  );
  self.clients.claim();
});

// network-first for navigations so app updates show up without a stale shell,
// cache-first for everything else (static assets, icons)
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  // This SW manages only the app's own static shell — never the backend API
  // (a different origin/server entirely). Replaying a cross-origin Request
  // object through fetch() here throws "TypeError: Failed to fetch" in some
  // browser contexts, so cross-origin requests are left untouched: no
  // event.respondWith() means the browser handles them natively, same as if
  // no service worker existed.
  if (new URL(event.request.url).origin !== self.location.origin) return;

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(() => caches.match("/index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});

// Prayer reminders from jobs/send_reminders.py (backend) — payload shape is
// { title, body, url }, see core/push.py.
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    // non-JSON payload; fall back to the defaults below
  }

  const title = data.title || "Halaqa";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      data: { url: data.url || "/home" },
    })
  );
});

// Focus an existing tab on the target page if one's open, otherwise open one.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url || "/home";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((allClients) => {
      const existing = allClients.find((c) => new URL(c.url).pathname === url);
      if (existing) return existing.focus();
      return self.clients.openWindow(url);
    })
  );
});
