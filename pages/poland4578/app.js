const result = document.getElementById("result");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("q");
const sort = document.getElementById("sort");
const prev = document.getElementById("prev");
const next = document.getElementById("next");
const pageNumber = document.getElementById("page-number");
let query = "";
let page = 1;
let requestId = 0;

function renderGames(games) {
  let html = "";
  for (const game of games) {
    let genres = [];
    let platforms = [];
    for (const genre of game.genres || []) {
      genres.push(genre.name);
    }
    for (const item of game.platforms || []) {
      if (item.platform) platforms.push(item.platform.name);
    }
    const image = game.background_image || "";
    const poster = image.startsWith("https://")
      ? '<img class="game-image" src="' + escapeHTML(image) + '" alt="' + escapeHTML(game.name) + '" loading="lazy">'
      : '<div class="game-image no-image">이미지 없음</div>';
    const link = "https://rawg.io/games/" + encodeURIComponent(game.slug || String(game.id));
    html += `<article class="game-card">
      ${poster}
      <div class="game-info">
        <h2><a href="${escapeHTML(link)}" target="_blank" rel="noopener noreferrer">${escapeHTML(game.name)}</a></h2>
        <p class="rating">RAWG 평점: ${escapeHTML(game.rating > 0 ? game.rating + " / 5" : "정보 없음")}</p>
        <p>출시일: ${escapeHTML(game.released || "미정")}</p>
        <p>장르: ${escapeHTML(genres.join(", ") || "정보 없음")}</p>
        <p>플랫폼: ${escapeHTML(platforms.join(", ") || "정보 없음")}</p>
      </div>
    </article>`;
  }
  result.innerHTML = html;
}

async function loadPlusOne() {
  const currentRequest = ++requestId;
  const key = getKey("RAWG_KEY");
  prev.disabled = true;
  next.disabled = true;
  pageNumber.textContent = "";
  if (key === "") {
    setState(result, "error", "이 폴더의 keys.js에 RAWG_KEY가 없습니다.");
    return;
  }
  setState(result, "loading", "게임 정보를 불러오는 중입니다.");
  try {
    let url = "https://api.rawg.io/api/games?key=" + encodeURIComponent(key) + "&page_size=12&page=" + page;
    if (query !== "") url += "&search=" + encodeURIComponent(query);
    if (sort.value !== "") url += "&ordering=" + encodeURIComponent(sort.value);
    const data = await fetchJSON(url);
    if (currentRequest !== requestId) return;
    if (!Array.isArray(data.results)) throw new Error("게임 목록이 없는 응답입니다.");
    prev.disabled = !data.previous;
    next.disabled = !data.next;
    pageNumber.textContent = page + " 페이지";
    if (data.results.length === 0) {
      setState(result, "empty", "검색 결과가 없습니다.");
      return;
    }
    setState(result, "done", "");
    renderGames(data.results);
  } catch (err) {
    if (currentRequest !== requestId) return;
    setState(result, "error", "불러오지 못했습니다(" + err.message + ")");
  }
}

searchForm.addEventListener("submit", function (event) {
  event.preventDefault();
  query = searchInput.value.trim();
  page = 1;
  loadPlusOne();
});
sort.addEventListener("change", function () {
  page = 1;
  loadPlusOne();
});
prev.addEventListener("click", function () {
  if (page > 1) page--;
  loadPlusOne();
});
next.addEventListener("click", function () {
  page++;
  loadPlusOne();
});
loadPlusOne();
