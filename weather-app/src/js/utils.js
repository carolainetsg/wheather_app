function formatWeatherData(data) {
    // Format the weather data for display
    return {
        temperature: `${data.current.temperature} °C`,
        description: data.current.weathercode, // You might want to map this to a more user-friendly description
        location: data.location.name,
        date: new Date(data.current.time).toLocaleDateString(),
    };
}

function displayWeatherData(formattedData) {
    // Update the UI with the formatted weather data
    const weatherContainer = document.getElementById('weather');
    weatherContainer.innerHTML = `
        <h2>Weather in ${formattedData.location}</h2>
        <p>Temperature: ${formattedData.temperature}</p>
        <p>Description: ${formattedData.description}</p>
        <p>Date: ${formattedData.date}</p>
    `;
}

export { formatWeatherData, displayWeatherData };