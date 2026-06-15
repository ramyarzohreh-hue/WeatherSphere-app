// =====================
// ELEMENTS
// =====================
const heroTemp =
  document.getElementById("heroTemp");

const heroCity =
  document.getElementById("heroCity");

const heroCondition =
  document.getElementById("heroCondition");
const cityInput = document.getElementById("cityInput");
const suggestions = document.getElementById("suggestions");
const result = document.getElementById("weatherResult");
const themeToggle = document.getElementById("themeToggle");
const locationBtn = document.getElementById("locationBtn");
const searchBtn = document.getElementById("searchBtn");
let favorites =
  JSON.parse(localStorage.getItem("favorites")) || [];

let recentCities =
  JSON.parse(localStorage.getItem("recentCities")) || [];
let selectedSuggestionIndex = -1;
let suggestionElements = [];

// =====================
// ENTER KEY
// =====================
cityInput.addEventListener("keydown", (event) => {

  if (event.key === "Enter" && suggestionElements.length === 0) {
  triggerSearch();
  return;
}

  // Arrow Down
  if (event.key === "ArrowDown") {

    event.preventDefault();

    selectedSuggestionIndex++;

    if (selectedSuggestionIndex >= suggestionElements.length) {
      selectedSuggestionIndex = 0;
    }

    updateSelection();

  suggestionElements.forEach((item, index) => {

    item.classList.remove("selected");

    if (index === selectedSuggestionIndex) {

      item.classList.add("selected");

      item.scrollIntoView({
        block: "nearest"
      });

    }

  });
  }

  // Arrow Up
  else if (event.key === "ArrowUp") {

    event.preventDefault();

    selectedSuggestionIndex--;

    if (selectedSuggestionIndex < 0) {
      selectedSuggestionIndex =
        suggestionElements.length - 1;
    }

    updateSelection();
  }

  // Enter
  else if (event.key === "Enter") {

    event.preventDefault();

    if (selectedSuggestionIndex >= 0) {
      suggestionElements[selectedSuggestionIndex].click();
    } else {
      triggerSearch();
    }
  }

});
// =====================
// SEARCH BUTTON
// =====================
searchBtn.addEventListener("click", () => {
  triggerSearch();
});

// =====================
// SEARCH CONTROLLER
// =====================
function triggerSearch() {

  const lat = cityInput.dataset.lat;
  const lon = cityInput.dataset.lon;
  const cityName = cityInput.value.trim();

  getWeather(lat, lon, cityName);

}

// =====================
// WEATHER FUNCTION
// =====================
async function getWeather(lat, lon, cityName) {

  if (!cityName) {
saveRecentCity(cityName);
    result.innerHTML = `
      <div class="error-box">
        ❌ Please enter a city name
      </div>
    `;

    return;
  }

 result.innerHTML = `

  <div class="loading-card">

    <div class="spinner"></div>

    <div class="skeleton skeleton-city"></div>

    <div class="skeleton skeleton-temp"></div>

    <div class="skeleton skeleton-card"></div>

    <div class="skeleton skeleton-card"></div>

    <div class="skeleton skeleton-card"></div>

  </div>

`;
  try {

    // اگر شهر از autocomplete انتخاب نشده باشد
    if (!lat || !lon) {

      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1`
      );

      const geoData = await geoRes.json();
console.log(geoData);
      if (!geoData.results || geoData.results.length === 0) {

        result.innerHTML = `
          <div class="error-box">
            ❌ City not found
          </div>
        `;

        return;
      }

      lat = geoData.results[0].latitude;
      lon = geoData.results[0].longitude;
      cityName = geoData.results[0].name;
    }

    const weatherUrl =
`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto`;

    const res = await fetch(weatherUrl);
    const data = await res.json();
console.log("City:", cityName);
console.log("Current:", data.current);
    if (!data.current) {

      result.innerHTML = `
        <div class="error-box">
          ❌ Weather data unavailable
        </div>
      `;

      return;
    }

    const temp = data.current.temperature_2m;
    const feelsLike = data.current.apparent_temperature;
    const humidity = data.current.relative_humidity_2m;
    const wind = data.current.wind_speed_10m;
    const code = data.current.weather_code;
    const time = data.current.time;
    const currentHour = new Date(time).getHours();
    const daily = data.daily;
const sunrise = daily.sunrise[0];
const sunset = daily.sunset[0];
// Weather Animations
removeWeatherEffects();

// Night
if (
  currentHour >= 20 ||
  currentHour < 6
) {
  removeWeatherEffects();
}

// Rain
else if (
  code === 61 ||
  code === 63 ||
  code === 65 ||
  code === 80 ||
  code === 81 ||
  code === 82
) {
  createRain();
}

// Snow
else if (
  code === 71 ||
  code === 73 ||
  code === 75
) {
  createSnow();
}

// Sunny
else if (
  code === 0 ||
  code === 1
) {
  createSun();
}
    function getWeatherCondition(code) {

      const conditions = {
        0: "☀️ Clear Sky",
        1: "🌤 Mainly Clear",
        2: "⛅ Partly Cloudy",
        3: "☁️ Overcast",
        45: "🌫 Fog",
        48: "🌫 Dense Fog",
        51: "🌦 Light Drizzle",
        53: "🌦 Moderate Drizzle",
        55: "🌦 Heavy Drizzle",
        61: "🌧 Light Rain",
        63: "🌧 Rain",
        65: "🌧 Heavy Rain",
        71: "❄️ Light Snow",
        73: "❄️ Snow",
        75: "❄️ Heavy Snow",
        80: "🌦 Rain Showers",
        81: "🌧 Heavy Showers",
        82: "🌧 Violent Rain",
        95: "⛈ Thunderstorm"
      };

      return conditions[code] || "🌍 Unknown";
    }

    function getDayName(dateString) {

      const date = new Date(dateString);

      return date.toLocaleDateString("en-US", {
        weekday: "short"
      });
    }

    const condition = getWeatherCondition(code);
    heroTemp.textContent =
  `${Math.round(temp)}°`;

heroCity.textContent =
  cityName;

heroCondition.textContent =
  condition;
    const weatherIcon = getWeatherIcon(code);

    let forecastHTML = "";

    if (daily) {

      for (let i = 0; i < Math.min(7, daily.time.length); i++) {

        forecastHTML += `
          <div class="forecast-item">
${getWeatherIcon(
  data.daily.weather_code[i]
)}
            <span>
              ${i === 0 ? "Today" : getDayName(daily.time[i])}
            </span>

            <span>
              ${Math.round(daily.temperature_2m_max[i])}°
              /
              ${Math.round(daily.temperature_2m_min[i])}°
            </span>

          </div>
        `;
      }
    }

    const formattedTime = new Date(time).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });
let hourlyHTML = "";

for (let i = 0; i < 24; i++) {

  const hour = new Date(data.hourly.time[i]);

  hourlyHTML += `
    <div class="hour-item">

      <div>
        ${hour.toLocaleTimeString([], {
          hour: "numeric"
        })}
      </div>

      <div>
        ${Math.round(data.hourly.temperature_2m[i])}°
      </div>

    </div>
  `;
}
    result.innerHTML = `
      <div class="weather-card">

        <div class="city">
          ${cityName}
        </div>
<button
  class="favorite-btn"
  onclick="addFavorite('${cityName}')"
>
⭐
</button>
        <div class="condition">
          ${condition}
        </div>

        <div class="temp">
          ${Math.round(temp)}°
        </div>

        <div class="feels-like">
          Feels like ${Math.round(feelsLike)}°
        </div>

        <div class="weather-grid">

          <div class="info-box">
            <span>💧</span>
            <h3>${humidity}%</h3>
            <p>Humidity</p>
          </div>

          <div class="info-box">
            <span>💨</span>
            <h3>${Math.round(wind)}</h3>
            <p>km/h Wind</p>
          </div>

        </div>

        <div class="time">
          🕒 ${formattedTime}
        </div>
        <div class="sun-card">

  <div class="sun-item">
    🌅 Sunrise
    <strong>
      ${new Date(sunrise).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      })}
    </strong>
  </div>

  <div class="sun-item">
    🌇 Sunset
    <strong>
      ${new Date(sunset).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      })}
    </strong>
  </div>

</div>
<div class="hourly-section">

  <h3>Hourly Forecast</h3>

  <div class="hourly-scroll">

    ${hourlyHTML}

  </div>

</div>
        <div class="forecast">

          <h3>7-Day Forecast</h3>

          ${forecastHTML}

        </div>

      </div>
    `;

changeBackground(code, currentHour);
  } catch (err) {

    console.error(err);

    result.innerHTML = `
      <div class="error-box">
        ❌ ${err.message}
      </div>
    `;
  }
}
// =====================
// BACKGROUND
// =====================
function changeBackground(code, currentHour) {
  const body = document.body;
  // Night Mode
if (currentHour >= 20 || currentHour < 6) {

  body.style.background =
    "linear-gradient(180deg,#0f2027,#203a43,#2c5364)";

  return;
}

  // Clear Sky
  if (code === 0) {

    body.style.background =
      "linear-gradient(180deg,#4facfe,#00f2fe)";

  }

  // Partly Cloudy
  else if (
    code === 1 ||
    code === 2
  ) {

    body.style.background =
      "linear-gradient(180deg,#89f7fe,#66a6ff)";

  }

  // Cloudy
  else if (
    code === 3
  ) {

    body.style.background =
      "linear-gradient(180deg,#757f9a,#d7dde8)";

  }

  // Fog
  else if (
    code === 45 ||
    code === 48
  ) {

    body.style.background =
      "linear-gradient(180deg,#606c88,#3f4c6b)";

  }

  // Rain
  else if (
    code === 51 ||
    code === 53 ||
    code === 55 ||
    code === 61 ||
    code === 63 ||
    code === 65 ||
    code === 80 ||
    code === 81 ||
    code === 82
  ) {

    body.style.background =
      "linear-gradient(180deg,#2c3e50,#4ca1af)";

  }

  // Snow
  else if (
    code === 71 ||
    code === 73 ||
    code === 75
  ) {

    body.style.background =
      "linear-gradient(180deg,#e6dada,#274046)";

  }

  // Thunderstorm
  else if (
    code === 95
  ) {

    body.style.background =
      "linear-gradient(180deg,#232526,#414345)";

  }

  else {

    body.style.background =
      "linear-gradient(180deg,#4facfe,#00f2fe)";
  }
}
// =====================
// DARK MODE
// =====================
themeToggle.addEventListener("click", () => {

  document.body.classList.toggle("dark-mode");

  if (document.body.classList.contains("dark-mode")) {

    localStorage.setItem("theme", "dark");
    themeToggle.textContent = "☀️ Light Mode";

  } else {

    localStorage.setItem("theme", "light");
    themeToggle.textContent = "🌙 Dark Mode";

  }

});

if (localStorage.getItem("theme") === "dark") {

  document.body.classList.add("dark-mode");
  themeToggle.textContent = "☀️ Light Mode";

}

// =====================
// CLEAR OLD COORDINATES
// =====================
cityInput.addEventListener("input", () => {

  delete cityInput.dataset.lat;
  delete cityInput.dataset.lon;

});

// =====================
// AUTOCOMPLETE
// =====================
cityInput.addEventListener("input", async () => {

  const value = cityInput.value.trim();

  suggestions.innerHTML = "";

  if (value.length < 2) return;

  try {

    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(value)}&count=5`
    );

    const data = await res.json();
if (!data.results) return;

suggestions.innerHTML = "";
selectedSuggestionIndex = -1;
suggestionElements = [];

data.results.forEach(item => {

      const div = document.createElement("div");

      div.className = "suggestion-item";

      div.textContent =
        `${item.name}, ${item.country}`;

     div.addEventListener("click", () => {

  cityInput.value = item.name;

  cityInput.dataset.lat = item.latitude;
  cityInput.dataset.lon = item.longitude;

  suggestions.innerHTML = "";

  selectedSuggestionIndex = -1;
  suggestionElements = [];

});
      suggestions.appendChild(div);
      suggestionElements.push(div);

    });

  } catch (err) {

    console.log("Autocomplete error:", err);

  }

});

// =====================
// CLOSE SUGGESTIONS
// =====================
document.addEventListener("click", (event) => {

  if (
    !cityInput.contains(event.target) &&
    !suggestions.contains(event.target)
  ) {

    suggestions.innerHTML = "";
    selectedSuggestionIndex = -1;
    suggestionElements = [];

  }

});
function updateSelection() {

  suggestionElements.forEach((item, index) => {

    item.classList.remove("selected");

    if (index === selectedSuggestionIndex) {

      item.classList.add("selected");

      item.scrollIntoView({
        block: "nearest"
      });

    }

  });

}// =====================
// CURRENT LOCATION
// =====================

locationBtn.addEventListener("click", () => {

  if (!navigator.geolocation) {

    result.innerHTML = `
      <div class="error-box">
        ❌ Geolocation not supported
      </div>
    `;

    return;
  }

  result.innerHTML = `
    <div class="spinner"></div>
    <p>Getting your location...</p>
  `;

  navigator.geolocation.getCurrentPosition(

    (position) => {

      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      getWeather(lat, lon, "My Location");
    },

    () => {

      result.innerHTML = `
        <div class="error-box">
          ❌ Location permission denied
        </div>
      `;
    }

  );

});function createRain() {

  removeWeatherEffects();

  const rain = document.createElement("div");
  rain.className = "rain";

  for (let i = 0; i < 100; i++) {

    const drop = document.createElement("div");

    drop.className = "drop";

    drop.style.left = Math.random() * 100 + "%";

    drop.style.animationDuration =
      (0.5 + Math.random()) + "s";

    rain.appendChild(drop);
  }

  document.body.appendChild(rain);
}function removeWeatherEffects() {

  document
    .querySelectorAll(".rain,.snow,.sun-effect")
    .forEach(el => el.remove());
}function createSnow() {

  removeWeatherEffects();

  const snow = document.createElement("div");

  snow.className = "snow";

  for (let i = 0; i < 50; i++) {

    const flake = document.createElement("div");

    flake.className = "flake";

    flake.innerHTML = "❄";

    flake.style.left =
      Math.random() * 100 + "%";

    flake.style.animationDuration =
      (4 + Math.random() * 4) + "s";

    snow.appendChild(flake);
  }

  document.body.appendChild(snow);
}function createSun() {

  removeWeatherEffects();

  const sun = document.createElement("div");

  sun.className = "sun-effect";

  document.body.appendChild(sun);
}function saveRecentCity(city) {

  recentCities =
    recentCities.filter(c => c !== city);

  recentCities.unshift(city);

  if (recentCities.length > 5) {
    recentCities.pop();
  }

  localStorage.setItem(
    "recentCities",
    JSON.stringify(recentCities)
  );

  renderRecentCities();
}function renderRecentCities() {

  const section =
    document.getElementById("recentSection");

  if (recentCities.length === 0) {

    section.innerHTML = "";

    return;
  }

  section.innerHTML = `
    <h3>🕒 Recent Searches</h3>
  `;

  recentCities.forEach(city => {

    const btn =
      document.createElement("button");

    btn.textContent = city;

    btn.onclick = () => {

      cityInput.value = city;

      triggerSearch();
    };

    section.appendChild(btn);
  });
}function renderFavorites() {

  const section =
    document.getElementById("favoritesSection");

  if (favorites.length === 0) {

    section.innerHTML = "";

    return;
  }

  section.innerHTML = `
    <h3>⭐ Favorites</h3>
  `;

  favorites.forEach(city => {

    const btn =
      document.createElement("button");

    btn.textContent = city;

    btn.onclick = () => {

      cityInput.value = city;

      triggerSearch();
    };

    section.appendChild(btn);
  });
}function addFavorite(city) {

  if (!favorites.includes(city)) {

    favorites.push(city);

    localStorage.setItem(
      "favorites",
      JSON.stringify(favorites)
    );

    renderFavorites();
  }
}renderFavorites();
renderRecentCities();
function getWeatherIcon(code) {

  if (code === 0)
    return "icons/sun.svg";

  if (code === 1 || code === 2)
    return "icons/cloud.svg";

  if (code === 3)
    return "icons/cloud.svg";

  if (code === 45 || code === 48)
    return "icons/fog.svg";

  if (
    code === 51 ||
    code === 53 ||
    code === 55 ||
    code === 61 ||
    code === 63 ||
    code === 65 ||
    code === 80 ||
    code === 81 ||
    code === 82
  )
    return "icons/rain.svg";

  if (
    code === 71 ||
    code === 73 ||
    code === 75
  )
    return "icons/snow.svg";

  if (
    code === 95 ||
    code === 96 ||
    code === 99
  )
    return "icons/storm.svg";

  return "icons/cloud.svg";
}
 window.addEventListener("load", () => {

  navigator.geolocation.getCurrentPosition(

    (position) => {

      const lat =
        position.coords.latitude;

      const lon =
        position.coords.longitude;

      getWeather(
        lat,
        lon,
        "My Location"
      );

    },

    () => {

      heroCity.textContent =
        "Search a city";

      heroCondition.textContent =
        "Weather Forecast";

    }

  );

});