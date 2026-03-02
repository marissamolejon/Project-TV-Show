// ================== GLOBAL ==================

const showsContainer = document.getElementById("shows-container");
const backButton = document.getElementById("backToShows");
const mainTitle = document.getElementById("mainTitle");

let showsCache = [];
let episodesCache = {};

const episodesContainer = document.getElementById("episodes-container");
const searchBox = document.getElementById("searchBar");
const dropdownMenuEpisodes = document.getElementById("dropdownEpisode");
const dropdownMenuShow = document.getElementById("dropdownShow");

let allEpisodes = [];
let allShows = [];

// ================== UTILITIES ==================

function pad(number) {
  return number.toString().padStart(2, "0");
}

function createEpisodeCode(season, number) {
  return `S${pad(season)}E${pad(number)}`;
}

// ================== FETCH DATA ==================

window.onload = function () {
  const storedShows = localStorage.getItem("allShows");

  if (storedShows) {
    showsCache = JSON.parse(storedShows);
    displayShows(showsCache);
    setupDropdownForShow();
  } else {
    fetchShows();
  }
};

async function fetchShows() {
  if (showsCache.length > 0) return;

  const response = await fetch("https://api.tvmaze.com/shows");
  showsCache = await response.json();

  localStorage.setItem("allShows", JSON.stringify(showsCache));

  displayShows(showsCache);
  setupDropdownForShow();
}

function fetchEpisodes(showId) {
  episodesContainer.innerHTML = "<p>Loading episodes...</p>";

  if (localStorage.getItem(showId)) {
    allEpisodes = JSON.parse(localStorage.getItem(showId));

    displayEpisodes(allEpisodes);
    searchEpisodes();
    setupDropdownForEpisodes();
  } else {
    fetch(`https://api.tvmaze.com/shows/${showId}/episodes`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch data");
        }
        return response.json();
      })
      .then((data) => {
        allEpisodes = data;

        localStorage.setItem(showId.toString(), JSON.stringify(allEpisodes));
        displayEpisodes(allEpisodes);
        searchEpisodes();
        setupDropdownForEpisodes();
      })
      .catch((error) => {
        episodesContainer.innerHTML =
          "<p style='color:red;'>Error loading episodes. Please try again later.</p>";
      });
  }
}

// ================== DISPLAY ==================

function displayShows(showList) {
  showsContainer.innerHTML = "";
  episodesContainer.style.display = "none";
  showsContainer.style.display = "grid";
  backButton.style.display = "none";
  mainTitle.textContent = "TV Shows";

  showList.sort((a, b) => a.name.localeCompare(b.name));

  showList.forEach((show) => {
    const showCard = document.createElement("div");
    showCard.className = "show-card";

    showCard.innerHTML = `
      <h2 class="show-title">${show.name}</h2>
      <img src="${show.image ? show.image.medium : ''}" />
      <p>${show.summary}</p>
      <p><strong>Genres:</strong> ${show.genres.join(" | ")}</p>
      <p><strong>Status:</strong> ${show.status}</p>
      <p><strong>Rating:</strong> ${show.rating.average ?? "N/A"}</p>
      <p><strong>Runtime:</strong> ${show.runtime ?? "N/A"}</p>
    `;

    showCard.querySelector(".show-title").addEventListener("click", () => {
      loadEpisodes(show.id, show.name);
    });

    showsContainer.appendChild(showCard);
  });
}

function displayEpisodes(episodeList) {
  episodesContainer.innerHTML = "";

  episodeList.forEach((episode) => {
    const card = document.createElement("div");
    card.className = "episode-card";

    const episodeCode = createEpisodeCode(episode.season, episode.number);
    card.id = episodeCode;

    card.innerHTML = `
      <div class="episode-header">
        <h2>${episodeCode} - ${episode.name}</h2>
      </div>
      <img src="${episode.image.medium}" alt="${episode.name}">
      ${episode.summary}
    `;

    episodesContainer.appendChild(card);
  });

  document.getElementById("numberOfEpisodes").textContent =
    `Displaying ${episodeList.length}/${allEpisodes.length} episodes`;
}

// ================== SEARCH ==================

function searchEpisodes() {
  searchBox.addEventListener("input", () => {
    const searchValue = searchBox.value.toLowerCase();

    const result = allEpisodes.filter(
      (episode) =>
        episode.name.toLowerCase().includes(searchValue) ||
        episode.summary.toLowerCase().includes(searchValue),
    );

    displayEpisodes(result);
  });
}

// ================== DROPDOWN ==================

function setupDropdownForEpisodes() {
  dropdownMenuEpisodes.innerHTML = `<option value="">Episodes</option>`;

  allEpisodes.forEach((episode) => {
    const episodeCode = createEpisodeCode(episode.season, episode.number);

    const option = document.createElement("option");
    option.text = `${episodeCode} - ${episode.name}`;
    option.value = episodeCode;

    dropdownMenuEpisodes.add(option);
  });

  dropdownMenuEpisodes.addEventListener("change", (event) => {
    const selected = event.target.value;

    if (!selected) {
      displayEpisodes(allEpisodes);
      return;
    }

    const filtered = allEpisodes.filter(
      (ep) => createEpisodeCode(ep.season, ep.number) === selected,
    );

    displayEpisodes(filtered);
  });
}

function setupDropdownForShow() {
  dropdownMenuShow.innerHTML = `<option value="">Shows</option>`;

  allShows.forEach((show) => {
    const option = document.createElement("option");
    option.text = ` ${show.name}`;
    option.value = show.id;

    dropdownMenuShow.add(option);
  });

  dropdownMenuShow.addEventListener("change", (event) => {
    const selectedShowId = event.target.value;

    if (!selectedShowId) {
      displayShow(allShows);
      dropdownMenuEpisodes.innerHTML = `<option value="">Episodes</option>`;
      return;
    }
    fetchEpisodes(selectedShowId);
  });
}
