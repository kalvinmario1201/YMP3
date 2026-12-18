(function () {
  const SUPABASE_URL = "https://dihaotqebwcsatxenzfr.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_jjvNSp8t0RdnWvw6JHkC6A_z4vhUsEM";

  const viewEl = document.getElementById("viewCount");
  const likeEl = document.getElementById("likeCount");
  const likeBtn = document.getElementById("likeButton");
  const likeIcon = document.getElementById("likeIcon");
  if (!viewEl || !likeEl || !likeBtn) return;

  const slugEl = document.querySelector("[data-article-slug]");
  const slug = slugEl
    ? slugEl.dataset.articleSlug
    : location.pathname.split("/").pop().replace(".html", "");

  let visitorId = localStorage.getItem("visitor_id");
  if (!visitorId) {
    visitorId = crypto.randomUUID();
    localStorage.setItem("visitor_id", visitorId);
  }

  async function callStats(action) {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/article-stats`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": SUPABASE_PUBLISHABLE_KEY,
        "Authorization": `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify({ slug, action, visitorId }),
    });
    if (!res.ok) throw new Error("Gagal memuat statistik");
    return res.json();
  }

  function render(data) {
    viewEl.textContent = `${data.views} views`;
    likeEl.textContent = data.likes;
    if (likeIcon) {
      likeIcon.classList.toggle("fa-solid", data.liked);
      likeIcon.classList.toggle("fa-regular", !data.liked);
    }
    likeBtn.classList.toggle("liked", data.liked);
  }

  const viewKey = `viewed_${slug}`;
  const firstView = !sessionStorage.getItem(viewKey);
  if (firstView) sessionStorage.setItem(viewKey, "1");

  callStats(firstView ? "view" : "get")
    .then(render)
    .catch((err) => console.error(err));

  likeBtn.addEventListener("click", async () => {
    likeBtn.disabled = true;
    try {
      render(await callStats("like"));
    } catch (err) {
      console.error(err);
    } finally {
      likeBtn.disabled = false;
    }
  });
})();