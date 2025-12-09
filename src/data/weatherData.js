const weatherData = {
    moscow: {
        id: 1,
        city: "Москва",
        temperature: 15,
        weather: "облачно",
        humidity: 65,
        windSpeed: 5,
        windDirection: "СЗ"
    },
    petersburg: {
        id: 2,
        city: "Санкт-Петербург",
        temperature: 12,
        weather: "дождь",
        humidity: 78,
        windSpeed: 7,
        windDirection: "З"
    },
    sochi: {
        id: 3,
        city: "Сочи",
        temperature: 22,
        weather: "солнце",
        humidity: 55,
        windSpeed: 2,
        windDirection: "Ю"
    }
};

function getWeatherEmoji(weather) {
    const emojis = {
        "солнце": "☀️",
        "облачно": "⛅",
        "дождь": "🌧️",
        "гроза": "⛈️",
        "снег": "❄️",
        "туман": "🌫️"
    };
    return emojis[weather] || "🌈";
}

function updateWeather() {
    Object.values(weatherData).forEach(city => {
        const change = Math.random() > 0.5 ? 1 : -1;
        city.temperature += change;

        const weatherTypes = ["солнце", "облачно", "дождь", "гроза", "снег", "туман"];
        if (Math.random() > 0.7) {
            city.weather = weatherTypes[Math.floor(Math.random() * weatherTypes.length)];
        }
    });
}

setInterval(updateWeather, 30000);

module.exports = {
    weatherData,
    getWeatherEmoji,
    updateWeather
};