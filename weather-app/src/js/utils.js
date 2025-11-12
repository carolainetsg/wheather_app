export function formatTemp(t) {
    return t == null ? '-' : `${Math.round(t)}°C`;
}

function svgWrapper(content, cls = '') {
    return `<span class="weather-icon ${cls}">${content}</span>`;
}

export function weatherCodeToSvg(code) {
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

export function buildCurrentHTML(placeName, current, daily) {
    const temp = current ? formatTemp(current.temperature) : '-';
    const feels = current ? formatTemp(current.apparent_temperature ?? current.temperature) : '-';
    const humidity = current?.relativehumidity ? `${Math.round(current.relativehumidity)}%` : '-';
    const todayMax = daily?.temperature_2m_max?.[0] ? formatTemp(daily.temperature_2m_max[0]) : '-';
    const todayMin = daily?.temperature_2m_min?.[0] ? formatTemp(daily.temperature_2m_min[0]) : '-';
    const code = current?.weathercode ?? daily?.weathercode?.[0];
    const icon = code != null ? weatherCodeToSvg(code) : '';
    return `<div class="weather-card"><div class="card-header"><h2>${placeName}</h2><div style="display:flex;align-items:center;gap:12px">${icon}<div class="current-temp">${temp}</div></div></div><div class="current-details"><div>Máx: ${todayMax}  •  Mín: ${todayMin}</div><div>Sensação: ${feels}  •  Umidade: ${humidity}</div></div></div>`;
}

export function buildHourlyHTML(hourly) {
    if (!hourly?.time?.length) return '<div>Nenhum dado horário.</div>';
    const len = Math.min(24, hourly.time.length);
    let out = '<div class="hourly-row">';
    for (let i = 0; i < len; i++) {
        const time = new Date(hourly.time[i]).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
        const icon = weatherCodeToSvg(hourly.weathercode?.[i] ?? 0);
        out += `<div class="hour-cell"><div class="hour-time">${time}</div>${icon}<div class="hour-temp">${formatTemp(hourly.temperature_2m[i])}</div><div class="hour-precip">${hourly.precipitation[i] ?? 0} mm</div></div>`;
    }
    return out + '</div>';
}

export function buildDailyHTML(daily) {
    if (!daily?.time?.length) return '<div>Nenhum dado diário.</div>';
    let out = '<div class="daily-list">';
    for (let i = 0; i < daily.time.length; i++) {
        const icon = weatherCodeToSvg(daily.weathercode?.[i] ?? 0);
        out += `<div class="day-item"><div style="display:flex;align-items:center;gap:8px"><div class="day-date">${new Date(daily.time[i]).toLocaleDateString()}</div>${icon}</div><div class="day-temps">Máx ${formatTemp(daily.temperature_2m_max[i])} • Mín ${formatTemp(daily.temperature_2m_min[i])}</div><div class="day-precip">${daily.precipitation_sum[i] ?? 0} mm</div></div>`;
    }
    return out + '</div>';
}