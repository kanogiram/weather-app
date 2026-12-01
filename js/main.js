
/* BEGIN Anese Kastrati. */

const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchError = document.getElementById("search-error");
const searchStatus = document.getElementById("search-status");
const searchButton = document.getElementById("search-button");

function showError(message) {
    searchError.textContent = message;
    searchError.classList.remove("d-none");
    searchStatus.textContent = "";
}

function clearMessages() {
    searchError.textContent = "";
    searchError.classList.add("d-none");
    searchStatus.textContent = "";
}

function validateCity(city) {
    if (city === "") {
        return "Please enter a city name.";
    }

    if (city.length < 2) {
        return "Please enter a valid city name.";
    }

    if (!/^[\p{L}\p{M}\s.'-]+$/u.test(city)) {
        return "Please enter a city name using letters only.";
    }

    return "";
}

async function handleSearch(event) {
    event.preventDefault();

    clearMessages();

    const city = cityInput.value.trim();

    const validationError = validateCity(city);

    if (validationError) {
        showError(validationError);
        cityInput.focus();
        return;
    }

    searchButton.disabled = true;
    searchStatus.textContent = "Searching for " + city + "...";

    try {
        if (typeof getWeatherByCity !== "function") {
            throw new Error("Weather service is not connected yet.");
        }

        await getWeatherByCity(city);

        clearMessages();

    } catch (error) {
        showError(error.message || "Unable to retrieve weather data. Please try again.");
    } finally {
        searchButton.disabled = false;
    }
}

searchForm.addEventListener("submit", handleSearch);

/* END Anese Kastrati. */
