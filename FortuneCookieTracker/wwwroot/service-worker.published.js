importScripts("./service-worker-assets.js");

const cachePrefix = "fortune-offline-";
const cacheName = `${cachePrefix}${self.assetsManifest.version}`;
const appScope = new URL("./", self.registration.scope);
const indexUrl = new URL("index.html", appScope);

self.addEventListener("install", event => {
    event.waitUntil((async () => {
        const cache = await caches.open(cacheName);

        for (const asset of self.assetsManifest.assets) {
            const assetUrl = new URL(asset.url, appScope);
            const response = await fetch(new Request(assetUrl.href, {
                cache: "no-cache",
                integrity: asset.hash
            }));

            if (!response.ok) {
                throw new Error(`Failed to cache ${asset.url}: ${response.status}`);
            }

            await cache.put(assetUrl.href, response);
        }

        let indexResponse = await cache.match(indexUrl.href);
        if (!indexResponse) {
            indexResponse = await fetch(new Request(indexUrl.href, { cache: "no-cache" }));
            if (!indexResponse.ok) {
                throw new Error(`Failed to cache index.html: ${indexResponse.status}`);
            }
            await cache.put(indexUrl.href, indexResponse.clone());
        }

        await cache.put(appScope.href, indexResponse.clone());
    })());
});

self.addEventListener("message", event => {
    if (event.data === "SKIP_WAITING") {
        self.skipWaiting();
    }
});

self.addEventListener("activate", event => {
    event.waitUntil((async () => {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames
            .filter(name => name.startsWith(cachePrefix) && name !== cacheName)
            .map(name => caches.delete(name)));
        await self.clients.claim();
    })());
});

self.addEventListener("fetch", event => {
    const request = event.request;
    const requestUrl = new URL(request.url);

    if (request.method !== "GET" || requestUrl.origin !== appScope.origin || !requestUrl.href.startsWith(appScope.href)) {
        return;
    }

    event.respondWith((async () => {
        const cache = await caches.open(cacheName);
        const cachedResponse = await cache.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }

        if (request.mode === "navigate") {
            const offlinePage = await cache.match(appScope.href) ?? await cache.match(indexUrl.href);
            if (offlinePage) {
                return offlinePage;
            }
        }

        return fetch(request);
    })());
});

self.addEventListener("notificationclick", event => {
    event.notification.close();
    event.waitUntil((async () => {
        const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
        const appWindow = windows.find(client => "focus" in client);

        if (appWindow) {
            await appWindow.focus();
        } else {
            await self.clients.openWindow(appScope.href);
        }
    })());
});
