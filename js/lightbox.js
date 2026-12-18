(function () {
    const lightbox = document.getElementById("imageLightbox");
    const lightboxImage = document.getElementById("lightboxImage");
    const lightboxCaption = document.getElementById("lightboxCaption");

    if (!lightbox || !lightboxImage) return;

    const closeLightbox = document.getElementById("lightboxClose");
    const prevLightbox = document.getElementById("lightboxPrev");
    const nextLightbox = document.getElementById("lightboxNext");

    const zoomInButton = document.getElementById("lightboxZoomIn");
    const zoomOutButton = document.getElementById("lightboxZoomOut");
    const zoomResetButton = document.getElementById("lightboxZoomReset");

    let activeImages = [];
    let currentImageIndex = 0;

    let lightboxScale = 1;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let imageOffsetX = 0;
    let imageOffsetY = 0;
    let startOffsetX = 0;
    let startOffsetY = 0;

    const MIN_ZOOM = 1;
    const MAX_ZOOM = 6;
    const ZOOM_STEP = 0.5;

    // ================= ZOOM =================

    function limitImagePosition() {
        const rect = lightboxImage.getBoundingClientRect();
        const maxX = Math.max(0, (rect.width - window.innerWidth) / 2);
        const maxY = Math.max(0, (rect.height - window.innerHeight) / 2);

        imageOffsetX = Math.max(-maxX, Math.min(maxX, imageOffsetX));
        imageOffsetY = Math.max(-maxY, Math.min(maxY, imageOffsetY));
    }

    function updateImageTransform() {
        limitImagePosition();
        lightboxImage.style.transform =
            `translate(${imageOffsetX}px, ${imageOffsetY}px) scale(${lightboxScale})`;
        lightboxImage.classList.toggle("zoomed", lightboxScale > 1);
    }

    function zoomIn() {
        lightboxScale = Math.min(lightboxScale + ZOOM_STEP, MAX_ZOOM);
        updateImageTransform();
    }

    function zoomOut() {
        lightboxScale = Math.max(lightboxScale - ZOOM_STEP, MIN_ZOOM);
        if (lightboxScale === MIN_ZOOM) {
            imageOffsetX = 0;
            imageOffsetY = 0;
        }
        updateImageTransform();
    }

    function resetZoom() {
        lightboxScale = 1;
        imageOffsetX = 0;
        imageOffsetY = 0;
        lightboxImage.style.transformOrigin = "center center";
        updateImageTransform();
    }

    zoomInButton?.addEventListener("click", zoomIn);
    zoomOutButton?.addEventListener("click", zoomOut);
    zoomResetButton?.addEventListener("click", resetZoom);

    lightboxImage.addEventListener("wheel", event => {
        event.preventDefault();
        if (event.deltaY < 0) {
            zoomIn();
        } else {
            zoomOut();
        }
    }, { passive: false });

    // ================= MOUSE DRAG =================

    lightboxImage.addEventListener("mousedown", event => {
        if (lightboxScale <= 1) return;
        event.preventDefault();
        isDragging = true;
        dragStartX = event.clientX;
        dragStartY = event.clientY;
        startOffsetX = imageOffsetX;
        startOffsetY = imageOffsetY;
        lightboxImage.style.cursor = "grabbing";
    });

    document.addEventListener("mousemove", event => {
        if (!isDragging) return;
        imageOffsetX = startOffsetX + (event.clientX - dragStartX);
        imageOffsetY = startOffsetY + (event.clientY - dragStartY);
        updateImageTransform();
    });

    document.addEventListener("mouseup", () => {
        if (!isDragging) return;
        isDragging = false;
        lightboxImage.style.cursor = lightboxScale > 1 ? "grab" : "default";
    });

    // ================= BUKA / TUTUP / NAVIGASI =================

    function showLightboxImage() {
        const image = activeImages[currentImageIndex];
        if (!image) return;

        lightboxImage.src = image.currentSrc || image.src;
        lightboxImage.alt = image.alt || "";
        if (lightboxCaption) {
            lightboxCaption.textContent = image.alt || "";
        }
        resetZoom();
    }

    function openLightbox(images, index) {
        if (!images.length) return;

        activeImages = images;
        currentImageIndex = index;

        const showNavigation = activeImages.length > 1;
        if (prevLightbox) prevLightbox.style.display = showNavigation ? "flex" : "none";
        if (nextLightbox) nextLightbox.style.display = showNavigation ? "flex" : "none";

        showLightboxImage();
        lightbox.classList.add("active");
        document.body.style.overflow = "hidden";
    }

    function closeImageLightbox() {
        lightbox.classList.remove("active");
        document.body.style.overflow = "";
        resetZoom();
    }

    function nextImage() {
        if (!activeImages.length) return;
        currentImageIndex = (currentImageIndex + 1) % activeImages.length;
        showLightboxImage();
    }

    function prevImage() {
        if (!activeImages.length) return;
        currentImageIndex =
            (currentImageIndex - 1 + activeImages.length) % activeImages.length;
        showLightboxImage();
    }

    closeLightbox?.addEventListener("click", closeImageLightbox);
    nextLightbox?.addEventListener("click", nextImage);
    prevLightbox?.addEventListener("click", prevImage);

    lightbox.addEventListener("click", event => {
        if (event.target === lightbox) closeImageLightbox();
    });

    document.addEventListener("keydown", event => {
        if (!lightbox.classList.contains("active")) return;
        if (event.key === "Escape") closeImageLightbox();
        if (event.key === "ArrowRight") nextImage();
        if (event.key === "ArrowLeft") prevImage();
    });

    // ================= DETEKSI KLIK GAMBAR =================

    const sliderSelector = [
        ".visi-image-slider",
        ".content-image-slider",
        ".impact-image-slider",
        ".onestory-image-slider",
        ".obt-image-slider",
        ".scripture-image-slider",
        ".studies-image-slider",
        ".missionary-image-slider"
    ].join(", ");

    document.addEventListener("click", event => {
        const image = event.target.closest("img");
        if (!image) return;
        if (image.closest("#imageLightbox")) return;
        if (image.closest(
            "header, nav, footer, .logo, .social-icons, .news-sidebar, .testimony, .card-container, [data-no-lightbox]"
        )) return;

        const map = image.closest(".peta-jangkauan");
        if (map) {
            openLightbox([image], 0);
            return;
        }

        const article = image.closest(".news-article");
        if (article) {
            const articleImages = Array.from(
                article.querySelectorAll(".article-hero-image img, .article-image img")
            );
            const index = articleImages.indexOf(image);
            if (index !== -1) openLightbox(articleImages, index);
            return;
        }

        const slider = image.closest(sliderSelector);
        if (slider) {
            const images = Array.from(slider.querySelectorAll("img"));
            const index = images.indexOf(image);
            if (index !== -1) openLightbox(images, index);
            return;
        }

        openLightbox([image], 0);
    });

    // ================= SENTUHAN =================

    let touchStartX = 0;
    let touchStartY = 0;
    let initialPinchDistance = 0;
    let initialPinchScale = 1;
    let touchGesture = null;
    let lastTapTime = 0;
    let lastTapX = 0;
    let lastTapY = 0;
    let touchStartTime = 0;
    const closeSwipeThreshold = 100;

    function getPinchDistance(touch1, touch2) {
        const dx = touch2.clientX - touch1.clientX;
        const dy = touch2.clientY - touch1.clientY;
        return Math.sqrt(dx * dx + dy * dy);
    }

    lightboxImage.addEventListener("touchstart", event => {
        if (event.touches.length === 2) {
            touchGesture = "pinch";
            initialPinchDistance = getPinchDistance(event.touches[0], event.touches[1]);
            initialPinchScale = lightboxScale;
        } else if (event.touches.length === 1) {
            touchStartX = event.touches[0].clientX;
            touchStartY = event.touches[0].clientY;
            touchStartTime = Date.now();
            startOffsetX = imageOffsetX;
            startOffsetY = imageOffsetY;
            touchGesture = lightboxScale > 1 ? "pan" : "swipe";
        }
    }, { passive: true });

    lightboxImage.addEventListener("touchmove", event => {
        if (touchGesture === "pinch" && event.touches.length === 2) {
            event.preventDefault();
            const currentDistance = getPinchDistance(event.touches[0], event.touches[1]);
            if (initialPinchDistance === 0) return;

            lightboxScale = Math.min(
                MAX_ZOOM,
                Math.max(MIN_ZOOM, initialPinchScale * (currentDistance / initialPinchDistance))
            );
            if (lightboxScale === MIN_ZOOM) {
                imageOffsetX = 0;
                imageOffsetY = 0;
            }
            updateImageTransform();
        } else if (touchGesture === "pan" && event.touches.length === 1 && lightboxScale > 1) {
            event.preventDefault();
            imageOffsetX = startOffsetX + (event.touches[0].clientX - touchStartX);
            imageOffsetY = startOffsetY + (event.touches[0].clientY - touchStartY);
            updateImageTransform();
        }
    }, { passive: false });

    lightboxImage.addEventListener("touchend", event => {
        if (touchGesture === "pinch") {
            if (event.touches.length === 0) {
                touchGesture = null;
                initialPinchDistance = 0;
            }
            return;
        }

        if (event.changedTouches.length === 1) {
            const touch = event.changedTouches[0];
            const now = Date.now();
            const differenceX = touch.clientX - touchStartX;
            const differenceY = touch.clientY - touchStartY;
            const movementX = Math.abs(differenceX);
            const movementY = Math.abs(differenceY);

            const isTap = now - touchStartTime < 250 && movementX < 15 && movementY < 15;
            let isDoubleTap = false;

            if (isTap) {
                const tapDistance = Math.sqrt(
                    Math.pow(touch.clientX - lastTapX, 2) +
                    Math.pow(touch.clientY - lastTapY, 2)
                );

                if (now - lastTapTime < 300 && tapDistance < 30) {
                    isDoubleTap = true;
                    lastTapTime = 0;
                    if (lightboxScale > 1) {
                        resetZoom();
                    } else {
                        lightboxScale = Math.min(2, MAX_ZOOM);
                        updateImageTransform();
                    }
                } else {
                    lastTapTime = now;
                    lastTapX = touch.clientX;
                    lastTapY = touch.clientY;
                }
            } else {
                lastTapTime = 0;
            }

            if (!isDoubleTap && touchGesture === "swipe" && lightboxScale <= 1 &&
                differenceY > closeSwipeThreshold && movementY > movementX) {
                closeImageLightbox();
                lastTapTime = 0;
                touchGesture = null;
                return;
            }

            if (!isDoubleTap && touchGesture === "swipe" && lightboxScale <= 1 &&
                movementX > 50 && movementX > movementY) {
                if (differenceX < 0) {
                    nextImage();
                } else {
                    prevImage();
                }
            }
        }

        if (event.touches.length === 0) {
            touchGesture = null;
        }
    }, { passive: true });

    lightboxImage.addEventListener("touchcancel", () => {
        touchGesture = null;
        initialPinchDistance = 0;
    });
})();