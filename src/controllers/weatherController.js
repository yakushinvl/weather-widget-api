const { weatherData, getWeatherEmoji } = require('../data/weatherData');

function getCityKey(cityName) {
    return cityName.toLowerCase().replace(/\s+/g, '_');
}

function findCityByName(cityName) {
    const searchName = cityName.toLowerCase();
    for (const [key, city] of Object.entries(weatherData)) {
        if (city.city.toLowerCase() === searchName || key === searchName) {
            return { key, city };
        }
    }
    return null;
}

const weatherController = {
    getAllWeather: (req, res) => {
        try {
            const cities = Object.values(weatherData);

            const citiesWithEmoji = cities.map(city => ({
                ...city,
                emoji: getWeatherEmoji(city.weather)
            }));

            res.json({
                success: true,
                data: citiesWithEmoji
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: 'Ошибка при получении данных'
            });
        }
    },

    getWeatherByCity: (req, res) => {
        try {
            const cityParam = req.params.city;
            const found = findCityByName(cityParam);

            if (found) {
                const city = found.city;
                res.json({
                    success: true,
                    data: {
                        ...city,
                        emoji: getWeatherEmoji(city.weather)
                    }
                });
            } else {
                res.status(404).json({
                    success: false,
                    error: 'Город не найден'
                });
            }
        } catch (error) {
            res.status(500).json({
                success: false,
                error: 'Ошибка при получении данных'
            });
        }
    },

    addCity: (req, res) => {
        try {
            const { city, temperature, weather, humidity, windSpeed, windDirection } = req.body;

            if (!city || temperature === undefined) {
                return res.status(400).json({
                    success: false,
                    error: 'Обязательные поля: city, temperature'
                });
            }

            const cityKey = getCityKey(city);

            const existingCity = findCityByName(city);
            if (existingCity) {
                return res.status(409).json({
                    success: false,
                    error: 'Город уже существует'
                });
            }

            const newId = Math.max(...Object.values(weatherData).map(c => c.id), 0) + 1;

            weatherData[cityKey] = {
                id: newId,
                city: city,
                temperature: parseInt(temperature),
                weather: weather || "солнце",
                humidity: humidity || 50,
                windSpeed: windSpeed || 3,
                windDirection: windDirection || "С"
            };

            res.status(201).json({
                success: true,
                message: 'Город добавлен',
                data: weatherData[cityKey]
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: 'Ошибка при добавлении города'
            });
        }
    },

    updateCity: (req, res) => {
        try {
            const cityParam = req.params.city;
            const found = findCityByName(cityParam);

            if (!found) {
                return res.status(404).json({
                    success: false,
                    error: 'Город не найден'
                });
            }

            const cityKey = found.key;
            const updates = req.body;

            Object.keys(updates).forEach(key => {
                if (key !== 'city' && key !== 'id') {
                    weatherData[cityKey][key] = updates[key];
                }
            });

            res.json({
                success: true,
                message: 'Данные обновлены',
                data: weatherData[cityKey]
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: 'Ошибка при обновлении данных'
            });
        }
    },

    deleteCity: (req, res) => {
        try {
            const cityParam = req.params.city;
            const found = findCityByName(cityParam);

            if (!found) {
                return res.status(404).json({
                    success: false,
                    error: 'Город не найден'
                });
            }

            const cityKey = found.key;
            delete weatherData[cityKey];

            res.json({
                success: true,
                message: 'Город удален'
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                error: 'Ошибка при удалении города'
            });
        }
    }
};

module.exports = weatherController;