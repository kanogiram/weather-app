/* BEGIN Enis Popovic. */
(function () {
  const weatherCodes = {
    0: ["Clear sky", "☀️"],
    1: ["Mainly clear", "🌤️"],
    2: ["Partly cloudy", "⛅"],
    3: ["Overcast", "☁️"],
    45: ["Fog", "🌫️"],
    48: ["Freezing fog", "🌫️"],
    51: ["Light drizzle", "🌦️"],
    53: ["Moderate drizzle", "🌦️"],
    55: ["Heavy drizzle", "🌧️"],
    56: ["Light freezing drizzle", "🌧️"],
    57: ["Heavy freezing drizzle", "🌧️"],
    61: ["Light rain", "🌧️"],
    63: ["Moderate rain", "🌧️"],
    65: ["Heavy rain", "🌧️"],
    66: ["Light freezing rain", "🌧️"],
    67: ["Heavy freezing rain", "🌧️"],
    71: ["Light snow", "❄️"],
    73: ["Moderate snow", "❄️"],
    75: ["Heavy snow", "❄️"],
    77: ["Snow grains", "❄️"],
    80: ["Light rain showers", "🌦️"],
    81: ["Moderate rain showers", "🌧️"],
    82: ["Heavy rain showers", "🌧️"],
    85: ["Light snow showers", "🌨️"],
    86: ["Heavy snow showers", "🌨️"],
    95: ["Thunderstorm", "⛈️"],
    96: ["Thunderstorm with light hail", "⛈️"],
    99: ["Thunderstorm with heavy hail", "⛈️"]
  };

  function getWeatherCondition(code, isDay = 1) {
    const details = weatherCodes[code] || ["Weather unavailable", "🌡️"];
    let icon = details[1];

    if (isDay === 0 && (code === 0 || code === 1)) {
      icon = "🌙";
    }

    return { description: details[0], icon: icon };
  }

  function formatTemperature(celsius, unit = "C") {
    if (typeof celsius !== "number" || !Number.isFinite(celsius)) {
      return "--";
    }

    const temperature = unit === "F" ? (celsius * 9) / 5 + 32 : celsius;
    return `${Math.round(temperature)}°${unit === "F" ? "F" : "C"}`;
  }

  function formatLocalTime(dateTime) {
    if (typeof dateTime !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(dateTime)) {
      return "--";
    }

    const hour = Number(dateTime.slice(11, 13));
    const minutes = dateTime.slice(14, 16);

    if (hour > 23 || Number(minutes) > 59) {
      return "--";
    }

    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${hour < 12 ? "AM" : "PM"}`;
  }

  async function fetchWeather(latitude, longitude, signal) {
    if (
      !Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
      !Number.isFinite(longitude) || longitude < -180 || longitude > 180
    ) {
      throw new Error("Invalid city coordinates.");
    }

    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", latitude);
    url.searchParams.set("longitude", longitude);
    url.searchParams.set("current", "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day");
    url.searchParams.set("daily", "temperature_2m_max,temperature_2m_min,weather_code,sunrise,sunset");
    url.searchParams.set("timezone", "auto");
    url.searchParams.set("forecast_days", "7");
    url.searchParams.set("temperature_unit", "celsius");
    url.searchParams.set("wind_speed_unit", "kmh");

    const response = await fetch(url.toString(), { signal: signal });

    if (!response.ok) {
      throw new Error(`Weather service error (${response.status}). Please try again.`);
    }

    const data = await response.json();

    if (data && data.error) {
      throw new Error(data.reason || "Weather service returned an error.");
    }

    const currentFields = ["temperature_2m", "apparent_temperature", "relative_humidity_2m", "wind_speed_10m", "weather_code", "is_day"];
    const dailyFields = ["time", "temperature_2m_max", "temperature_2m_min", "weather_code", "sunrise", "sunset"];

    if (
      !data || !data.current || !data.daily ||
      typeof data.current.time !== "string" ||
      !currentFields.every(field => Number.isFinite(data.current[field])) ||
      !dailyFields.every(field => Array.isArray(data.daily[field]) && data.daily[field].length === 7) ||
      !data.daily.temperature_2m_max.every(Number.isFinite) ||
      !data.daily.temperature_2m_min.every(Number.isFinite) ||
      !data.daily.weather_code.every(Number.isFinite) ||
      !data.daily.time.every(value => typeof value === "string") ||
      !data.daily.sunrise.every(value => typeof value === "string") ||
      !data.daily.sunset.every(value => typeof value === "string")
    ) {
      throw new Error("Weather data is incomplete. Please try another city.");
    }

    return data;
  }

  function renderCurrentWeather(data, cityName, unit = "C") {
    const section = document.getElementById("current-weather-content") || document.getElementById("current-weather");

    if (!section) {
      throw new Error('Add an element with id="current-weather-content" or id="current-weather" to index.html.');
    }

    if (!data || !data.current || !data.daily) {
      throw new Error("Current weather information is missing.");
    }

    const current = data.current;
    const daily = data.daily;
    const date = typeof current.time === "string" ? current.time.slice(0, 10) : "";
    const dayIndex = Array.isArray(daily.time) ? daily.time.indexOf(date) : -1;
    const today = dayIndex >= 0 ? dayIndex : 0;
    const condition = getWeatherCondition(current.weather_code, current.is_day);

    section.innerHTML = `
      <div class="card border-0 shadow-sm rounded-4">
        <div class="card-body p-4 p-md-5">
          <div class="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
            <div>
              <p class="text-uppercase text-secondary fw-semibold mb-2">Current conditions</p>
              <h2 class="h3 fw-bold mb-1" data-current-city></h2>
              <p class="text-secondary mb-0" data-current-updated></p>
            </div>
            <div class="text-center">
              <span class="display-3" role="img" data-current-icon></span>
              <p class="mb-0 fw-semibold" data-current-condition></p>
            </div>
          </div>

          <div class="d-flex flex-wrap align-items-end gap-3 mb-4">
            <p class="display-3 fw-bold lh-1 mb-0" data-current-temperature></p>
            <p class="fs-5 text-secondary mb-1">Feels like <span data-current-feels></span></p>
          </div>

          <div class="row g-3">
            <div class="col-6 col-md-3">
              <div class="bg-body-tertiary rounded-3 p-3 h-100">
                <p class="text-secondary mb-1">Wind</p>
                <p class="h5 fw-bold mb-0" data-current-wind></p>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="bg-body-tertiary rounded-3 p-3 h-100">
                <p class="text-secondary mb-1">Humidity</p>
                <p class="h5 fw-bold mb-0" data-current-humidity></p>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="bg-body-tertiary rounded-3 p-3 h-100">
                <p class="text-secondary mb-1">Sunrise</p>
                <p class="h5 fw-bold mb-0" data-current-sunrise></p>
              </div>
            </div>
            <div class="col-6 col-md-3">
              <div class="bg-body-tertiary rounded-3 p-3 h-100">
                <p class="text-secondary mb-1">Sunset</p>
                <p class="h5 fw-bold mb-0" data-current-sunset></p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    function show(selector, value) {
      section.querySelector(selector).textContent = value;
    }

    show("[data-current-city]", typeof cityName === "string" && cityName.trim() ? cityName.trim() : "Selected city");
    show("[data-current-updated]", `Updated ${formatLocalTime(current.time)} (city time)`);
    show("[data-current-icon]", condition.icon);
    section.querySelector("[data-current-icon]").setAttribute("aria-label", condition.description);
    show("[data-current-condition]", condition.description);
    show("[data-current-temperature]", formatTemperature(current.temperature_2m, unit));
    show("[data-current-feels]", formatTemperature(current.apparent_temperature, unit));
    show("[data-current-wind]", Number.isFinite(current.wind_speed_10m) ? `${Math.round(current.wind_speed_10m)} km/h` : "--");
    show("[data-current-humidity]", Number.isFinite(current.relative_humidity_2m) ? `${Math.round(current.relative_humidity_2m)}%` : "--");
    show("[data-current-sunrise]", formatLocalTime(daily.sunrise?.[today]));
    show("[data-current-sunset]", formatLocalTime(daily.sunset?.[today]));
  }

  window.WeatherModule = {
    fetchWeather: fetchWeather,
    renderCurrentWeather: renderCurrentWeather,
    getWeatherCondition: getWeatherCondition,
    formatTemperature: formatTemperature
  };
})();
/* END Enis Popovic. */
