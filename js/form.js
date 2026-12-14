// form pendaftaran
const applicationForm = document.getElementById("serviceApplicationForm");
const applicationStatus = document.getElementById("applicationStatus");

if (applicationForm) {
    applicationForm.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!applicationForm.reportValidity()) return;

        applicationStatus.textContent =
            "Formulir berhasil divalidasi. Silahkan hubungkan formulir dengan layanan pengiriman data YMP3";
    });
}

if (commentForm) {
    commentForm.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!commentForm.reportValidity()) return;

        commentStatus.textContent =
            "Komentar berhasil divalidasi. Formulir belum terhubung dengan sistem pengiriman YMP3";
    });
}

// ==========================================
// DONATION FORM
// ==========================================

const donationForm = document.getElementById("donationForm");
const formStatus = document.getElementById("formStatus");
const proofOfTransfer = document.getElementById("proofOfTransfer");
const submitButton = donationForm?.querySelector("submit-button");

// ==========================================
// VALIDASI BUKTI TRANSFER
// ==========================================

function validateProofFile() {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "application/pdf"
    ];

    const maxFileSize = 5 * 1024 * 1024; // 5 MB
    const file = proofOfTransfer.files[0];

    if (!file) {
        return "Silakan unggah bukti transfer terlebih dahulu.";
    }

    if (!allowedTypes.includes(file.type)) {
        return "Format file tidak didukung. Gunakan JPG, PNG, atau PDF.";
    }

    if (file.size > maxFileSize) {
        return "Ukuran file terlalu besar. Maksimal 5 MB.";
    }

    return "";
}

// ==========================================
// VALIDASI FILE SAAT DIPILIH
// ==========================================

if (donationForm && proofOfTransfer) {
    proofOfTransfer.addEventListener("change", () => {

        const errorMessage = validateProofFile();

        if (errorMessage) {
            formStatus.textContent = errorMessage;
            proofOfTransfer.value = "";
            return;
        }

        formStatus.textContent =
            "File berhasil dipilih dan memenuhi ketentuan.";
    });
}

// ==========================================
// VALIDASI DATA DONATUR
// ==========================================

function validateDonorData() {

    const firstName = donationForm.elements.namedItem("firstName");
    const lastName = donationForm.elements.namedItem("lastName");
    const email = donationForm.elements.namedItem("email");
    const address = donationForm.elements.namedItem("address");

    const donationPurpose = donationForm.elements.namedItem("donationPurpose");
    const donationCommitment = donationForm.elements.namedItem("donationCommitment");

    // Periksa nama depan
    if (!firstName.value.trim()) {
        return "Nama depan wajib diisi.";
    }

    // Periksa email
    if (!email.value.trim()) {
        return "Alamat email wajib diisi.";
    }

    if (!email.checkValidity()) {
        return "Format alamat email tidak valid.";
    }

    // Periksa alamat
    if (!address.value.trim()) {
        return "Alamat lengkap wajib diisi.";
    }

    // Periksa tujuan donasi
    const allowedPurposes = [
        "penerjemahan",
        "pendidikan",
        "pendukung",
        "kebutuhan-terbesar"
    ];

    if (!allowedPurposes.includes(donationPurpose.value)) {
        return "Silakan pilih tujuan donasi yang tersedia.";
    }

    // Periksa komitmen donasi
    const allowedCommitments = [
        "bulanan",
        "tiga-bulan",
        "tahunan",
        "sekali-kirim"
    ];

    if (!allowedCommitments.includes(donationCommitment.value)) {
        return "Silakan pilih komitmen donasi yang tersedia.";
    }

    return "";
}

// ==========================================
// PROSES FORM DONASI
// ==========================================

if (donationForm) {
    donationForm.addEventListener("submit", (event) => {

        event.preventDefault();

        if (!donationForm.reportValidity()) return;

        // Validasi data donatur
        const donorError = validateDonorData();

        if (donorError) {
            formStatus.textContent = donorError;
            return;
        }

        // Validasi bukti transfer
        const fileError = validateProofFile();

        if (fileError) {
            formStatus.textContent = fileError;
            return;
        }

        // Validasi nomor telepon
        const phoneNumber = window.YMP3Phone?.getFullPhoneNumber();

        if (!phoneNumber) {
            formStatus.textContent =
                "Nomor telepon tidak valid. Periksa kembali nomor dan negara yang dipilih.";
            return;
        }

        formStatus.textContent =
            "Semua data formulir berhasil divalidasi";
    });
}