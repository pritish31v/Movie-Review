// Matches your Express backend in review-backend/server.js
const API_URL = "http://localhost:8000/api/v1/reviews";
const TVMAZE_SHOW_API = "https://api.tvmaze.com/shows/";

const params = new URLSearchParams(window.location.search);
const movieId = parseInt(params.get("id"), 10);
const fallbackTitle = params.get("title") || "Show";

const detailTitle = document.getElementById("detail-title");
const detailPoster = document.getElementById("detail-poster");
const detailMeta = document.getElementById("detail-meta");
const detailSummary = document.getElementById("detail-summary");
const detailBadges = document.getElementById("detail-badges");

const reviewForm = document.getElementById("review-form");
const submitBtn = document.getElementById("submit-btn");
const reviewsList = document.getElementById("reviews-list");
const reviewCount = document.getElementById("review-count");
const toastEl = document.getElementById("toast");

let toastTimer;
function showToast(message, isError = false) {
  toastEl.textContent = message;
  toastEl.className = `toast show${isError ? " error" : ""}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.className = "toast";
  }, 2800);
}

function stripHtml(html) {
  if (!html) return "No summary available.";
  const temp = document.createElement("div");
  temp.innerHTML = html;
  return (temp.textContent || temp.innerText || "").trim();
}

async function loadShowDetails() {
  detailTitle.textContent = fallbackTitle;
  if (!movieId || Number.isNaN(movieId)) {
    detailSummary.textContent = "Missing show ID. Go back and select a title.";
    return;
  }

  try {
    const res = await fetch(`${TVMAZE_SHOW_API}${movieId}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const show = await res.json();

    document.title = `${show.name} — CineVault`;
    detailTitle.textContent = show.name;
    detailPoster.alt = show.name;
    detailPoster.src =
      (show.image && (show.image.original || show.image.medium)) ||
      "https://via.placeholder.com/300x450/1b2232/98a2b3?text=No+Poster";

    const year = show.premiered ? show.premiered.slice(0, 4) : "N/A";
    const runtime = show.runtime ? `${show.runtime} min` : "";
    const status = show.status || "";
    detailMeta.textContent = [year, runtime, status].filter(Boolean).join(" • ");
    detailSummary.textContent = stripHtml(show.summary);

    detailBadges.textContent = "";
    const rating =
      show.rating && show.rating.average ? `★ ${show.rating.average.toFixed(1)}` : "★ N/A";
    const ratingBadge = document.createElement("span");
    ratingBadge.className = "badge gold";
    ratingBadge.textContent = rating;
    detailBadges.appendChild(ratingBadge);

    (show.genres || []).forEach((g) => {
      const b = document.createElement("span");
      b.className = "badge";
      b.textContent = g;
      detailBadges.appendChild(b);
    });
  } catch (err) {
    detailSummary.textContent = `Could not load show details (${err.message}).`;
  }
}

function createReviewCard(item) {
  const card = document.createElement("article");
  card.className = "review-card";

  const top = document.createElement("div");
  top.className = "review-top";

  const author = document.createElement("span");
  author.className = "review-author";
  author.textContent = item.user;

  const actions = document.createElement("div");
  actions.className = "review-actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "btn btn-ghost btn-sm";
  editBtn.textContent = "Edit";

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "btn btn-danger btn-sm";
  deleteBtn.textContent = "Delete";

  actions.append(editBtn, deleteBtn);
  top.append(author, actions);

  const text = document.createElement("p");
  text.className = "review-text";
  text.textContent = item.review;

  card.append(top, text);

  // PUT inline edit
  editBtn.addEventListener("click", () => {
    card.textContent = "";
    const editBox = document.createElement("div");
    editBox.className = "edit-box";

    const userInput = document.createElement("input");
    userInput.className = "edit-input";
    userInput.type = "text";
    userInput.value = item.user;

    const reviewInput = document.createElement("textarea");
    reviewInput.className = "edit-textarea";
    reviewInput.rows = 3;
    reviewInput.value = item.review;

    const btnRow = document.createElement("div");
    btnRow.className = "review-actions";

    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "btn btn-primary btn-sm";
    saveBtn.style.marginTop = "0";
    saveBtn.textContent = "Save";

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "btn btn-ghost btn-sm";
    cancelBtn.textContent = "Cancel";

    saveBtn.addEventListener("click", async () => {
      const updatedUser = userInput.value.trim();
      const updatedReview = reviewInput.value.trim();
      if (!updatedUser || !updatedReview) {
        showToast("Name and review cannot be empty.", true);
        return;
      }
      saveBtn.disabled = true;
      try {
        const res = await fetch(`${API_URL}/${item._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user: updatedUser, review: updatedReview }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        showToast("Review updated!");
        loadReviews();
      } catch (err) {
        saveBtn.disabled = false;
        showToast(`Update failed: ${err.message}`, true);
      }
    });

    cancelBtn.addEventListener("click", () => loadReviews());

    btnRow.append(saveBtn, cancelBtn);
    editBox.append(userInput, reviewInput, btnRow);
    card.appendChild(editBox);
  });

  // DELETE review
  deleteBtn.addEventListener("click", async () => {
    if (!confirm("Delete this review permanently?")) return;
    deleteBtn.disabled = true;
    try {
      const res = await fetch(`${API_URL}/${item._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      showToast("Review deleted.");
      loadReviews();
    } catch (err) {
      deleteBtn.disabled = false;
      showToast(`Delete failed: ${err.message}`, true);
    }
  });

  return card;
}

// GET reviews from your backend
async function loadReviews() {
  if (!movieId || Number.isNaN(movieId)) return;

  try {
    const res = await fetch(`${API_URL}/movie/${movieId}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const reviews = await res.json();

    reviewsList.textContent = "";
    reviewCount.textContent = String(reviews.length);

    if (reviews.length === 0) {
      const empty = document.createElement("div");
      empty.className = "state-box";
      empty.textContent = "No reviews yet. Be the first to share your thoughts!";
      reviewsList.appendChild(empty);
      return;
    }

    reviews.forEach((item) => reviewsList.appendChild(createReviewCard(item)));
  } catch (err) {
    reviewsList.textContent = "";
    reviewCount.textContent = "0";
    const errBox = document.createElement("div");
    errBox.className = "state-box error";
    errBox.textContent = `Could not reach backend (${err.message}). Make sure node index.js is running on port 8000.`;
    reviewsList.appendChild(errBox);
  }
}

// POST new review using exact backend keys: movieId, user, review
reviewForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!movieId || Number.isNaN(movieId)) {
    showToast("Invalid movie ID.", true);
    return;
  }

  const user = document.getElementById("user-input").value.trim();
  const review = document.getElementById("review-input").value.trim();
  if (!user || !review) return;

  submitBtn.disabled = true;
  submitBtn.textContent = "Posting...";

  try {
    const res = await fetch(`${API_URL}/new`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ movieId, user, review }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    reviewForm.reset();
    showToast("Review posted!");
    loadReviews();
  } catch (err) {
    showToast(`Post failed: ${err.message}`, true);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Post Review";
  }
});

loadShowDetails();
loadReviews();
