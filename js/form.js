// ==========================================
// KONFIGURASI - GANTI DENGAN MILIK KAMU
// ==========================================
const SUPABASE_URL = "https://dihaotqebwcsatxenzfr.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_jjvNSp8t0RdnWvw6JHkC6A_z4vhUsEM";
const SUBMIT_URL = `${SUPABASE_URL}/functions/v1/submit-donation`;

// form pendaftaran
const applicationForm = document.getElementById("serviceApplicationForm");
const applicationStatus = document.getElementById("applicationStatus");

if (applicationForm) {
    applicationForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!applicationForm.reportValidity()) return;

        const submitBtn = applicationForm.querySelector(".application-submit");

        const phoneNumber = window.YMP3Phone?.getFullPhoneNumber();
        if (!phoneNumber) {
            applicationStatus.textContent = "Nomor WhatsApp tidak valid. Periksa kembali nomor dan negara yang dipilih.";
            return;
        }

        const payload = {
            name: document.getElementById("applicantName").value.trim(),
            email: document.getElementById("applicantEmail").value.trim(),
            phone: phoneNumber,
            interest: document.getElementById("serviceInterest").value,
            message: document.getElementById("applicantMessage").value.trim(),
            consent: document.getElementById("applicationConsent").checked,
        };

        if (!payload.message) {
            applicationStatus.textContent = "Ceritakan minat Anda wajib diisi.";
            return;
        }

        submitBtn.disabled = true;
        applicationStatus.textContent = "Mengirim...";

        try {
            const res = await fetch(`${SUPABASE_URL}/functions/v1/submit-service-application`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "apikey": SUPABASE_PUBLISHABLE_KEY,
                    "Authorization": `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
                },
                body: JSON.stringify(payload),
            });

            const result = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(result.error || "Gagal mengirim formulir.");

            applicationStatus.textContent = "Formulir Berhasil Dikirim";
            applicationForm.reset();
        } catch (err) {
            applicationStatus.textContent = err.message;
        } finally {
            submitBtn.disabled = false;
        }
    });
}

// ==========================================
// DONATION FORM
// ==========================================
const donationForm = document.getElementById("donationForm");
const formStatus = document.getElementById("formStatus");
const proofOfTransfer = document.getElementById("proofOfTransfer");
// PERBAIKAN: selector sebelumnya "submit-button" tidak ketemu
const submitButton = donationForm?.querySelector('button[type="submit"]');

// Simpan key per pengisian form, jangan diganti saat retry
let currentIdempotencyKey = null;
function getIdempotencyKey() {
  if (!currentIdempotencyKey) {
    currentIdempotencyKey = crypto.randomUUID(); // UUID v4
  }
  return currentIdempotencyKey;
}
// Kalau user ubah isi form secara signifikan, reset key-nya
// Biar tidak dianggap duplikat padahal isinya beda
donationForm?.addEventListener("input", () => {
  // Jangan reset saat user hanya ketik, reset manual saja lewat tombol reset
});

// ==========================================
// VALIDASI BUKTI TRANSFER - DISESUAIKAN DENGAN BACKEND
// ==========================================
function validateProofFile() {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/heic",
        "image/heif",
        "application/pdf"
    ];
    const maxFileSize = 5 * 1024 * 1024;
    const file = proofOfTransfer.files[0];
    if (!file) return "Silakan unggah bukti transfer terlebih dahulu.";
    if (!allowedTypes.includes(file.type)) {
        return "Format file tidak didukung. Gunakan JPG, PNG, WebP, HEIC, HEIF, atau PDF.";
    }
    if (file.size > maxFileSize) return "Ukuran file terlalu besar. Maksimal 5 MB.";
    return "";
}

if (donationForm && proofOfTransfer) {
    proofOfTransfer.addEventListener("change", () => {
        const errorMessage = validateProofFile();
        if (errorMessage) {
            formStatus.textContent = errorMessage;
            proofOfTransfer.value = "";
            return;
        }
        formStatus.textContent = "File berhasil dimuat.";
    });
}

// ==========================================
// VALIDASI DATA DONATUR
// ==========================================
function validateDonorData() {
    const firstName = donationForm.elements.namedItem("firstName");
    const email = donationForm.elements.namedItem("email");
    const address = donationForm.elements.namedItem("address");
    const donationPurpose = donationForm.elements.namedItem("donationPurpose");
    const donationCommitment = donationForm.elements.namedItem("donationCommitment");

    if (!firstName.value.trim()) return "Nama depan wajib diisi.";
    if (!email.value.trim()) return "Alamat email wajib diisi.";
    if (!email.checkValidity()) return "Format alamat email tidak valid.";
    if (!address.value.trim()) return "Alamat lengkap wajib diisi.";

    const allowedPurposes = ["penerjemahan", "pendidikan", "pendukung", "kebutuhan-terbesar"];
    if (!allowedPurposes.includes(donationPurpose.value)) return "Silakan pilih tujuan donasi yang tersedia.";

    const allowedCommitments = ["bulanan", "tiga-bulan", "tahunan", "sekali-kirim"];
    if (!allowedCommitments.includes(donationCommitment.value)) return "Silakan pilih komitmen donasi yang tersedia.";
    return "";
}

// ==========================================
// PROSES FORM DONASI - SEKARANG BENAR-BENAR KIRIM
// ==========================================
if (donationForm) {
    donationForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!donationForm.reportValidity()) return;

        const donorError = validateDonorData();
        if (donorError) { formStatus.textContent = donorError; return; }

        const fileError = validateProofFile();
        if (fileError) { formStatus.textContent = fileError; return; }

        const phoneNumber = window.YMP3Phone?.getFullPhoneNumber();
        if (!phoneNumber) {
            formStatus.textContent = "Nomor telepon tidak valid. Periksa kembali nomor dan negara yang dipilih.";
            return;
        }

        // Kunci tombol biar tidak double-click
        if (submitButton) { submitButton.disabled = true; submitButton.textContent = "Mengirim..."; }
        formStatus.textContent = "Mengirim donasi, mohon tunggu...";

        try {
            const formData = new FormData();
            formData.append("firstName", donationForm.elements.namedItem("firstName").value.trim());
            formData.append("lastName", donationForm.elements.namedItem("lastName")?.value.trim() || "");
            formData.append("email", donationForm.elements.namedItem("email").value.trim());
            formData.append("address", donationForm.elements.namedItem("address").value.trim());
            formData.append("phone", phoneNumber);
            formData.append("donationPurpose", donationForm.elements.namedItem("donationPurpose").value);
            formData.append("donationCommitment", donationForm.elements.namedItem("donationCommitment").value);
            // Kalau ada field comment di HTML kamu, ini akan kekirim. Kalau tidak ada, jadi string kosong.
            formData.append("comment", donationForm.elements.namedItem("donationComment")?.value?.trim() || "");
            formData.append("proofOfTransfer", proofOfTransfer.files[0]);
            // PENTING: key yang sama dipakai saat retry
            formData.append("idempotencyKey", getIdempotencyKey());

            const res = await fetch(SUBMIT_URL, {
                method: "POST",
                headers: { "apikey": SUPABASE_PUBLISHABLE_KEY, "Authorization": `Bearer ${SUPABASE_PUBLISHABLE_KEY}` },
                body: formData,
            });

            const result = await res.json().catch(() => ({}));

            if (res.status === 409 && result.retry) {
                // Masih diproses worker lain / request sebelumnya, coba lagi sekali setelah 2 detik
                formStatus.textContent = "Permintaan sedang diproses, mencoba lagi...";
                await new Promise(r => setTimeout(r, 2000));
                // Panggil ulang submit dengan key yang sama - cara paling gampang: biarkan user klik lagi
                // Kita buka tombol lagi biar user bisa klik kirim sekali lagi
                if (submitButton) { submitButton.disabled = false; submitButton.textContent = "Kirim Donasi"; }
                return;
            }

            if (!res.ok) {
                throw new Error(result.error || "Gagal mengirim donasi.");
            }

            formStatus.textContent = result.alreadyProcessed
                ? "Donasi ini sudah pernah dikirim sebelumnya. Terima kasih!"
                : "Formulir Donasi Berhasil Dikirim. Terima Kasih Atas Dukungan Anda. Tuhan Yesus Memberkati.";
            // Sukses -> reset key, biar donasi berikutnya dianggap donasi baru
            currentIdempotencyKey = null;
            donationForm.reset();
            if (window.YMP3Phone?.reset) window.YMP3Phone.reset();

        } catch (err) {
            console.error(err);
            // JANGAN reset key di sini, biar kalau user klik Kirim lagi, backend tahu ini retry, bukan donasi baru
            formStatus.textContent = err.message || "Terjadi kesalahan. Silakan klik Kirim lagi.";
        } finally {
            if (submitButton) { submitButton.disabled = false; submitButton.textContent = "Kirim Donasi"; }
        }
    });

    // Kalau user tekan tombol Reset di form, reset juga key-nya
    donationForm.addEventListener("reset", () => { currentIdempotencyKey = null; });
}

// ==========================================
// FORM BERLANGGANAN SURAT DOA
// ==========================================
const prayerForm = document.getElementById("prayerForm");
const prayerStatus = document.getElementById("prayerStatus");

if (prayerForm) {
    prayerForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!prayerForm.reportValidity()) return;

        const submitBtn = prayerForm.querySelector(".prayer-submit");
        const rawWhatsapp = document.getElementById("prayerPhone").value.trim();

        // WhatsApp opsional: kosong boleh, diisi harus valid
        let whatsapp = null;
        if (rawWhatsapp) {
            whatsapp = window.YMP3PrayerPhone?.getFullPhoneNumber();
            if (!whatsapp) {
                prayerStatus.textContent = "Nomor WhatsApp tidak valid. Periksa kembali nomor dan negara yang dipilih.";
                return;
            }
        }

        const payload = {
            name: document.getElementById("prayerName").value.trim(),
            email: document.getElementById("prayerEmail").value.trim(),
            whatsapp,
            consent: document.getElementById("prayerConsent").checked,
        };

        submitBtn.disabled = true;
        prayerStatus.textContent = "Mengirim...";

        try {
            const res = await fetch(`${SUPABASE_URL}/functions/v1/submit-prayer-subscription`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "apikey": SUPABASE_PUBLISHABLE_KEY,
                    "Authorization": `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
                },
                body: JSON.stringify(payload),
            });

            const result = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(result.error || "Gagal mengirim formulir.");

            prayerStatus.textContent = result.alreadySubscribed
                ? "Email ini sudah terdaftar sebagai Mitra Doa YMP3. Terima kasih!"
                : "Terima kasih! Anda berhasil berlangganan surat doa YMP3.";

            prayerForm.reset();
            if (window.YMP3PrayerPhone?.reset) window.YMP3PrayerPhone.reset();
        } catch (err) {
            prayerStatus.textContent = err.message;
        } finally {
            submitBtn.disabled = false;
        }
    });
}

const serviceCommentForm = document.getElementById("serviceCommentForm");

if (serviceCommentForm) {
  serviceCommentForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const statusEl = document.getElementById("commentStatus");
    const submitButton = serviceCommentForm.querySelector(".comment-submit");
    const originalButtonHTML = submitButton ? submitButton.innerHTML : "";

    const name = document.getElementById("commentName").value.trim();
    const email = document.getElementById("commentEmail").value.trim();
    const message = document.getElementById("commentMessage").value.trim();

    if (statusEl) {
      statusEl.textContent = "Mengirim komentar...";
      statusEl.className = "form-status";
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Mengirim...";
    }

    try {
      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/submit-service-comment`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
            "apikey": SUPABASE_PUBLISHABLE_KEY,
          },
          body: JSON.stringify({ name, email, message }),
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || "Gagal mengirim komentar.");
      }

      if (statusEl) {
        statusEl.textContent = "Terima kasih, pertanyaan atau komentar Anda sudah kami terima.";
        statusEl.className = "form-status success";
      }

      serviceCommentForm.reset();
    } catch (error) {
      console.error(error);

      if (statusEl) {
        statusEl.textContent = error.message || "Gagal mengirim komentar. Silakan coba lagi.";
        statusEl.className = "form-status error";
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.innerHTML = originalButtonHTML;
      }
    }
  });
}