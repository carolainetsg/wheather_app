export async function fetchCoordinates(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Erro na API de geocoding');
    const data = await res.json();
    if (!data.results || data.results.length === 0) throw new Error('Cidade não encontrada');
    const { name, country, latitude, longitude, timezone } = data.results[0];
    return { name, country, latitude, longitude, timezone };
}

export async function fetchWeather(latitude, longitude, timezone = 'auto', days = 10) {
    const hourly = 'temperature_2m,apparent_temperature,precipitation,relativehumidity_2m,weathercode';
    const daily = 'temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode';
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=${hourly}&daily=${daily}&current_weather=true&timezone=${timezone}&forecast_days=${days}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Erro na API de clima');
    return await res.json();
}