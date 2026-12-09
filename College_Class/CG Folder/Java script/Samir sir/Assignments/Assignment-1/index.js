// State variables
let currentLatitude = null;
let currentLongitude = null;
let currentLocationName = null;
let autoRefreshInterval = null;
let isAutoRefreshEnabled = true;

// DOM Elements
const elements = {
    cityInput: document.getElementById('cityInput'),
    searchBtn: document.getElementById('searchBtn'),
    saveCityBtn: document.getElementById('saveCityBtn'),
    liveLocationBtn: document.getElementById('liveLocationBtn'),
    searchCityBtn: document.getElementById('searchCityBtn'),
    refreshBtn: document.getElementById('refreshBtn'),
    autoRefreshToggle: document.getElementById('autoRefreshToggle'),
    errorBanner: document.getElementById('errorBanner'),
    error: document.getElementById('error'),
    loading: document.getElementById('loading'),
    weatherResult: document.getElementById('weatherResult'),
    locationStatus: document.getElementById('locationStatus'),
    statusText: document.getElementById('statusText'),
    savedCities: document.getElementById('savedCities'),
    locationName: document.getElementById('locationName'),
    coordinates: document.getElementById('coordinates'),
    weatherIcon: document.getElementById('weatherIcon'),
    temperature: document.getElementById('temperature'),
    description: document.getElementById('description'),
    feelsLike: document.getElementById('feelsLike'),
    humidity: document.getElementById('humidity'),
    windSpeed: document.getElementById('windSpeed'),
    pressure: document.getElementById('pressure'),
    hourlyForecast: document.getElementById('hourlyForecast'),
    lastUpdated: document.getElementById('lastUpdated')
};

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    loadSavedCities();
    loadAutoRefreshSetting();
    setupAutoRefreshToggle();
    setupEventListeners();
    
    // Load last viewed city from localStorage
    const lastCity = localStorage.getItem('lastViewedCity');
    if (lastCity) {
        try {
            const cityData = JSON.parse(lastCity);
            getCoordinatesForCity(cityData.name, cityData.lat, cityData.lon);
        } catch (e) {
            console.error('Error loading last city:', e);
        }
    } else {
        // Default to London if no city is saved
        setTimeout(() => {
            getCoordinatesForCity("London");
        }, 500);
    }
});

// Setup event listeners
function setupEventListeners() {
    elements.searchBtn.addEventListener('click', searchWeatherByCity);
    elements.saveCityBtn.addEventListener('click', toggleSaveCity);
    elements.liveLocationBtn.addEventListener('click', getLiveLocationWeather);
    elements.searchCityBtn.addEventListener('click', searchWeatherByCity);
    elements.refreshBtn.addEventListener('click', refreshWeather);
    
    elements.cityInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchWeatherByCity();
        }
    });
    
    elements.autoRefreshToggle.addEventListener('change', function() {
        isAutoRefreshEnabled = this.checked;
        localStorage.setItem('autoRefreshEnabled', this.checked.toString());
        
        if (this.checked) {
            startAutoRefresh();
        } else {
            stopAutoRefresh();
        }
    });
}

// City search functionality
function searchWeatherByCity() {
    const cityInput = elements.cityInput.value.trim();
    
    if (!cityInput) {
        showErrorBanner('Please enter a city name');
        return;
    }
    
    getCoordinatesForCity(cityInput);
}

// Get coordinates for a city name
function getCoordinatesForCity(cityName, lat = null, lon = null) {
    console.log("📍 Looking up city:", cityName);
    
    hideError();
    hideWeatherResult();
    showLoading();
    elements.cityInput.value = cityName;
    
    if (lat && lon) {
        // Direct coordinates provided
        getWeatherData(lat, lon, cityName);
        return;
    }
    
    // Use Open-Meteo geocoding API
    const geocodeUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;
    
    fetch(geocodeUrl)
        .then(response => {
            if (!response.ok) throw new Error('City not found');
            return response.json();
        })
        .then(data => {
            if (!data.results || data.results.length === 0) {
                throw new Error('City not found');
            }
            
            const city = data.results[0];
            console.log("✅ City found:", city);
            getWeatherData(city.latitude, city.longitude, city.name);
        })
        .catch(error => {
            console.error('❌ Geocoding error:', error);
            hideLoading();
            showError(`City not found: "${cityName}". Please try another city.`);
        });
}

// Live location weather
async function getLiveLocationWeather() {
    console.log("🚀 Starting live location weather detection...");
    
    hideError();
    hideWeatherResult();
    showLoading();
    updateLocationStatus("Finding your location...");
    
    if (!navigator.geolocation) {
        showError("Your browser doesn't support geolocation. Please update your browser.");
        return;
    }

    try {
        updateLocationStatus("Getting your precise location...");
        
        const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            });
        });

        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;
        const accuracy = position.coords.accuracy;
        
        console.log(`📍 Location found: ${latitude}, ${longitude} (Accuracy: ${accuracy}m)`);
        updateLocationStatus(`Location found! Accuracy: ${Math.round(accuracy)} meters`);

        updateLocationStatus("Fetching live weather data...");
        await getWeatherData(latitude, longitude);

    } catch (error) {
        console.error("❌ Location error:", error);
        handleLocationError(error);
    }
}

// Get weather data from Open-Meteo API
function getWeatherData(latitude, longitude, cityName = null) {
    console.log("🌤️ Getting weather data from API...");
    console.log("📍 Coordinates:", latitude, longitude);
    
    // Store current coordinates
    currentLatitude = latitude;
    currentLongitude = longitude;
    
    // API URL with proper parameters
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,pressure_msl,wind_speed_10m,weather_code&hourly=temperature_2m,weather_code&timezone=auto`;
    
    console.log("🌐 Calling Weather API:", weatherUrl);
    
    fetch(weatherUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Weather API error: ${response.status}`);
            }
            return response.json();
        })
        .then(weatherData => {
            console.log("✅ Weather data received:", weatherData);
            
            // Get location name if not provided
            if (!cityName) {
                getLocationName(latitude, longitude)
                    .then(locationName => {
                        currentLocationName = locationName;
                        displayWeatherData(locationName, latitude, longitude, weatherData);
                        updateSaveButtonState();
                        saveLastViewedCity(locationName, latitude, longitude);
                    })
                    .catch(() => {
                        currentLocationName = `Location (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`;
                        displayWeatherData(currentLocationName, latitude, longitude, weatherData);
                        updateSaveButtonState();
                        saveLastViewedCity(currentLocationName, latitude, longitude);
                    });
            } else {
                currentLocationName = cityName;
                displayWeatherData(cityName, latitude, longitude, weatherData);
                updateSaveButtonState();
                saveLastViewedCity(cityName, latitude, longitude);
            }
        })
        .catch(error => {
            console.error("❌ Weather API error:", error);
            hideLoading();
            showError(`Failed to get weather data: ${error.message}. Please try again.`);
        });
}

// Get location name from coordinates
async function getLocationName(latitude, longitude) {
    try {
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/reverse?latitude=${latitude}&longitude=${longitude}&language=en&format=json`;
        
        const response = await fetch(geoUrl);
        
        if (!response.ok) {
            throw new Error('Geocoding failed');
        }
        
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
            const location = data.results[0];
            let name = location.name || "";
            
            if (location.admin1 && location.admin1 !== location.name) {
                name += name ? `, ${location.admin1}` : location.admin1;
            }
            if (location.country && location.country !== location.name) {
                name += name ? `, ${location.country}` : location.country;
            }
            
            if (!name.trim()) {
                name = `Location (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`;
            }
            
            return name;
        }
        
        return `Location (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`;
        
    } catch (error) {
        console.error("❌ Geocoding error:", error);
        throw error;
    }
}

// Display weather data
function displayWeatherData(locationName, latitude, longitude, weatherData) {
    console.log("🎨 Displaying weather data...");
    
    const current = weatherData.current;
    
    if (!current) {
        console.error("❌ No current weather data available");
        showError("No weather data available. Please try again.");
        hideLoading();
        return;
    }
    
    console.log("📊 Current weather data:", current);
    
    // Update location information
    elements.locationName.textContent = locationName;
    elements.coordinates.textContent = 
        `Latitude: ${latitude.toFixed(4)}, Longitude: ${longitude.toFixed(4)}`;
    
    // Update weather information
    const temperature = current.temperature_2m;
    elements.temperature.textContent = 
        temperature !== undefined ? `${Math.round(temperature)}°C` : '--°C';
    
    const weatherInfo = getWeatherDescriptionAndIcon(current.weather_code);
    elements.description.textContent = weatherInfo.description;
    elements.weatherIcon.innerHTML = `<i class="fas fa-${weatherInfo.icon}"></i>`;
    
    // Get all weather details
    const humidity = current.relative_humidity_2m;
    const pressure = current.pressure_msl;
    const feelsLike = current.apparent_temperature;
    const windSpeed = current.wind_speed_10m;
    
    // Update detailed weather information
    elements.feelsLike.textContent = 
        feelsLike !== undefined ? `${Math.round(feelsLike)}°C` : '--°C';
    
    elements.humidity.textContent = 
        humidity !== undefined ? `${Math.round(humidity)}%` : '--%';
    
    elements.windSpeed.textContent = 
        windSpeed !== undefined ? `${Math.round(windSpeed)} km/h` : '-- km/h';
    
    elements.pressure.textContent = 
        pressure !== undefined ? `${Math.round(pressure)} hPa` : '-- hPa';
    
    // Update hourly forecast
    if (weatherData.hourly && weatherData.hourly.time && weatherData.hourly.temperature_2m) {
        displayHourlyForecast(weatherData.hourly);
    } else {
        console.warn("⚠️ No hourly forecast data available");
        elements.hourlyForecast.innerHTML = 
            '<div style="padding: 20px; color: #718096;">Hourly forecast not available</div>';
    }
    
    // Update last updated time
    updateLastUpdatedTime();
    
    // Show results
    hideLoading();
    hideLocationStatus();
    showWeatherResult();
    
    console.log("✅ Weather display completed!");
}

// Display hourly forecast
function displayHourlyForecast(hourlyData) {
    elements.hourlyForecast.innerHTML = '';
    
    if (!hourlyData || !hourlyData.time || !hourlyData.temperature_2m || !hourlyData.weather_code) {
        console.error("❌ Invalid hourly data:", hourlyData);
        return;
    }
    
    // Show next 24 hours
    const maxHours = Math.min(24, hourlyData.time.length);
    
    for (let i = 0; i < maxHours; i++) {
        const timeStr = hourlyData.time[i];
        const time = new Date(timeStr);
        const hour = time.getHours().toString().padStart(2, '0');
        const temp = Math.round(hourlyData.temperature_2m[i]);
        const weatherCode = hourlyData.weather_code[i];
        const weatherInfo = getWeatherDescriptionAndIcon(weatherCode);
        
        const hourlyItem = document.createElement('div');
        hourlyItem.className = 'hourly-item';
        hourlyItem.innerHTML = `
            <div class="hourly-time">${hour}:00</div>
            <div class="hourly-icon"><i class="fas fa-${weatherInfo.icon}"></i></div>
            <div class="hourly-temp">${temp}°C</div>
        `;
        
        elements.hourlyForecast.appendChild(hourlyItem);
    }
    
    console.log(`✅ Hourly forecast loaded: ${maxHours} hours`);
}

// Get weather description and icon from weather code
function getWeatherDescriptionAndIcon(weatherCode) {
    const weatherMap = {
        0: { description: "Clear sky", icon: "sun" },
        1: { description: "Mainly clear", icon: "sun" },
        2: { description: "Partly cloudy", icon: "cloud-sun" },
        3: { description: "Overcast", icon: "cloud" },
        45: { description: "Fog", icon: "smog" },
        48: { description: "Fog", icon: "smog" },
        51: { description: "Light drizzle", icon: "cloud-rain" },
        53: { description: "Moderate drizzle", icon: "cloud-rain" },
        55: { description: "Dense drizzle", icon: "cloud-rain" },
        56: { description: "Light freezing drizzle", icon: "snowflake" },
        57: { description: "Dense freezing drizzle", icon: "snowflake" },
        61: { description: "Slight rain", icon: "cloud-rain" },
        63: { description: "Moderate rain", icon: "cloud-rain" },
        65: { description: "Heavy rain", icon: "cloud-showers-heavy" },
        66: { description: "Light freezing rain", icon: "snowflake" },
        67: { description: "Heavy freezing rain", icon: "snowflake" },
        71: { description: "Slight snow", icon: "snowflake" },
        73: { description: "Moderate snow", icon: "snowflake" },
        75: { description: "Heavy snow", icon: "snowflake" },
        77: { description: "Snow grains", icon: "snowflake" },
        80: { description: "Slight rain showers", icon: "cloud-rain" },
        81: { description: "Moderate rain showers", icon: "cloud-rain" },
        82: { description: "Violent rain showers", icon: "cloud-showers-heavy" },
        85: { description: "Slight snow showers", icon: "snowflake" },
        86: { description: "Heavy snow showers", icon: "snowflake" },
        95: { description: "Thunderstorm", icon: "bolt" },
        96: { description: "Thunderstorm with slight hail", icon: "bolt" },
        99: { description: "Thunderstorm with heavy hail", icon: "bolt" }
    };
    
    return weatherMap[weatherCode] || { description: "Unknown", icon: "question" };
}

// Saved cities functionality
function loadSavedCities() {
    const savedCities = JSON.parse(localStorage.getItem('savedCities') || '[]');
    elements.savedCities.innerHTML = '';
    
    savedCities.forEach((city, index) => {
        const cityChip = document.createElement('div');
        cityChip.className = 'city-chip';
        cityChip.innerHTML = `
            <span onclick="loadSavedCity(${city.lat}, ${city.lon}, '${city.name.replace(/'/g, "\\'")}')">
                ${city.name}
            </span>
            <i class="fas fa-times" onclick="removeSavedCity(${index})"></i>
        `;
        elements.savedCities.appendChild(cityChip);
    });
}

function toggleSaveCity() {
    if (!currentLatitude || !currentLongitude || !currentLocationName) {
        showErrorBanner('No location to save. Please search for a city first.');
        return;
    }
    
    const savedCities = JSON.parse(localStorage.getItem('savedCities') || '[]');
    const cityIndex = savedCities.findIndex(city => 
        city.lat === currentLatitude && city.lon === currentLongitude
    );
    
    if (cityIndex === -1) {
        // Save city
        savedCities.push({
            name: currentLocationName,
            lat: currentLatitude,
            lon: currentLongitude
        });
        localStorage.setItem('savedCities', JSON.stringify(savedCities));
        elements.saveCityBtn.innerHTML = '<i class="fas fa-star"></i>';
        elements.saveCityBtn.classList.add('saved');
        showErrorBanner(`✓ ${currentLocationName} saved!`);
    } else {
        // Remove city
        const removedCity = savedCities[cityIndex].name;
        savedCities.splice(cityIndex, 1);
        localStorage.setItem('savedCities', JSON.stringify(savedCities));
        elements.saveCityBtn.innerHTML = '<i class="far fa-star"></i>';
        elements.saveCityBtn.classList.remove('saved');
        showErrorBanner(`✗ ${removedCity} removed!`);
    }
    
    loadSavedCities();
}

function updateSaveButtonState() {
    if (!currentLatitude || !currentLongitude) return;
    
    const savedCities = JSON.parse(localStorage.getItem('savedCities') || '[]');
    const isSaved = savedCities.some(city => 
        city.lat === currentLatitude && city.lon === currentLongitude
    );
    
    elements.saveCityBtn.innerHTML = isSaved ? '<i class="fas fa-star"></i>' : '<i class="far fa-star"></i>';
    elements.saveCityBtn.classList.toggle('saved', isSaved);
}

function loadSavedCity(lat, lon, name) {
    getCoordinatesForCity(name, lat, lon);
}

function removeSavedCity(index) {
    const savedCities = JSON.parse(localStorage.getItem('savedCities') || '[]');
    savedCities.splice(index, 1);
    localStorage.setItem('savedCities', JSON.stringify(savedCities));
    loadSavedCities();
    updateSaveButtonState();
}

function saveLastViewedCity(name, lat, lon) {
    localStorage.setItem('lastViewedCity', JSON.stringify({
        name: name,
        lat: lat,
        lon: lon
    }));
}

// Auto-refresh functionality
function setupAutoRefreshToggle() {
    elements.autoRefreshToggle.checked = isAutoRefreshEnabled;
}

function loadAutoRefreshSetting() {
    const savedSetting = localStorage.getItem('autoRefreshEnabled');
    if (savedSetting !== null) {
        isAutoRefreshEnabled = savedSetting === 'true';
    }
    
    if (isAutoRefreshEnabled) {
        startAutoRefresh();
    }
}

function startAutoRefresh() {
    stopAutoRefresh(); // Clear any existing interval
    
    autoRefreshInterval = setInterval(() => {
        if (currentLatitude && currentLongitude && 
            elements.weatherResult.style.display === 'block') {
            console.log("🔄 Auto-refreshing weather data...");
            refreshWeather();
        }
    }, 300000); // 5 minutes
}

function stopAutoRefresh() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
        autoRefreshInterval = null;
    }
}

function refreshWeather() {
    if (currentLatitude && currentLongitude) {
        showLoading();
        hideWeatherResult();
        getWeatherData(currentLatitude, currentLongitude, currentLocationName);
        showErrorBanner('Weather data refreshed!');
    }
}

function updateLastUpdatedTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    elements.lastUpdated.textContent = `Last updated: ${timeString}`;
}

// Error handling for location
function handleLocationError(error) {
    let errorMessage = "Unable to get your location.";
    
    switch(error.code) {
        case error.PERMISSION_DENIED:
            errorMessage = "Location access denied. Please allow location access in your browser settings.";
            break;
        case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information unavailable. Please check your GPS/internet connection.";
            break;
        case error.TIMEOUT:
            errorMessage = "Location request timed out. Please try again.";
            break;
    }
    
    showError(errorMessage);
    hideLoading();
    hideLocationStatus();
}

// UI Helper Functions
function showLoading() {
    elements.loading.style.display = 'block';
}

function hideLoading() {
    elements.loading.style.display = 'none';
}

function showError(message) {
    elements.error.style.display = 'block';
    elements.error.textContent = message;
}

function hideError() {
    elements.error.style.display = 'none';
}

function showErrorBanner(message) {
    elements.errorBanner.textContent = message;
    elements.errorBanner.style.display = 'block';
    
    setTimeout(() => {
        elements.errorBanner.style.display = 'none';
    }, 3000);
}

function showWeatherResult() {
    elements.weatherResult.style.display = 'block';
}

function hideWeatherResult() {
    elements.weatherResult.style.display = 'none';
}

function updateLocationStatus(message) {
    elements.statusText.textContent = message;
    elements.locationStatus.style.display = 'block';
}

function hideLocationStatus() {
    elements.locationStatus.style.display = 'none';
}

// Log initialization
console.log("🌤️ Live Location Weather App Ready!");
console.log("Search for a city or use your live location!");