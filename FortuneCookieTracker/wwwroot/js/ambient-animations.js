let crystalBallAnimation;
let particleStreamAnimation;
let magicSound;

async function loadAnimation(container, path, { loop, autoplay }) {
    if (!container || !globalThis.lottie) {
        throw new Error("The Lottie player or animation container is unavailable.");
    }

    const response = await fetch(new URL(path, document.baseURI));
    if (!response.ok) {
        throw new Error(`Failed to load ${path}: ${response.status}`);
    }

    const animationData = await response.json();
    return globalThis.lottie.loadAnimation({
        container,
        renderer: "svg",
        loop,
        autoplay,
        animationData
    });
}

export async function initialize(crystalBallContainer, particleStreamContainer) {
    dispose();
    [crystalBallAnimation, particleStreamAnimation] = await Promise.all([
        loadAnimation(crystalBallContainer, "./animations/crystalBall.json", { loop: true, autoplay: true }),
        loadAnimation(particleStreamContainer, "./animations/particleStream.json", { loop: false, autoplay: false })
    ]);
    magicSound = new Audio(new URL("./animations/MagicSound.wav", document.baseURI));
    magicSound.preload = "auto";
}

export async function playMagicSound() {
    if (!magicSound) {
        throw new Error("The magic sound is not initialized.");
    }

    magicSound.volume = 0.15;
    magicSound.currentTime = 0;
    await magicSound.play();
}

export function playParticleStream() {
    if (!particleStreamAnimation) {
        throw new Error("The particle stream animation is not initialized.");
    }

    particleStreamAnimation.goToAndPlay(0, true);
}

export function dispose() {
    crystalBallAnimation?.destroy();
    particleStreamAnimation?.destroy();
    magicSound?.pause();
    magicSound = undefined;
    crystalBallAnimation = undefined;
    particleStreamAnimation = undefined;
}
