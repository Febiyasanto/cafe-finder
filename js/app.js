
// ================================================
// CAFE FINDER - COMPLETE JAVASCRIPT
// Technologies: JavaScript, Leaflet, OpenStreetMap
// ================================================


// ================================================
// 1. GLOBAL VARIABLES
// ================================================

let cafes = [];
let map = null;
let markers = [];

let savedCafes = JSON.parse(
  localStorage.getItem("savedCafes") || "[]"
);

let currentFilter = "all";
let lastSearchTime = 0;
let searchInProgress = false;


// ================================================
// 2. HTML ELEMENTS
// ================================================

const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");

const statusMessage = document.getElementById("status-message");
const cafeList = document.getElementById("cafe-list");
const favouritesList = document.getElementById("favourites-list");

const favouriteCount = document.getElementById("favourite-count");
const resultsTitle = document.getElementById("results-title");
const resultsCount = document.getElementById("results-count");


// ================================================
// 3. SAMPLE CAFE IMAGES
// These are illustrative images, not verified
// photographs of the named cafés.
// ================================================

const cafeImages = [
  "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=700",
  "https://images.unsplash.com/photo-1445116572660-236099ec97a0?w=700",
  "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=700",
  "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=700"
];


// ================================================
// 4. HELPER FUNCTION - ESCAPE HTML
// ================================================

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };

    return entities[character];
  });
}


// ================================================
// 5. DISPLAY STATUS MESSAGE
// ================================================

function showStatus(message) {
  if (statusMessage) {
    statusMessage.textContent = message;
  }
}


// ================================================
// 6. INITIALIZE LEAFLET MAP
// ================================================

function initializeMap() {

  if (typeof L === "undefined") {
    console.error("Leaflet library is not loaded.");
    showStatus("Map library could not be loaded.");
    return;
  }

  const mapElement = document.getElementById("map");

  if (!mapElement) {
    console.error("Map element not found.");
    return;
  }

  if (map) {
    return;
  }

  map = L.map("map").setView(
    [13.0827, 80.2707],
    12
  );

  // OpenStreetMap tile layer
  L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19
    }
  ).addTo(map);

  // Refresh map dimensions after initialization
  setTimeout(() => {
    map.invalidateSize();
  }, 300);

  renderFavourites();

  showStatus("Welcome! Search for cafés in Chennai.");

  console.log("Leaflet map initialized successfully.");
}


// ================================================
// 7. DISPLAY CAFE MARKERS ON MAP
// ================================================

function showMarkers(list) {

  if (!map) {
    console.error("Map is not initialized.");
    return;
  }

  // Remove old markers
  markers.forEach(marker => {
    map.removeLayer(marker);
  });

  markers = [];

  if (!list || list.length === 0) {
    console.warn("No café locations available.");
    return;
  }

  list.forEach(cafe => {

    const latitude = Number(cafe.latitude);
    const longitude = Number(cafe.longitude);

    // Validate coordinates
    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      console.warn("Invalid café coordinates:", cafe);
      return;
    }

    // Create orange circle marker
    const marker = L.circleMarker(
      [latitude, longitude],
      {
        radius: 9,
        color: "#ffffff",
        weight: 2,
        fillColor: "#e87532",
        fillOpacity: 1
      }
    ).addTo(map);

    // Add popup
    marker.bindPopup(`
      <div style="min-width:180px;">
        <strong>${escapeHTML(cafe.name)}</strong>
        <p style="margin:6px 0;">
          ${escapeHTML(cafe.address || "Chennai")}
        </p>
      </div>
    `);

    markers.push(marker);

  });

  console.log("Markers added:", markers.length);
}


// ================================================
// 8. DISPLAY CAFE CARDS
// ================================================

function renderCafes() {

  if (!cafeList) {
    console.error("Cafe list element not found.");
    return;
  }

  let filteredCafes = cafes;

  // Apply selected filter
  if (currentFilter !== "all") {

    filteredCafes = cafes.filter(cafe => {

      const text = (
        cafe.name + " " + cafe.address
      ).toLowerCase();

      if (currentFilter === "coffee") {
        return /coffee|cafe/.test(text);
      }

      if (currentFilter === "bakery") {
        return /bakery|bake/.test(text);
      }

      if (currentFilter === "restaurant") {
        return /restaurant|food/.test(text);
      }

      return true;
    });
  }

  if (resultsCount) {
    resultsCount.textContent = filteredCafes.length;
  }

  if (resultsTitle) {
    resultsTitle.textContent = "Cafés near you";
  }

  if (filteredCafes.length === 0) {
    cafeList.innerHTML = `
      <p class="empty-message">
        No cafés found. Try another search.
      </p>
    `;
    return;
  }

  cafeList.innerHTML = filteredCafes.map((cafe, index) => {

    const isFavourite = savedCafes.some(
      item => item.id === cafe.id
    );

    const image = cafe.image ||
      cafeImages[index % cafeImages.length];

    return `
      <article class="cafe-card">

        <img
          class="cafe-image"
          src="${escapeHTML(image)}"
          alt="Illustrative café interior"
          loading="lazy"
          onerror="this.style.display='none'"
        >

        <div class="cafe-content">

          <h3>${escapeHTML(cafe.name)}</h3>

          <p class="cafe-address">
            ${escapeHTML(cafe.address)}
          </p>

          <p class="cafe-rating">
            Rating: Not available
          </p>

          <div class="cafe-actions">

            <button
              type="button"
              class="favourite-btn"
              data-favourite="${escapeHTML(cafe.id)}"
            >
              ${isFavourite ? "♥ Saved" : "♡ Favourite"}
            </button>

            <button
              type="button"
              class="map-btn"
              data-lat="${cafe.latitude}"
              data-lng="${cafe.longitude}"
            >
              View on Map
            </button>

          </div>

        </div>

      </article>
    `;

  }).join("");

  // Update visible markers to match the filtered results
  showMarkers(filteredCafes);
}


// ================================================
// 9. SEARCH CAFES USING NOMINATIM
// ================================================

async function searchCafes(query) {

  if (!query || !query.trim()) {
    showStatus("Please enter a café name or location.");
    return;
  }

  if (searchInProgress) {
    showStatus("Please wait for the current search to finish.");
    return;
  }

  searchInProgress = true;

  try {

    // Respect public Nominatim's one-request-per-second limit
    const elapsed = Date.now() - lastSearchTime;
    const waitTime = Math.max(0, 1100 - elapsed);

    if (waitTime > 0) {
      await new Promise(resolve =>
        setTimeout(resolve, waitTime)
      );
    }

    lastSearchTime = Date.now();

    showStatus("Searching for cafés...");

    const searchQuery = encodeURIComponent(query.trim());

    const url =
      `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${searchQuery}&limit=12&addressdetails=1`;

    const response = await fetch(url, {
      headers: {
        "Accept": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(
        `Search failed with status ${response.status}`
      );
    }

    const results = await response.json();

    // Find cafés and related food places
    const foundCafes = results
      .filter(place => {

        const typeText = (
          (place.type || "") + " " +
          (place.class || "") + " " +
          (place.display_name || "")
        ).toLowerCase();

        return /cafe|coffee|restaurant|tea|bakery/.test(typeText);

      })
      .map(place => ({

        id: `osm-${place.place_id}`,

        name:
          place.name ||
          place.display_name.split(",")[0],

        address: place.display_name,

        latitude: Number(place.lat),

        longitude: Number(place.lon),

        rating: null,

        isDemo: false

      }))
      .filter(cafe =>
        Number.isFinite(cafe.latitude) &&
        Number.isFinite(cafe.longitude)
      );

    // No results found
    if (foundCafes.length === 0) {

      cafes = [];

      renderCafes();

      showStatus(
        "No café results found. Try another location or search term."
      );

      return;
    }

    // Update café data
    cafes = foundCafes;

    currentFilter = "all";

    // Display café cards and map markers
    renderCafes();

    // Zoom map to search results
    if (map && cafes.length > 0) {

      const bounds = L.latLngBounds(
        cafes.map(cafe => [
          cafe.latitude,
          cafe.longitude
        ])
      );

      map.fitBounds(bounds, {
        padding: [30, 30],
        maxZoom: 15
      });

    }

    showStatus(
      `Found ${cafes.length} possible café or food-place results.`
    );

  } catch (error) {

    console.error("Search error:", error);

    showStatus(
      "Unable to search right now. Please try again later."
    );

  } finally {

    searchInProgress = false;

  }
}


// ================================================
// 10. ADD OR REMOVE FAVOURITES
// ================================================

function toggleFavourite(cafeId) {

  const existingIndex = savedCafes.findIndex(
    cafe => cafe.id === cafeId
  );

  if (existingIndex !== -1) {

    savedCafes.splice(existingIndex, 1);

  } else {

    const selectedCafe = cafes.find(
      cafe => cafe.id === cafeId
    );

    if (!selectedCafe) {
      return;
    }

    savedCafes.push(selectedCafe);

  }

  // Save favourites in browser storage
  localStorage.setItem(
    "savedCafes",
    JSON.stringify(savedCafes)
  );

  renderCafes();
  renderFavourites();
}


// ================================================
// 11. DISPLAY FAVOURITES
// ================================================

function renderFavourites() {

  if (favouriteCount) {
    favouriteCount.textContent = savedCafes.length;
  }

  if (!favouritesList) {
    return;
  }

  if (savedCafes.length === 0) {

    favouritesList.innerHTML = `
      <p class="empty-message">
        No favourite cafés saved yet.
      </p>
    `;

    return;
  }

  favouritesList.innerHTML = savedCafes.map(cafe => `

    <div class="favourite-item">

      <span>${escapeHTML(cafe.name)}</span>

      <button
        type="button"
        data-remove-favourite="${escapeHTML(cafe.id)}"
      >
        Remove
      </button>

    </div>

  `).join("");

}


// ================================================
// 12. SEARCH FORM EVENT
// ================================================

if (searchForm) {

  searchForm.addEventListener("submit", event => {

    event.preventDefault();

    const query = searchInput
      ? searchInput.value.trim()
      : "";

    searchCafes(query);

  });

}


// ================================================
// 13. QUICK SEARCH BUTTONS
// ================================================

const quickSearchButtons =
  document.querySelectorAll("[data-query]");

quickSearchButtons.forEach(button => {

  button.addEventListener("click", () => {

    const query = button.dataset.query;

    if (searchInput) {
      searchInput.value = query;
    }

    quickSearchButtons.forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    searchCafes(query);

  });

});


// ================================================
// 14. CAFE CARD BUTTON EVENTS
// ================================================

if (cafeList) {

  cafeList.addEventListener("click", event => {

    const favouriteButton =
      event.target.closest("[data-favourite]");

    const mapButton =
      event.target.closest(".map-btn");

    // Favourite button
    if (favouriteButton) {

      toggleFavourite(
        favouriteButton.dataset.favourite
      );

    }

    // View on map button
    if (mapButton && map) {

      const latitude = Number(
        mapButton.dataset.lat
      );

      const longitude = Number(
        mapButton.dataset.lng
      );

      if (
        Number.isFinite(latitude) &&
        Number.isFinite(longitude)
      ) {

        map.setView(
          [latitude, longitude],
          17
        );

      }

    }

  });

}


// ================================================
// 15. REMOVE FAVOURITE EVENTS
// ================================================

if (favouritesList) {

  favouritesList.addEventListener("click", event => {

    const removeButton =
      event.target.closest("[data-remove-favourite]");

    if (removeButton) {

      toggleFavourite(
        removeButton.dataset.removeFavourite
      );

    }

  });

}


// ================================================
// 16. FILTER BUTTON EVENTS
// ================================================

const filterButtons =
  document.querySelectorAll("[data-filter]");

filterButtons.forEach(button => {

  button.addEventListener("click", () => {

    currentFilter =
      button.dataset.filter || "all";

    filterButtons.forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    renderCafes();

  });

});


// ================================================
// 17. START APPLICATION
// ================================================

document.addEventListener(
  "DOMContentLoaded",
  () => {

    initializeMap();

  }
);
