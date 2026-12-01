/* BEGIN Sibora Berisha. */
// Connects the pieces: search (main.js) -> geocoding -> weather (current-weather.js)
// -> current weather card + temperature chart (chart-units.js).

async function findCity(city) {
  const url = "https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&format=json&name=" +
    encodeURIComponent(city);

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("City search failed. Please try again.");
  }

  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new Error('City "' + city + '" was not found. Check the spelling and try again.');
  }

  const place = data.results[0];
  return {
    name: place.country ? place.name + ", " + place.country : place.name,
    latitude: place.latitude,
    longitude: place.longitude
  };
}

// main.js calls this function when the search form is submitted.
async function getWeatherByCity(city) {
  const place = await findCity(city);
  const data = await WeatherModule.fetchWeather(place.latitude, place.longitude);

  WeatherModule.renderCurrentWeather(data, place.name, currentUnit);

  // Mark the temperatures so the °C/°F toggle can update them.
  const temperature = document.querySelector("[data-current-temperature]");
  const feelsLike = document.querySelector("[data-current-feels]");
  if (temperature) {
    temperature.dataset.tempC = data.current.temperature_2m;
  }
  if (feelsLike) {
    feelsLike.dataset.tempC = data.current.apparent_temperature;
  }

  renderTemperatureChart(data.daily.time, data.daily.temperature_2m_max, data.daily.temperature_2m_min);
  refreshTemperatures();

  return data;
}
/* END Sibora Berisha. */
