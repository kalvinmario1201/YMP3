(function () {
    const facebookShare = document.querySelector('[aria-label="Bagikan ke Facebook"]');
    const copyLinkButton = document.querySelector('[aria-label="Salin tautan"]');
    const printButton = document.querySelector('[aria-label="Cetak artikel"]');

    if (facebookShare) {
        facebookShare.addEventListener("click", () => {
            const articleURL = encodeURIComponent(window.location.href);
            window.open(
                `https://www.facebook.com/sharer/sharer.php?u=${articleURL}`,
                "_blank",
                "width=1000,height=500"
            );
        });
    }

    if (copyLinkButton) {
        copyLinkButton.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(window.location.href);
                alert("Tautan artikel berhasil disalin!");
            } catch (error) {
                alert("Tidak dapat menyalin tautan. Silakan salin secara manual.");
            }
        });
    }

    if (printButton) {
        printButton.addEventListener("click", () => window.print());
    }
})();