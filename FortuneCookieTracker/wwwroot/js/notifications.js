export function getPermission() {
    return "Notification" in window ? Notification.permission : "unsupported";
}

export async function requestPermission() {
    if (!("Notification" in window)) {
        return "unsupported";
    }

    if (Notification.permission === "granted" || Notification.permission === "denied") {
        return Notification.permission;
    }

    return await Notification.requestPermission();
}

export async function showNotification(id, title, body) {
    if (!("Notification" in window) || Notification.permission !== "granted") {
        return false;
    }

    const options = {
        body,
        tag: `prediction-${id}`,
        icon: "./icon-192.png",
        badge: "./icon-192.png"
    };
    const isStandalone = navigator.standalone === true ||
        window.matchMedia("(display-mode: standalone)").matches;

    if (isStandalone && typeof Notification === "function") {
        try {
            new Notification(title, options);
            return true;
        } catch (error) {
            console.warn("Direct notification unavailable; trying the service worker.", error);
        }
    }

    if ("serviceWorker" in navigator) {
        const registration = await navigator.serviceWorker.ready;
        await registration.showNotification(title, options);
        return true;
    }

    if (typeof Notification === "function") {
        new Notification(title, options);
        return true;
    }

    return false;
}
