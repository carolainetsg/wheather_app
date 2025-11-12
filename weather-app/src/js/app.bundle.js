// Conteúdo combinado de api.js + utils.js + app.js (sem export/import)

console.log('✅ app.bundle.js carregado! --- non-module bundle');

// --- API functions (sem export) ---
async function fetchCoordinates(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Erro na API de geocoding');
    const data = await res.json();
    if (!data.results || data.results.length === 0) throw new Error('Cidade não encontrada');
    const { name, country, latitude, longitude, timezone } = data.results[0];
    return { name, country, latitude, longitude, timezone };
}

async function fetchWeather(latitude, longitude, timezone = 'auto', days = 10) {
    const hourly = 'temperature_2m,apparent_temperature,precipitation,relativehumidity_2m,weathercode';
    const daily = 'temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode';
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=${hourly}&daily=${daily}&current_weather=true&timezone=${timezone}&forecast_days=${days}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Erro na API de clima');
    return await res.json();
}

// --- Utils (format, icons, build html) ---
function formatTemp(t) {
    return t == null ? '-' : `${Math.round(t)}°C`;
}

function svgWrapper(content, cls = '') {
    return `<span class="weather-icon ${cls}">${content}</span>`;
}

function weatherCodeToSvg(code) {
    if (code === 0) {
        return svgWrapper(`<svg width="42" height="42" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="5" fill="#FFD24C"/><g stroke="#FFD24C" stroke-width="1.2"><path d="M12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></g></svg>`);
    } else if (code >= 1 && code <= 3) {
        return svgWrapper(`<svg width="42" height="42" viewBox="0 0 24 24" fill="none"><path d="M6 15a4 4 0 0 1 8 0h1a3 3 0 1 1 0 6H6a3 3 0 1 1 0-6z" fill="#F1F5F9"/><circle cx="8" cy="8" r="3" fill="#FFD24C"/></svg>`);
    } else if (code >= 45 && code <= 48) {
        return svgWrapper(`<svg width="42" height="42" viewBox="0 0 24 24" fill="none"><rect x="3" y="9" width="18" height="2" rx="1" fill="#E6EDF7"/><rect x="3" y="13" width="18" height="2" rx="1" fill="#E6EDF7"/><rect x="3" y="17" width="12" height="2" rx="1" fill="#E6EDF7"/></svg>`);
    } else if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
        return svgWrapper(`<svg width="42" height="42" viewBox="0 0 24 24" fill="none"><path d="M5 13a5 5 0 0 1 10 0h1a3 3 0 1 1 0 6H5a3 3 0 1 1 0-6z" fill="#D9EEF8"/><path d="M8 18l1.2 2M12 18l1.2 2M16 18l1.2 2" stroke="#3AA0E6" stroke-width="1.6" stroke-linecap="round"/></svg>`);
    } else if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) {
        return svgWrapper(`<svg width="42" height="42" viewBox="0 0 24 24" fill="none"><path d="M6 14a5 5 0 0 1 10 0" fill="#F7FAFF"/><g stroke="#9FBFE6" stroke-width="1.5" stroke-linecap="round"><path d="M9 18l0 2M15 18l0 2M12 17l0 3"/></g></svg>`);
    }
    return svgWrapper(`<svg width="42" height="42" viewBox="0 0 24 24" fill="none"><path d="M5 13a4 4 0 0 1 8 0h1a3 3 0 1 1 0 6H5a3 3 0 1 1 0-6z" fill="#F1F5F9"/></svg>`);
}

function buildCurrentHTML(placeName, current, daily) {
    const temp = current ? formatTemp(current.temperature) : '-';
    const feels = current ? formatTemp(current.apparent_temperature ?? current.temperature) : '-';
    const humidity = current?.relativehumidity ? `${Math.round(current.relativehumidity)}%` : '-';
    const todayMax = daily?.temperature_2m_max?.[0] ? formatTemp(daily.temperature_2m_max[0]) : '-';
    const todayMin = daily?.temperature_2m_min?.[0] ? formatTemp(daily.temperature_2m_min[0]) : '-';
    const code = current?.weathercode ?? daily?.weathercode?.[0];
    const icon = code != null ? weatherCodeToSvg(code) : '';
    return `
      <div class="weather-card">
        <div class="card-header">
          <h2>${placeName}</h2>
          <div style="display:flex;align-items:center;gap:12px">
            ${icon}
            <div class="current-temp">${temp}</div>
          </div>
        </div>
        <div class="current-details">
          <div>Máx: ${todayMax}  •  Mín: ${todayMin}</div>
          <div>Sensação: ${feels}  •  Umidade: ${humidity}</div>
        </div>
      </div>
    `;
}

function buildHourlyHTML(hourly) {
    if (!hourly?.time?.length) return '<div>Nenhum dado horário.</div>';
    const len = Math.min(24, hourly.time.length);
    let out = '<div class="hourly-row">';
    for (let i = 0; i < len; i++) {
        const time = new Date(hourly.time[i]).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        const icon = weatherCodeToSvg(hourly.weathercode?.[i] ?? 0);
        out += `<div class="hour-cell">
            <div class="hour-time">${time}</div>
            ${icon}
            <div class="hour-temp">${formatTemp(hourly.temperature_2m[i])}</div>
            <div class="hour-precip">${(hourly.precipitation[i] ?? 0)} mm</div>
        </div>`;
    }
    out += '</div>';
    return out;
}

function buildDailyHTML(daily) {
    if (!daily?.time?.length) return '<div>Nenhum dado diário.</div>';
    let out = '<div class="daily-list">';
    for (let i = 0; i < daily.time.length; i++) {
        const icon = weatherCodeToSvg(daily.weathercode?.[i] ?? 0);
        out += `<div class="day-item">
            <div style="display:flex;align-items:center;gap:8px">
              <div class="day-date">${new Date(daily.time[i]).toLocaleDateString()}</div>
              ${icon}
            </div>
            <div class="day-temps">Máx ${formatTemp(daily.temperature_2m_max[i])} • Mín ${formatTemp(daily.temperature_2m_min[i])}</div>
            <div class="day-precip">${(daily.precipitation_sum[i] ?? 0)} mm</div>
        </div>`;
    }
    out += '</div>';
    return out;
}

// --- App logic (DOM + event) ---
document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('weather-form');
    const input = document.getElementById('city-input');
    const result = document.getElementById('weather-result');

    if (!form || !input || !result) {
        console.error('Elementos do DOM não encontrados: verifique index.html');
        return;
    }

    console.log('✅ DOM pronto - listeners adicionados');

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

            // tentar associar apparent/humidity ao current
            if (current && hourly && hourly.time) {
                const idx = hourly.time.findIndex(t => t.startsWith(current.time.slice(0,10)) && new Date(t).getHours() === new Date(current.time).getHours());
                if (idx >= 0) {
                    current.apparent_temperature = hourly.apparent_temperature?.[idx];
                    current.relativehumidity = hourly.relativehumidity_2m?.[idx];
                }
            }

            const placeName = `${coord.name}, ${coord.country || ''}`;
            result.innerHTML = `
                ${buildCurrentHTML(placeName, current, daily)}
                <section class="section"><h3>Previsão horária (próx. 24h)</h3>${buildHourlyHTML(hourly)}</section>
                <section class="section"><h3>Previsão para 10 dias</h3>${buildDailyHTML(daily)}</section>
            `;
        } catch (err) {
            console.error('❌ Erro:', err);
            showError(err.message || 'Erro desconhecido');
        } finally {
            setLoading(false);
        }
    });
});