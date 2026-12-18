(function () {
    const flyerSlider = document.querySelector(".flyer-slider");
    if (!flyerSlider) return;

    const track = flyerSlider.querySelector(".flyer-track");
    const prevButton = document.querySelector(".flyer-prev");
    const nextButton = document.querySelector(".flyer-next");
    const dotsContainer = document.querySelector(".flyer-dots");

    if (!track || !prevButton || !nextButton || !dotsContainer) return;

    const cards = [...track.querySelectorAll(".flyer-card")];

    let currentIndex = 0;
    let maxIndex = 0;
    let cardStep = 0;
    let maxScroll = 0;

    function updateFlyerControls() {
        prevButton.disabled = currentIndex === 0;
        nextButton.disabled = currentIndex >= maxIndex;

        dotsContainer.querySelectorAll("button").forEach((dot, index) => {
            dot.classList.toggle("active", index === currentIndex);
            dot.setAttribute("aria-current", index === currentIndex ? "true" : "false");
        });

        const hasOverflow = maxIndex > 0;
        prevButton.hidden = !hasOverflow;
        nextButton.hidden = !hasOverflow;
        dotsContainer.hidden = !hasOverflow;
    }

    function updateFlyerSlider() {
        if (!cards.length || !flyerSlider.clientWidth) return;

        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        cardStep = cards[0].offsetWidth + gap;
        maxScroll = Math.max(0, track.scrollWidth - flyerSlider.clientWidth);
        maxIndex = Math.max(0, Math.ceil(maxScroll / cardStep));
        currentIndex = Math.min(currentIndex, maxIndex);

        track.style.transform =
            `translateX(-${Math.min(currentIndex * cardStep, maxScroll)}px)`;

        updateFlyerControls();
    }

    function createFlyerDots() {
        dotsContainer.innerHTML = "";

        for (let i = 0; i <= maxIndex; i++) {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.setAttribute("aria-label", `Tampilkan posisi flyer ${i + 1}`);
            dot.addEventListener("click", () => {
                currentIndex = i;
                updateFlyerSlider();
            });
            dotsContainer.appendChild(dot);
        }

        updateFlyerControls();
    }

    function initializeFlyerSlider() {
        updateFlyerSlider();
        createFlyerDots();
        updateFlyerSlider();
    }

    prevButton.addEventListener("click", () => {
        if (currentIndex > 0) {
            currentIndex--;
            updateFlyerSlider();
        }
    });

    nextButton.addEventListener("click", () => {
        if (currentIndex < maxIndex) {
            currentIndex++;
            updateFlyerSlider();
        }
    });

    window.addEventListener("resize", initializeFlyerSlider);

    if ("ResizeObserver" in window) {
        new ResizeObserver(initializeFlyerSlider).observe(flyerSlider);
    }

    initializeFlyerSlider();
})();