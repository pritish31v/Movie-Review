const SHOWS_API = "https://api.tvmaze.com/shows";
const SEARCH_API = "https://api.tvmaze.com/search/shows?q=";

const grid = document.getElementById("movies-grid");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const genreBar = document.getElementById("genre-bar");
const pageHeading = document.getElementById("page-heading");
const homeLink = document.getElementById("home-link");

let currentShows = [];
let activeGenre = "All";

// Strip HTML tags safely from TVMaze summary strings
function stripHtml(html) {
  if (!html) return "No summary available yet.";
  const temp = document.createElement("div");
  temp.innerHTML = html;
  return (temp.textContent || temp.innerText || "").trim();
}

function showSkeletons(count = 12) {
  grid.textContent = "";
  for (let i = 0; i < count; i++) {
    const skel = document.createElement("div");
    skel.className = "skeleton";
    grid.appendChild(skel);
  }
}

function buildGenrePills(shows) {
  const counts = new Map();
  shows.forEach((show) => {
    (show.genres || []).forEach((g) => {
      counts.set(g, (counts.get(g) || 0) + 1);
    });
  });

  const topGenres = ["All", ...Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name]) => name)];

  genreBar.textContent = "";
  topGenres.forEach((genre) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `genre-pill${genre === activeGenre ? " active" : ""}`;
    btn.textContent = genre;
    btn.addEventListener("click", () => {
      activeGenre = genre;
      document.querySelectorAll(".genre-pill").forEach((p) => {
        p.classList.toggle("active", p.textContent === genre);
      });
      renderShows(currentShows);
    });
    genreBar.appendChild(btn);
  });
}

function createMovieCard(show) {
  // Entire card is an <a> link so clicking anywhere opens the reviews page
  const card = document.createElement("a");
  card.className = "movie-card";
  card.href = `movie.html?id=${show.id}&title=${encodeURIComponent(show.name)}`;

  const posterWrap = document.createElement("div");
  posterWrap.className = "poster-wrap";

  const img = document.createElement("img");
  img.className = "poster-img";
  img.loading = "lazy";
  img.alt = show.name;
  img.src =
    (show.image && (show.image.medium || show.image.original)) ||
    "https://via.placeholder.com/300x450/1b2232/98a2b3?text=No+Poster";

  const ratingValue =
    show.rating && show.rating.average ? show.rating.average.toFixed(1) : "N/A";
  const ratingChip = document.createElement("span");
  ratingChip.className = "rating-chip";
  ratingChip.textContent = `★ ${ratingValue}`;

  // Hover info overlay
  const overlay = document.createElement("div");
  overlay.className = "hover-overlay";

  const year = show.premiered ? show.premiered.slice(0, 4) : "Year N/A";
  const runtime = show.runtime ? `${show.runtime} min` : show.status || "";
  const overlayMeta = document.createElement("div");
  overlayMeta.className = "overlay-meta";
  overlayMeta.textContent = runtime ? `${year} • ${runtime}` : year;

  const overlayGenres = document.createElement("div");
  overlayGenres.className = "overlay-genres";
  (show.genres || []).slice(0, 3).forEach((g) => {
    const tag = document.createElement("span");
    tag.className = "mini-tag";
    tag.textContent = g;
    overlayGenres.appendChild(tag);
  });

  const summary = document.createElement("p");
  summary.className = "overlay-summary";
  summary.textContent = stripHtml(show.summary);

  const cta = document.createElement("span");
  cta.className = "overlay-cta";
  cta.textContent = "View & Review →";

  overlay.append(overlayMeta, overlayGenres, summary, cta);
  posterWrap.append(img, ratingChip, overlay);

  const body = document.createElement("div");
  body.className = "card-body";

  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = show.name;

  const sub = document.createElement("p");
  sub.className = "card-sub";
  sub.textContent = `${year}${show.genres && show.genres[0] ? " • " + show.genres[0] : ""}`;

  body.append(title, sub);
  card.append(posterWrap, body);
  return card;
}

function renderShows(shows) {
  const filtered =
    activeGenre === "All"
      ? shows
      : shows.filter((s) => (s.genres || []).includes(activeGenre));

  grid.textContent = "";

  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "state-box";
    empty.textContent = "No shows matched your search or filter.";
    grid.appendChild(empty);
    return;
  }

  filtered.slice(0, 36).forEach((show) => {
    grid.appendChild(createMovieCard(show));
  });
}

async function fetchShows(url, isSearch = false) {
  showSkeletons();
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    currentShows = isSearch ? data.map((item) => item.show) : data;
    activeGenre = "All";
    buildGenrePills(currentShows);
    renderShows(currentShows);
  } catch (err) {
    grid.textContent = "";
    const errorBox = document.createElement("div");
    errorBox.className = "state-box error";
    errorBox.textContent = `Could not load shows: ${err.message}`;
    grid.appendChild(errorBox);
  }
}

searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const term = searchInput.value.trim();
  if (!term) {
    pageHeading.textContent = "Trending Shows & Movies";
    fetchShows(SHOWS_API, false);
    return;
  }
  pageHeading.textContent = `Search results for "${term}"`;
  fetchShows(SEARCH_API + encodeURIComponent(term), true);
});

homeLink.addEventListener("click", (e) => {
  e.preventDefault();
  searchInput.value = "";
  pageHeading.textContent = "Trending Shows & Movies";
  fetchShows(SHOWS_API, false);
});

fetchShows(SHOWS_API, false);
