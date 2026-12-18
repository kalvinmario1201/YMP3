// Menu navigasi
const menuToggle = document.querySelector(".menu-toggle");
const rightNavbar = document.querySelector(".right-navbar");
const navLinks = document.querySelectorAll(".right-navbar a");

if (menuToggle && rightNavbar) {
    menuToggle.addEventListener("click", () => {
        rightNavbar.classList.toggle("active");
    });

    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            rightNavbar.classList.remove("active");
        });
    });
}

// Tombol kembali ke atas
const backToTop = document.getElementById("backToTop");

if (backToTop) {
    window.addEventListener("scroll", () => {
        backToTop.classList.toggle("show", window.scrollY > 300);
    });

    backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

// Animasi reveal saat elemen masuk layar
const reveals = document.querySelectorAll(".reveal");

if (reveals.length) {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("active");
                observer.unobserve(entry.target);
            }
        });
    });

    reveals.forEach(el => observer.observe(el));
}

// Search box
const searchToggle = document.querySelector(".search-toggle");
const searchBox = document.querySelector(".search-box");
const searchContainer = document.querySelector(".search-container");
const searchClose = document.querySelector(".search-close");

if (searchToggle && searchBox && searchContainer && searchClose) {
    searchToggle.addEventListener("click", () => {
        searchContainer.classList.add("active");
        searchBox.classList.add("active");
    });

    searchClose.addEventListener("click", () => {
        searchContainer.classList.remove("active");
        searchBox.classList.remove("active");
    });
}