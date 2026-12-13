let activeGesture;

export function initializeSwipeDelete(listElement, dotNetReference) {
    listElement.addEventListener("pointerdown", event => {
        if (!event.isPrimary || event.button !== 0 || event.clientX <= 28 ||
            event.target.closest("button, a, input, textarea, select")) {
            return;
        }

        const row = event.target.closest(".prediction-swipe");
        if (!row || row.classList.contains("is-deleting")) {
            return;
        }

        activeGesture = {
            pointerId: event.pointerId,
            row,
            startX: event.clientX,
            startY: event.clientY,
            lastX: event.clientX,
            lastTime: event.timeStamp,
            initialOffset: row.classList.contains("swipe-open") ? -88 : 0,
            axis: null
        };
    });

    listElement.addEventListener("pointermove", event => {
        if (!activeGesture || event.pointerId !== activeGesture.pointerId) {
            return;
        }

        const gesture = activeGesture;
        const deltaX = event.clientX - gesture.startX;
        const deltaY = event.clientY - gesture.startY;

        if (!gesture.axis && Math.max(Math.abs(deltaX), Math.abs(deltaY)) > 8) {
            gesture.axis = Math.abs(deltaX) > Math.abs(deltaY) ? "horizontal" : "vertical";
            if (gesture.axis === "horizontal") {
                gesture.row.setPointerCapture(event.pointerId);
                gesture.row.classList.add("is-swiping");
            }
        }

        if (gesture.axis !== "horizontal") {
            return;
        }

        if (event.cancelable) {
            event.preventDefault();
        }

        const offset = Math.max(-112, Math.min(0, gesture.initialOffset + deltaX));
        gesture.row.querySelector(".prediction-item").style.setProperty("--swipe-offset", `${offset}px`);
        gesture.lastX = event.clientX;
        gesture.lastTime = event.timeStamp;
    }, { passive: false });

    const finishGesture = event => {
        if (!activeGesture || event.pointerId !== activeGesture.pointerId) {
            return;
        }

        const gesture = activeGesture;
        activeGesture = null;
        if (gesture.axis !== "horizontal") {
            return;
        }

        gesture.row.classList.remove("is-swiping");
        const deltaX = event.clientX - gesture.startX;
        const elapsed = Math.max(1, event.timeStamp - gesture.lastTime);
        const velocity = (event.clientX - gesture.lastX) / elapsed;
        const shouldDelete = deltaX < -96 || (deltaX < -52 && velocity < -0.65);
        const card = gesture.row.querySelector(".prediction-item");

        if (deltaX > 36) {
            gesture.row.classList.remove("swipe-open");
            card.style.removeProperty("--swipe-offset");
            return;
        }

        if (!shouldDelete) {
            if (deltaX < -40 || gesture.initialOffset < 0) {
                gesture.row.classList.add("swipe-open");
                card.style.setProperty("--swipe-offset", "-88px");
            } else {
                card.style.removeProperty("--swipe-offset");
            }
            return;
        }

        gesture.row.classList.remove("swipe-open");
        gesture.row.classList.add("is-deleting");
        const predictionId = gesture.row.dataset.predictionId;
        dotNetReference.invokeMethodAsync("BeginDeletePrediction", predictionId)
            .catch(error => {
                gesture.row.classList.remove("is-deleting");
                gesture.row.querySelector(".prediction-item").style.removeProperty("--swipe-offset");
                console.error("Could not delete the prediction:", error);
            });
    };

    listElement.addEventListener("pointerup", finishGesture);
    listElement.addEventListener("pointercancel", event => {
        if (!activeGesture || event.pointerId !== activeGesture.pointerId) {
            return;
        }

        activeGesture.row.classList.remove("is-swiping");
        if (activeGesture.row.classList.contains("swipe-open")) {
            activeGesture.row.querySelector(".prediction-item").style.setProperty("--swipe-offset", "-88px");
        } else {
            activeGesture.row.querySelector(".prediction-item").style.removeProperty("--swipe-offset");
        }
        activeGesture = null;
    });
}
