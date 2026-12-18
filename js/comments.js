(function () {
  const SUPABASE_URL = "https://dihaotqebwcsatxenzfr.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_jjvNSp8t0RdnWvw6JHkC6A_z4vhUsEM";

const articleCommentForm = document.getElementById("articleCommentForm");

function getArticleSlug() {
  return window.location.pathname
    .replace(/^\/YMP3\//, "")
    .replace(/\.html$/, "");
}

async function loadArticleComments() {
  const listEl = document.getElementById("articleCommentList");
  if (!listEl) return;

  try {
    const response = await fetch(
      `${SUPABASE_URL}/functions/v1/get-article-comments?slug=${encodeURIComponent(getArticleSlug())}`,
      {
        headers: {
          "Authorization": `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
          "apikey": SUPABASE_PUBLISHABLE_KEY,
        },
      }
    );

    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "Gagal memuat komentar.");

    listEl.innerHTML = "";

    const countEl = document.getElementById("articleCommentCount");
    if (countEl) {
      countEl.textContent = result.count === 1
        ? "1 comment"
        : `${result.count} comments`;
    }

    if (!result.comments || result.comments.length === 0) {
      const empty = document.createElement("p");
      empty.className = "article-comment-empty";
      empty.textContent = "Belum ada komentar. Jadilah yang pertama berkomentar.";
      listEl.appendChild(empty);
      return;
    }

    result.comments.forEach((comment) => {
      const item = document.createElement("div");
      item.className = "article-comment-item";

      const header = document.createElement("div");
      header.className = "article-comment-header";

      const nameEl = document.createElement("strong");
      nameEl.textContent = comment.name;

      const dateEl = document.createElement("span");
      dateEl.textContent = new Date(comment.created_at).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });

      const messageEl = document.createElement("p");
      messageEl.textContent = comment.message;

      header.appendChild(nameEl);
      header.appendChild(dateEl);
      item.appendChild(header);
      item.appendChild(messageEl);
      listEl.appendChild(item);
    });
  } catch (error) {
    console.error(error);
  }
}

if (articleCommentForm) {
  loadArticleComments();

  articleCommentForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const statusEl = document.getElementById("articleCommentStatus");
    const submitButton = articleCommentForm.querySelector(".comment-submit");
    const originalButtonHTML = submitButton ? submitButton.innerHTML : "";

    const name = document.getElementById("articleCommentName").value.trim();
    const email = document.getElementById("articleCommentEmail").value.trim();
    const message = document.getElementById("articleCommentMessage").value.trim();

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
        `${SUPABASE_URL}/functions/v1/submit-article-comment`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
            "apikey": SUPABASE_PUBLISHABLE_KEY,
          },
          body: JSON.stringify({
            articleSlug: getArticleSlug(),
            name,
            email,
            message,
          }),
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || "Gagal mengirim komentar.");
      }

      if (statusEl) {
        statusEl.textContent = "Terima kasih, komentar Anda sudah kami terima dan akan tampil setelah ditinjau.";
        statusEl.className = "form-status success";
      }

      articleCommentForm.reset();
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
})();