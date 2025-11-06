// src/js/app.js

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('city-form');
    const cityInput = document.getElementById('city-input');
    const weatherDisplay = document.getElementById('weather-display');

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const city = cityInput.value;

        if (city) {
            try {
                const weatherData = await fetchWeatherData(city);
                const formattedData = formatWeatherData(weatherData);
                displayWeather(formattedData);
            } catch (error) {
                weatherDisplay.innerHTML = `<p>Error fetching weather data: ${error.message}</p>`;
            }
        }
    });

    function displayWeather(data) {
        weatherDisplay.innerHTML = `
            <h2>Weather in ${data.city}</h2>
            <p>Temperature: ${data.temperature}°C</p>
            <p>Condition: ${data.condition}</p>
        `;
    }
});