/*
 * LandingPagePLM — Smooth Trail Cursor
 * Vanilla JS. Desktop fine-pointer only; gracefully disabled for touch,
 * reduced-motion preferences, and browsers without requestAnimationFrame.
 */
(() => {
    "use strict";

    const canUseCustomCursor =
        window.matchMedia &&
        window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
        typeof window.requestAnimationFrame === "function";

    if (!canUseCustomCursor) return;

    // Avoid duplicate initialization if this script is accidentally included twice.
    if (document.querySelector(".plm-cursor")) return;

    document.documentElement.classList.add("plm-custom-cursor");

    const trailCount = 6;
    const trail = [];
    const cursor = document.createElement("div");
    cursor.className = "plm-cursor";
    cursor.setAttribute("aria-hidden", "true");

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < trailCount; i += 1) {
        const dot = document.createElement("div");
        dot.className = "plm-cursor-trail";
        dot.setAttribute("aria-hidden", "true");
        fragment.appendChild(dot);

        trail.push({
            element: dot,
            x: -100,
            y: -100,
            lag: 0.34 + (i * 0.075)
        });
    }

    document.body.appendChild(fragment);
    document.body.appendChild(cursor);

    let mouseX = -100;
    let mouseY = -100;
    let visible = false;
    let frameRequested = false;

    const interactiveSelector = [
        "a",
        "button",
        "input",
        "textarea",
        "select",
        "label",
        "[role='button']",
        "[tabindex]:not([tabindex='-1'])"
    ].join(",");

    function setVisible(nextVisible) {
        visible = nextVisible;
        cursor.classList.toggle("is-visible", visible);
        cursor.classList.toggle("is-hidden", !visible);

        trail.forEach(({ element }) => {
            element.classList.toggle("is-visible", visible);
            element.classList.toggle("is-hidden", !visible);
        });
    }

    function render() {
        frameRequested = false;

        cursor.style.transform =
            `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%)`;

        let targetX = mouseX;
        let targetY = mouseY;

        let hasPendingMotion = false;

        trail.forEach((item) => {
            item.x += (targetX - item.x) * item.lag;
            item.y += (targetY - item.y) * item.lag;

            item.element.style.transform =
                `translate3d(${item.x}px, ${item.y}px, 0) translate(-50%, -50%)`;

            if (Math.abs(targetX - item.x) > 0.15 || Math.abs(targetY - item.y) > 0.15) {
                hasPendingMotion = true;
            }

            targetX = item.x;
            targetY = item.y;
        });

        // Keep animating until the tail catches up, even after the mouse stops.
        if (hasPendingMotion) requestRender();
    }

    function requestRender() {
        if (frameRequested) return;
        frameRequested = true;
        window.requestAnimationFrame(render);
    }

    document.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;

        mouseX = event.clientX;
        mouseY = event.clientY;

        if (!visible) setVisible(true);
        requestRender();

        const target = event.target instanceof Element
            ? event.target.closest(interactiveSelector)
            : null;

        cursor.classList.toggle("is-hovering", Boolean(target));
    }, { passive: true });

    document.addEventListener("pointerdown", () => {
        cursor.classList.add("is-pressed");
    }, { passive: true });

    document.addEventListener("pointerup", () => {
        cursor.classList.remove("is-pressed");
    }, { passive: true });

    document.addEventListener("pointerover", (event) => {
        if (event.pointerType && event.pointerType !== "mouse" && event.pointerType !== "pen") return;
        if (event.target === document.documentElement) setVisible(false);
    });

    document.addEventListener("mouseleave", () => setVisible(false));
    document.addEventListener("mouseenter", () => {
        if (mouseX >= 0 && mouseY >= 0) setVisible(true);
    });

    // Keep native cursor visible when the page loses focus.
    window.addEventListener("blur", () => setVisible(false));
    window.addEventListener("focus", () => {
        if (mouseX >= 0 && mouseY >= 0) setVisible(true);
    });
})();
