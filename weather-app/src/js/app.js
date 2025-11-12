console.log('✅ app.js carregado!');

import { fetchCoordinates, fetchWeather } from './api.js';
import { buildCurrentHTML, buildHourlyHTML, buildDailyHTML } from './utils.js';

console.log('✅ Módulos importados!');

const form = document.getElementById('weather-form');
const input = document.getElementById('city-input');
const result = document.getElementById('weather-result');

function setLoading(on = true) {
    result.innerHTML = on ? '<div class="loading">Carregando...</div>' : '';
}

function showError(msg) {
    result.innerHTML = `<div class="error">Erro: ${msg}</div>`;
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const city = input.value.trim();
    console.log('🔍 Cidade:', city);
    if (!city) return;
    setLoading(true);
    try {
        const coord = await fetchCoordinates(city);
        console.log('✅ Coords:', coord);
        const weatherData = await fetchWeather(coord.latitude, coord.longitude, coord.timezone, 10);
        console.log('✅ Weather:', weatherData);

        const current = weatherData.current_weather || null;
        const hourly = weatherData.hourly || null;
        const daily = weatherData.daily || null;

        // calcular umidade "atual" a partir da série horária no horário mais próximo
        let currentHumidity = null;
        try {
            if (hourly && Array.isArray(hourly.time) && Array.isArray(hourly.relativehumidity_2m)) {
                const now = new Date(weatherData.current_weather_time || weatherData.current_weather?.time || Date.now());
                // procurar índice com mesma hora (arredondando para hora cheia)
                const targetHour = new Date(now);
                targetHour.setMinutes(0, 0, 0);
                let bestIdx = 0;
                let bestDiff = Infinity;
                for (let i = 0; i < hourly.time.length; i++) {
                    const t = new Date(hourly.time[i]);
                    const d = Math.abs(t.getTime() - targetHour.getTime());
                    if (d < bestDiff) {
                        bestDiff = d;
                        bestIdx = i;
                    }
                }
                const h = hourly.relativehumidity_2m[bestIdx];
                if (h != null && !Number.isNaN(h)) currentHumidity = Math.round(h);
            }
        } catch {}

        const placeName = `${coord.name}, ${coord.country || ''}`;
        result.innerHTML = `${buildCurrentHTML(placeName, {...current, relativehumidity: currentHumidity}, daily)}<section class="section"><h3>Previsão horária (próx. 24h)</h3>${buildHourlyHTML(hourly)}</section><section class="section"><h3>Previsão para 10 dias</h3>${buildDailyHTML(daily)}</section>`;
    } catch (err) {
        console.error('❌ Erro:', err);
        showError(err.message || 'Erro desconhecido');
    } finally {
        setLoading(false);
    }
});