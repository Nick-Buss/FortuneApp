self.addEventListener("message", event => {
    if (event.data === "SKIP_WAITING") {
        self.skipWaiting();
    }
});

self.addEventListener("activate", event => {
    event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", event => {
    if (event.request.method === "GET") {
        event.respondWith(fetch(event.request));
    }
});

self.addEventListener("notificationclick", event => {
    event.notification.close();
    event.waitUntil((async () => {
        const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
        const appWindow = windows.find(client => "focus" in client);

        if (appWindow) {
            await appWindow.focus();
        } else {
            await self.clients.openWindow("./");
        }
    })());
});
