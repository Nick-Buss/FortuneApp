let registration;
let dotNetCallback;

function announceUpdate() {
    if (dotNetCallback) {
        dotNetCallback.invokeMethodAsync("OnUpdateAvailable")
            .catch(error => console.error("Could not display the update banner:", error));
    }
}

export async function initialize(callback) {
    if (!("serviceWorker" in navigator)) {
        return false;
    }

    dotNetCallback = callback;
    registration = await navigator.serviceWorker.getRegistration("./") ??
        await navigator.serviceWorker.register("./service-worker.js", { updateViaCache: "none" });

    if (registration.waiting) {
        announceUpdate();
    }

    registration.addEventListener("updatefound", () => {
        const installingWorker = registration.installing;
        if (!installingWorker) {
            return;
        }

        installingWorker.addEventListener("statechange", () => {
            if (installingWorker.state === "installed" && navigator.serviceWorker.controller) {
                announceUpdate();
            }
        });
    });

    registration.update().catch(error => {
        console.warn("Could not check for a FortuneApp update:", error);
    });

    return true;
}

export function applyUpdate() {
    const waitingWorker = registration?.waiting;
    if (!waitingWorker) {
        throw new Error("There is no waiting service worker to activate.");
    }

    navigator.serviceWorker.addEventListener("controllerchange", () => {
        globalThis.location.reload();
    }, { once: true });

    waitingWorker.postMessage("SKIP_WAITING");
}
