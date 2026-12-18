// Tombol "Lihat Selengkapnya"
function toggleText(id, button) {
    const text = document.getElementById(id);
    if (!text) return;

    text.classList.toggle("expanded");
    button.textContent = text.classList.contains("expanded")
        ? "Baca Lebih Sedikit"
        : "Lihat Selengkapnya...";
}

// Filter kategori berita
(function () {
    const categoryButtons = document.querySelectorAll(".category-btn");
    const newsGrid = document.querySelector("#newsGrid");
    const newsCards = document.querySelectorAll("#newsGrid .news-card");

    if (!categoryButtons.length || !newsGrid) return;

    categoryButtons.forEach(button => {
        button.addEventListener("click", () => {
            const selectedCategory = button.dataset.category;

            newsGrid.className = "news-grid";
            if (selectedCategory !== "semua") {
                newsGrid.classList.add(`category-${selectedCategory}`);
            }

            categoryButtons.forEach(btn => btn.classList.remove("active"));
            button.classList.add("active");

            newsCards.forEach(card => {
                const cocok =
                    selectedCategory === "semua" ||
                    card.dataset.category === selectedCategory;
                card.classList.toggle("hidden", !cocok);
            });
        });
    });
})();