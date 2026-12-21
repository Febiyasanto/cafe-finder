const demoCafes = [
  { id: "demo-1", name: "The Brew Room (sample)", address: "Alwarpet, Chennai", rating: "4.4", emoji: "☕", tone: "", mapUrl: "https://www.google.com/maps/search/?api=1&query=cafes+in+Alwarpet+Chennai" },
  { id: "demo-2", name: "Garden Café (sample)", address: "Adyar, Chennai", rating: "4.2", emoji: "🌿", tone: "alt", mapUrl: "https://www.google.com/maps/search/?api=1&query=cafes+in+Adyar+Chennai" },
  { id: "demo-3", name: "Coffee Corner (sample)", address: "Anna Nagar, Chennai", rating: "4.5", emoji: "🥐", tone: "third", mapUrl: "https://www.google.com/maps/search/?api=1&query=cafes+in+Anna+Nagar+Chennai" },
  { id: "demo-4", name: "The Study Café (sample)", address: "Velachery, Chennai", rating: "4.1", emoji: "📚", tone: "alt", mapUrl: "https://www.google.com/maps/search/?api=1&query=cafes+in+Velachery+Chennai" }
];

let cafes = demoCafes;
let map;
let markers = [];
let liveMode = false;
let savedIds = JSON.parse(localStorage.getItem("cafeFinderFavourites") || "[]");

const cafeList = document.getElementById("cafe-list");
const statusMessage = document.getElementById("status-message");
const searchInput = document.getElementById("search-input");

function renderCafes() {
  cafeList.innerHTML = "";
  document.getElementById("results-count").textContent = `${cafes.length} ${liveMode ? "live results" : "sample places"}`;

  cafes.forEach((cafe, index) => {
    const isSaved = savedIds.includes(cafe.id);
    const card = document.createElement("article");
    card.className = "cafe-card";
    const image = document.createElement("div");
    image.className = `cafe-image ${cafe.tone || ["", "alt", "third"][index % 3]}`;
    image.textContent = cafe.emoji || "☕";

    const heart = document.createElement("button");
    heart.className = `heart-button ${isSaved ? "saved" : ""}`;
    heart.type = "button";
    heart.setAttribute("aria-label", isSaved ? "Remove from favourites" : "Add to favourites");
    heart.textContent = isSaved ? "♥" : "♡";
    heart.addEventListener("click", () => toggleFavourite(cafe.id));
    image.appendChild(heart);

    const info = document.createElement("div");
    info.className = "cafe-info";
    const title = document.createElement("h4");
    title.textContent = cafe.name;
    const address = document.createElement("p");
    address.className = "cafe-address";
    address.textContent = cafe.address || "Address not available";
    const meta = document.createElement("div");
    meta.className = "cafe-meta";
    const rating = document.createElement("span");
    rating.textContent = cafe.rating ? `★ ${cafe.rating}` : "Rating unavailable";
    const link = document.createElement("a");
    link.href = cafe.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(cafe.name)}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "View map ↗";
    meta.append(rating, link);
    info.append(title, address, meta);
    card.append(image, info);
    cafeList.appendChild(card);
  });
  renderFavourites();
}

function toggleFavourite(id) {
  savedIds = savedIds.includes(id) ? savedIds.filter(item => item !== id) : [...savedIds, id];
  localStorage.setItem("cafeFinderFavourites", JSON.stringify(savedIds));
  renderCafes();
}

function renderFavourites() {
  const container = document.getElementById("favourites-list");
  const favourites = cafes.filter(cafe => savedIds.includes(cafe.id));
  // Keep previously saved live places visible even after another search.
  const savedDemoOrCurrent = favourites;
  document.getElementById("favourite-count").textContent = savedIds.length;
  container.innerHTML = "";
  if (savedDemoOrCurrent.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "You haven't saved any cafés yet. Tap the heart on a café to save it here.";
    container.appendChild(empty);
    return;
  }
  savedDemoOrCurrent.forEach(cafe => {
    const item = document.createElement("span");
    item.className = "favourite-item";
    item.textContent = `♥ ${cafe.name}`;
    container.appendChild(item);
  });
}

function setStatus(message) {
  statusMessage.textContent = message;
}

function clearMarkers() {
  markers.forEach(marker => marker.setMap(null));
  markers = [];
}

async function loadGoogleMaps() {
  const key = window.CAFE_FINDER_CONFIG?.GOOGLE_MAPS_API_KEY?.trim();
  if (!key) {
    renderCafes();
    setStatus("Demo mode: these are sample cards, not verified café listings. Add a Google Maps API key in js/config.js to search live places.");
    return;
  }

  window.initCafeFinderMap = async function () {
    try {
      const { Map } = await google.maps.importLibrary("maps");
      const { Place } = await google.maps.importLibrary("places");
      map = new Map(document.getElementById("map"), {
        center: { lat: 13.0827, lng: 80.2707 },
        zoom: 12,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true
      });
      window.cafeFinderPlace = Place;
      window.cafeFinderReady = true;
      setStatus("Google Maps connected. Search for cafés in Chennai or choose a neighbourhood.");
      searchCafes("cafes in Chennai");
    } catch (error) {
      console.error(error);
      setStatus("Google Maps could not start. Check your API key, enabled APIs and browser console.");
    }
  };

  const script = document.createElement("script");
  script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&callback=initCafeFinderMap&v=weekly&loading=async`;
  script.async = true;
  script.defer = true;
  script.onerror = () => setStatus("Google Maps failed to load. Check your internet connection and API key.");
  // The API callback must be available globally under this exact name.
  window.initCafeFinderMap = window.initCafeFinderMap;
  // Google calls the callback name in the URL.
  window.initCafeFinderMap = window.initCafeFinderMap;
  script.src = script.src.replace("callback=initCafeFinderMap", "callback=initCafeFinderMap");
  window.initCafeFinderMap = window.initCafeFinderMap;
  document.head.appendChild(script);
}

async function searchCafes(query) {
  if (!window.cafeFinderReady || !window.cafeFinderPlace) {
    searchInput.value = query;
    setStatus("Demo mode: add a Google Maps API key to enable live search. Sample cards are shown below.");
    return;
  }
  setStatus(`Searching for ${query}...`);
  document.getElementById("results-title").textContent = query;
  try {
    const { places } = await window.cafeFinderPlace.searchByText({
      textQuery: query,
      fields: ["displayName", "formattedAddress", "location", "rating", "googleMapsURI"],
      maxResultCount: 12
    });
    clearMarkers();
    cafes = (places || []).map((place, index) => {
      const id = place.id || `${place.displayName}-${index}`;
      if (place.location) {
        const marker = new google.maps.Marker({
          map,
          position: place.location,
          title: place.displayName || "Café"
        });
        markers.push(marker);
      }
      return {
        id,
        name: place.displayName || "Unnamed café",
        address: place.formattedAddress || "Address not available",
        rating: place.rating ? place.rating.toFixed(1) : "",
        emoji: ["☕", "🥐", "🍰", "🧋"][index % 4],
        mapUrl: place.googleMapsURI || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.displayName || query)}`
      };
    });
    if (cafes.length === 0) setStatus("No places found. Try a nearby area or a broader search.");
    else setStatus(`Found ${cafes.length} places. Results are provided by Google Maps Platform.`);
    renderCafes();
    if (places?.[0]?.location) {
      map.setCenter(places[0].location);
      map.setZoom(13);
    }
  } catch (error) {
    console.error(error);
    setStatus("Search failed. Check that Places API (New) is enabled and your API key is authorised.");
  }
}

document.getElementById("search-form").addEventListener("submit", event => {
  event.preventDefault();
  const query = searchInput.value.trim();
  if (query) searchCafes(query);
});

document.querySelectorAll(".filter-chip").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter-chip").forEach(chip => chip.classList.remove("active"));
    button.classList.add("active");
    searchInput.value = button.dataset.query;
    searchCafes(button.dataset.query);
  });
});

document.getElementById("year").textContent = new Date().getFullYear();
renderCafes();
loadGoogleMaps();
