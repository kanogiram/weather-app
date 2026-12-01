/* BEGIN Sibora Berisha. */
let currentUnit = localStorage.getItem("tempUnit") || "C";
let temperatureChart = null;
let lastChartData = null;

function celsiusToFahrenheit(celsius) {
  return celsius * 9 / 5 + 32;
}

function convertTemperature(celsius) {
  if (currentUnit === "F") {
    return celsiusToFahrenheit(celsius);
  }
  return celsius;
}

function formatTemperature(celsius) {
  return Math.round(convertTemperature(celsius)) + "°" + currentUnit;
}

function refreshTemperatures() {
  const elements = document.querySelectorAll("[data-temp-c]");
  elements.forEach(function (element) {
    const celsius = parseFloat(element.dataset.tempC);
    if (!isNaN(celsius)) {
      element.textContent = formatTemperature(celsius);
    }
  });
}

function formatDayLabel(dateString) {
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString("en-US", { weekday: "short", day: "numeric" });
}

function convertList(temperatures) {
  return temperatures.map(function (celsius) {
    return Math.round(convertTemperature(celsius) * 10) / 10;
  });
}

function renderTemperatureChart(dates, maxTemps, minTemps) {
  lastChartData = { dates: dates, maxTemps: maxTemps, minTemps: minTemps };

  const canvas = document.getElementById("temperatureChart");
  if (!canvas || typeof Chart === "undefined") {
    return;
  }

  const labels = dates.map(formatDayLabel);
  const highs = convertList(maxTemps);
  const lows = convertList(minTemps);
  const unitText = "°" + currentUnit;

  if (temperatureChart) {
    temperatureChart.data.labels = labels;
    temperatureChart.data.datasets[0].data = highs;
    temperatureChart.data.datasets[0].label = "High (" + unitText + ")";
    temperatureChart.data.datasets[1].data = lows;
    temperatureChart.data.datasets[1].label = "Low (" + unitText + ")";
    temperatureChart.options.scales.y.title.text = "Temperature (" + unitText + ")";
    temperatureChart.update();
    return;
  }

  temperatureChart = new Chart(canvas, {
    type: "line",
    data: {
      labels: labels,
      datasets: [
        {
          label: "High (" + unitText + ")",
          data: highs,
          borderColor: "#dc3545",
          backgroundColor: "rgba(220, 53, 69, 0.15)",
          tension: 0.35,
          pointRadius: 4,
          fill: false
        },
        {
          label: "Low (" + unitText + ")",
          data: lows,
          borderColor: "#0d6efd",
          backgroundColor: "rgba(13, 110, 253, 0.15)",
          tension: 0.35,
          pointRadius: 4,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { position: "bottom" },
        tooltip: {
          callbacks: {
            label: function (context) {
              return context.dataset.label.split(" ")[0] + ": " + Math.round(context.parsed.y) + "°" + currentUnit;
            }
          }
        }
      },
      scales: {
        y: {
          title: { display: true, text: "Temperature (" + unitText + ")" }
        }
      }
    }
  });
}

function updateToggleButtons() {
  const celsiusButton = document.getElementById("unitCelsius");
  const fahrenheitButton = document.getElementById("unitFahrenheit");
  if (celsiusButton && fahrenheitButton) {
    celsiusButton.classList.toggle("active", currentUnit === "C");
    fahrenheitButton.classList.toggle("active", currentUnit === "F");
  }
}

function setUnit(unit) {
  if (unit === currentUnit) {
    return;
  }
  currentUnit = unit;
  localStorage.setItem("tempUnit", unit);
  updateToggleButtons();
  refreshTemperatures();
  if (lastChartData) {
    renderTemperatureChart(lastChartData.dates, lastChartData.maxTemps, lastChartData.minTemps);
  }
}

document.addEventListener("DOMContentLoaded", function () {
  const celsiusButton = document.getElementById("unitCelsius");
  const fahrenheitButton = document.getElementById("unitFahrenheit");

  if (celsiusButton) {
    celsiusButton.addEventListener("click", function () {
      setUnit("C");
    });
  }
  if (fahrenheitButton) {
    fahrenheitButton.addEventListener("click", function () {
      setUnit("F");
    });
  }

  updateToggleButtons();
});
/* END Sibora Berisha. */
