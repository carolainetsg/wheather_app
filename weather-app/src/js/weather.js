import fetch from 'node-fetch';

async function getWeather(cityName) {
    try {
        // Primeiro, vamos obter as coordenadas da cidade usando a API de geocoding
        const geocodingUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1`;
        const geocodingResponse = await fetch(geocodingUrl);
        const geocodingData = await geocodingResponse.json();

        if (!geocodingData.results || geocodingData.results.length === 0) {
            throw new Error('Cidade não encontrada');
        }

        const { latitude, longitude } = geocodingData.results[0];

        // Agora, vamos obter os dados do clima usando as coordenadas
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m`;
        const weatherResponse = await fetch(weatherUrl);
        const weatherData = await weatherResponse.json();

        console.log(`Temperatura atual em ${cityName}: ${weatherData.current.temperature_2m}°C`);

    } catch (error) {
        console.error('Erro:', error.message);
    }
}

// Exemplo de uso
getWeather('Porto Alegre');