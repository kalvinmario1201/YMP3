function setupSlider(container) {
    if (!container) return;

    const images = container.querySelectorAll("img");
    const slides = container.querySelector(".slide");
    const prevButton = container.querySelector(".prev-button");
    const nextButton = container.querySelector(".next-button");
    const dots = container.querySelectorAll(".dot");

    if (!slides || images.length === 0) return;

    let currentSlide = 0;
    let autoSlide;
    let resumeTimeout;

    function showSlide(index) {
        if (index >= images.length) {
            currentSlide = 0;
        } else if (index < 0) {
            currentSlide = images.length - 1;
        } else {
            currentSlide = index;
        }

        slides.style.transform = `translateX(-${currentSlide * 100}%)`;

        dots.forEach(dot => dot.classList.remove("active"));
        if (dots[currentSlide]) {
            dots[currentSlide].classList.add("active");
        }
    }

    function nextSlide() {
        showSlide(currentSlide + 1);
    }

    function prevSlide() {
        showSlide(currentSlide - 1);
    }

    function startAutoSlide() {
        clearInterval(autoSlide);
        if (images.length <= 1) return;
        autoSlide = setInterval(nextSlide, 5000);
    }

    function pauseAutoSlide() {
        clearInterval(autoSlide);
    }

    function resumeAutoSlide() {
        clearTimeout(resumeTimeout);
        if (images.length <= 1) return;
        resumeTimeout = setTimeout(startAutoSlide, 3000);
    }

    function handleInteraction() {
        pauseAutoSlide();
        resumeAutoSlide();
    }

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            pauseAutoSlide();
            clearTimeout(resumeTimeout);
        } else {
            startAutoSlide();
        }
    });

    if (nextButton) {
        nextButton.addEventListener("click", () => {
            nextSlide();
            handleInteraction();
        });
    }

    if (prevButton) {
        prevButton.addEventListener("click", () => {
            prevSlide();
            handleInteraction();
        });
    }

    container.addEventListener("keydown", event => {
        if (event.key === "ArrowRight") {
            event.preventDefault();
            nextSlide();
            handleInteraction();
        }
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            prevSlide();
            handleInteraction();
        }
    });

    dots.forEach((dot, index) => {
        dot.addEventListener("click", () => {
            showSlide(index);
            handleInteraction();
        });
    });

    let touchStartX = 0;
    let touchStartY = 0;

    container.addEventListener("touchstart", event => {
        touchStartX = event.changedTouches[0].clientX;
        touchStartY = event.changedTouches[0].clientY;
        pauseAutoSlide();
        clearTimeout(resumeTimeout);
    }, { passive: true });

    container.addEventListener("touchend", event => {
        const differenceX = touchStartX - event.changedTouches[0].clientX;
        const differenceY = touchStartY - event.changedTouches[0].clientY;

        if (Math.abs(differenceX) > 50 && Math.abs(differenceX) > Math.abs(differenceY)) {
            if (differenceX > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
        }

        resumeAutoSlide();
    }, { passive: true });

    container.addEventListener("mouseenter", () => {
        pauseAutoSlide();
        clearTimeout(resumeTimeout);
    });

    container.addEventListener("mouseleave", startAutoSlide);

    showSlide(0);
    startAutoSlide();
}

// Semua slider gambar di situs
[
    ".visi-image-slider",
    ".content-image-slider",
    ".impact-image-slider",
    ".onestory-image-slider",
    ".obt-image-slider",
    ".scripture-image-slider",
    ".studies-image-slider",
    ".missionary-image-slider"
].forEach(selector => {
    setupSlider(document.querySelector(selector));
});