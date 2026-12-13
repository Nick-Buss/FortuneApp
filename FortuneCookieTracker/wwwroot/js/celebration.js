let dotNetReference;
let activeAnimation;
let activeAudio;

export function initialize(dotNet) {
    dotNetReference = dotNet;
}

export function playCelebration() {
    activeAudio = new Audio(new URL("./animations/yay.wav", document.baseURI).href);
    activeAudio.preload = "auto";
    activeAudio.volume = 0.8;
    const audioPlayback = activeAudio.play();
    if (audioPlayback) {
        audioPlayback.catch(error => console.warn("Celebration audio could not be played:", error));
    }

    const container = document.getElementById("fireworks-animation");
    if (!container || !globalThis.lottie) {
        console.error("The offline Lottie player or fireworks container is unavailable.");
        return false;
    }

    if (activeAnimation) {
        activeAnimation.destroy();
    }

    container.replaceChildren();
    activeAnimation = globalThis.lottie.loadAnimation({
        container,
        renderer: "svg",
        loop: false,
        autoplay: true,
        path: new URL("./animations/fireworks.json", document.baseURI).href
    });

    activeAnimation.addEventListener("complete", () => {
        activeAnimation?.destroy();
        activeAnimation = null;
        container.replaceChildren();
        dotNetReference.invokeMethodAsync("OnFireworksCompleted")
            .catch(error => console.error("Could not close the fireworks overlay:", error));
    });

    return true;
}
