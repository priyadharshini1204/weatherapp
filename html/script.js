async function getWeather() {
  const city = document.getElementById('city').value.trim();
  const resultDiv = document.getElementById('result');

  if (!city) {
    resultDiv.innerHTML = '<div class="error">Please enter a city name</div>';
    return;
  }

  resultDiv.innerHTML = '<div class="loading">Loading weather data...</div>';

  try {
    // Using Open-Meteo API (free, no API key required)
    // First, get coordinates for the city
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    );
    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      resultDiv.innerHTML = '<div class="error">City not found. Please try another city name.</div>';
      return;
    }

    const { latitude, longitude, name, country, admin1 } = geoData.results[0];

    // Get weather data
    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,humidity,wind_speed_10m&temperature_unit=celsius&timezone=auto`
    );
    const weatherData = await weatherResponse.json();
    const current = weatherData.current;

    // Weather code descriptions
    const weatherDescriptions = {
      0: 'Clear sky',
      1: 'Mainly clear',
      2: 'Partly cloudy',
      3: 'Overcast',
      45: 'Foggy',
      48: 'Foggy',
      51: 'Light drizzle',
      53: 'Moderate drizzle',
      55: 'Dense drizzle',
      61: 'Slight rain',
      63: 'Moderate rain',
      65: 'Heavy rain',
      71: 'Slight snow',
      73: 'Moderate snow',
      75: 'Heavy snow',
      80: 'Slight rain showers',
      81: 'Moderate rain showers',
      82: 'Violent rain showers',
      85: 'Slight snow showers',
      86: 'Heavy snow showers',
      95: 'Thunderstorm',
      96: 'Thunderstorm with slight hail',
      99: 'Thunderstorm with heavy hail'
    };

    const description = weatherDescriptions[current.weather_code] || 'Unknown';

    // Get emoji based on weather code
    let emoji = '🌤';
    if (current.weather_code === 0) emoji = '☀️';
    else if (current.weather_code === 3) emoji = '☁️';
    else if (current.weather_code >= 61 && current.weather_code <= 82) emoji = '🌧️';
    else if (current.weather_code >= 71 && current.weather_code <= 86) emoji = '❄️';
    else if (current.weather_code >= 95) emoji = '⛈️';

    const location = admin1 ? `${name}, ${admin1}, ${country}` : `${name}, ${country}`;

    resultDiv.innerHTML = `
      <div class="weather-info">
        <h3>${emoji} ${location}</h3>
        <div class="temperature">${Math.round(current.temperature_2m)}°C</div>
        <div class="description">${description}</div>
        <div class="details">
          <div class="detail-item">
            <div class="detail-label">Feels Like</div>
            <div class="detail-value">${Math.round(current.temperature_2m)}°C</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">Humidity</div>
            <div class="detail-value">${current.humidity}%</div>
          </div>
          <div class="detail-item">
            <div class="detail-label">Wind Speed</div>
            <div class="detail-value">${Math.round(current.wind_speed_10m)} km/h</div>
          </div>
        </div>
      </div>
    `;
  } catch (error) {
    resultDiv.innerHTML = '<div class="error">Error fetching weather data. Please try again.</div>';
    console.error('Error:', error);
  }
}

// Allow Enter key to search
document.addEventListener('DOMContentLoaded', function() {
  const cityInput = document.getElementById('city');
  cityInput.addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
      getWeather();
    }
  });
});
