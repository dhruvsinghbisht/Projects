const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchButton = document.getElementById("searchButton");
const message = document.getElementById("message");
const locationResults = document.getElementById("locationResults");

const weatherDescriptions = {
    0: ["Clear sky", "☀️"],
    1: ["Mainly clear", "🌤️"],
    2: ["Partly cloudy", "⛅"],
    3: ["Overcast", "☁️"],
    45: ["Foggy", "🌫️"],
    48: ["Depositing rime fog", "🌫️"],
    51: ["Light drizzle", "🌦️"],
    53: ["Moderate drizzle", "🌦️"],
    55: ["Dense drizzle", "🌧️"],
    56: ["Light freezing drizzle", "🌧️"],
    57: ["Dense freezing drizzle", "🌧️"],
    61: ["Slight rain", "🌦️"],
    63: ["Moderate rain", "🌧️"],
    65: ["Heavy rain", "🌧️"],
    66: ["Light freezing rain", "🌧️"],
    67: ["Heavy freezing rain", "🌧️"],
    71: ["Slight snow", "🌨️"],
    73: ["Moderate snow", "❄️"],
    75: ["Heavy snow", "❄️"],
    77: ["Snow grains", "❄️"],
    80: ["Slight rain showers", "🌦️"],
    81: ["Moderate rain showers", "🌧️"],
    82: ["Violent rain showers", "⛈️"],
    85: ["Slight snow showers", "🌨️"],
    86: ["Heavy snow showers", "❄️"],
    95: ["Thunderstorm", "⛈️"],
    96: ["Thunderstorm with hail", "⛈️"],
    99: ["Thunderstorm with heavy hail", "⛈️"]
};

function getWeather(code) {
    return weatherDescriptions[code] || ["Unknown conditions", "🌡️"];
}

function setMessage(text, isError = false) {
    message.textContent = text;
    message.classList.toggle("error", isError);
}

function getRegionName(location) {
    // Open-Meteo uses admin1 for the first-level region:
    // state, province, department, governorate, etc., depending on country.
    return location.admin1 || location.admin2 || "";
}

function getLocationDetails(location) {
    const region = getRegionName(location);
    const parts = [region, location.country].filter(Boolean);
    return parts.join(", ");
}

function showLocationChoices(locations) {
    locationResults.replaceChildren();
    locationResults.hidden = false;

    locations.forEach((location) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "location-option";

        const name = document.createElement("strong");
        name.textContent = location.name;

        const details = document.createElement("span");
        const region = getLocationDetails(location);
        const extra = location.feature_code ? ` · ${location.feature_code}` : "";
        details.textContent = `${region || "Region not listed"}${extra}`;

        button.append(name, details);
        button.addEventListener("click", () => {
            locationResults.hidden = true;
            loadWeather(location);
        });

        locationResults.appendChild(button);
    });
}

async function searchCity(city) {
    setMessage("Searching worldwide locations...");
    locationResults.hidden = true;
    searchButton.disabled = true;

    try {
        // Search multiple matching places so the user can select
        // the correct city, state/province and country.
        const geocodingURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=10&language=en&format=json`;

        const response = await fetch(geocodingURL);

        if (!response.ok) {
            throw new Error("Location search is temporarily unavailable. Please try again.");
        }

        const data = await response.json();

        if (!data.results || data.results.length === 0) {
            throw new Error("No matching location found. Try another city or check the spelling.");
        }

        if (data.results.length === 1) {
            await loadWeather(data.results[0]);
        } else {
            showLocationChoices(data.results);
            setMessage(`Found ${data.results.length} matching locations. Select the correct one.`);
        }
    } catch (error) {
        setMessage(error.message || "Something went wrong. Please try again.", true);
    } finally {
        searchButton.disabled = false;
    }
}

async function loadWeather(location) {
    setMessage(`Loading weather for ${location.name}...`);
    locationResults.hidden = true;
    searchButton.disabled = true;

    try {
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}` +
            `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m` +
            `&hourly=temperature_2m,weather_code` +
            `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
            `&forecast_days=5&timezone=auto`;

        const response = await fetch(weatherURL);

        if (!response.ok) {
            throw new Error("Weather information could not be loaded. Please try again.");
        }

        const data = await response.json();

        if (!data.current || !data.hourly || !data.daily) {
            throw new Error("The weather service returned incomplete data.");
        }

        displayWeather(location, data);
        setMessage(`Weather updated for ${location.name}.`);
    } catch (error) {
        setMessage(error.message || "Unable to load weather for this location.", true);
    } finally {
        searchButton.disabled = false;
    }
}

function displayWeather(location, data) {
    const current = data.current;
    const [description, icon] = getWeather(current.weather_code);

    document.getElementById("cityName").textContent = location.name;
    document.getElementById("locationRegion").textContent =
        getLocationDetails(location) || "Location details unavailable";

    document.getElementById("weatherDescription").textContent = description;
    document.getElementById("weatherIcon").textContent = icon;
    document.getElementById("temperature").textContent =
        `${Math.round(current.temperature_2m)}°`;

    document.getElementById("feelsLike").textContent =
        `${Math.round(current.apparent_temperature)}°C`;

    document.getElementById("humidity").textContent =
        `${current.relative_humidity_2m}%`;

    document.getElementById("windSpeed").textContent =
        `${Math.round(current.wind_speed_10m)} km/h`;

    document.getElementById("precipitation").textContent =
        `${current.precipitation} mm`;

    document.getElementById("currentDate").textContent =
        new Date(current.time).toLocaleString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "UTC"
        });

    displayHourlyForecast(data.hourly, current.time);
    displayDailyForecast(data.daily);
}

function displayHourlyForecast(hourly, currentTime) {
    const container = document.getElementById("hourlyForecast");
    container.replaceChildren();

    const startIndex = Math.max(
        0,
        hourly.time.findIndex(time => time >= currentTime)
    );

    for (let i = startIndex; i < startIndex + 6 && i < hourly.time.length; i++) {
        const [description, icon] = getWeather(hourly.weather_code[i]);

        const time = new Date(hourly.time[i]).toLocaleTimeString("en-IN", {
            hour: "numeric",
            minute: "2-digit",
            timeZone: "UTC"
        });

        const card = document.createElement("div");
        card.className = "hour-card";

        const timeText = document.createElement("p");
        timeText.textContent = time;

        const iconText = document.createElement("div");
        iconText.className = "icon";
        iconText.textContent = icon;
        iconText.setAttribute("aria-label", description);

        const temperature = document.createElement("h3");
        temperature.textContent = `${Math.round(hourly.temperature_2m[i])}°C`;

        const condition = document.createElement("p");
        condition.textContent = description;

        card.append(timeText, iconText, temperature, condition);
        container.appendChild(card);
    }
}

function displayDailyForecast(daily) {
    const container = document.getElementById("dailyForecast");
    container.replaceChildren();

    for (let i = 0; i < daily.time.length; i++) {
        const [description, icon] = getWeather(daily.weather_code[i]);
        const [year, month, day] = daily.time[i].split("-").map(Number);
        const date = new Date(Date.UTC(year, month - 1, day));

        const dayName = date.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            timeZone: "UTC"
        });

        const item = document.createElement("div");
        item.className = "daily-item";

        const dayText = document.createElement("strong");
        dayText.textContent = dayName;

        const condition = document.createElement("span");
        condition.className = "condition";
        condition.textContent = `${icon} ${description}`;

        const temperatures = document.createElement("span");
        temperatures.className = "daily-temp";
        temperatures.textContent =
            `${Math.round(daily.temperature_2m_max[i])}° / ${Math.round(daily.temperature_2m_min[i])}°C`;

        item.append(dayText, condition, temperatures);
        container.appendChild(item);
    }
}

searchForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        setMessage("Please enter a city, state, province or country.", true);
        return;
    }

    searchCity(city);
});

document.addEventListener("click", function (event) {
    if (!locationResults.contains(event.target) && event.target !== cityInput) {
        locationResults.hidden = true;
    }
});

// Default location. Search can be used for locations worldwide.
searchCity("New Delhi");
