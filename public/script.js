document.addEventListener('DOMContentLoaded', function() {
    const weatherCards = document.getElementById('weatherCards');
    const refreshBtn = document.getElementById('refreshBtn');
    const addCityForm = document.getElementById('addCityForm');

    const cityKeyMap = {
        "Москва": "moscow",
        "Санкт-Петербург": "petersburg",
        "Сочи": "sochi"
    };

    async function loadWeather() {
        try {
            const response = await fetch('/api/weather');
            const data = await response.json();

            if (data.success) {
                displayWeatherCards(data.data);
            } else {
                showError('Ошибка при загрузке данных');
            }
        } catch (error) {
            console.error('Ошибка:', error);
            showError('Не удалось загрузить данные');
        }
    }

    function displayWeatherCards(cities) {
        weatherCards.innerHTML = '';

        cities.forEach(city => {
            const card = createWeatherCard(city);
            weatherCards.appendChild(card);
        });
    }

    function createWeatherCard(city) {
        const card = document.createElement('div');
        card.className = 'weather-card';

        const englishKey = cityKeyMap[city.city] || city.city.toLowerCase().replace(/\s+/g, '_');

        card.innerHTML = `
            <div class="weather-card-header">
                <h3 class="city-name">${city.city}</h3>
                <div class="weather-emoji">${city.emoji}</div>
            </div>
            <div class="weather-temp">${city.temperature}°C</div>
            <div class="weather-details">
                <div class="detail-item">
                    <span class="detail-label">Погода:</span>
                    <span class="detail-value">${city.weather}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Влажность:</span>
                    <span class="detail-value">${city.humidity}%</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Ветер:</span>
                    <span class="detail-value">${city.windSpeed} м/с</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Направление:</span>
                    <span class="detail-value">${city.windDirection}</span>
                </div>
            </div>
            <div class="weather-actions">
                <button class="btn btn-secondary update-btn" data-city="${englishKey}">
                    Обновить
                </button>
                <button class="btn btn-danger delete-btn" data-city="${englishKey}">
                    Удалить
                </button>
            </div>
        `;

        return card;
    }

    async function addCity(cityData) {
        try {
            const cityKey = cityData.city.toLowerCase().replace(/\s+/g, '_');

            const response = await fetch('/api/weather', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(cityData)
            });

            const data = await response.json();

            if (data.success) {
                showSuccess('Город добавлен');
                cityKeyMap[cityData.city] = cityKey;
                loadWeather();
                addCityForm.reset();
            } else {
                showError(data.error || 'Ошибка при добавлении');
            }
        } catch (error) {
            console.error('Ошибка:', error);
            showError('Не удалось добавить город');
        }
    }

    async function updateCity(cityKey) {
        try {
            const response = await fetch(`/api/weather/${cityKey}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({})
            });

            const data = await response.json();

            if (data.success) {
                showSuccess('Данные обновлены');
                loadWeather();
            } else {
                showError(data.error || 'Ошибка при обновлении');
            }
        } catch (error) {
            console.error('Ошибка:', error);
            showError('Не удалось обновить данные');
        }
    }

    async function deleteCity(cityKey) {
        if (!confirm('Удалить этот город?')) {
            return;
        }

        try {
            const response = await fetch(`/api/weather/${cityKey}`, {
                method: 'DELETE'
            });

            const data = await response.json();

            if (data.success) {
                showSuccess('Город удален');
                const cityName = Object.keys(cityKeyMap).find(key => cityKeyMap[key] === cityKey);
                if (cityName) {
                    delete cityKeyMap[cityName];
                }
                loadWeather();
            } else {
                showError(data.error || 'Ошибка при удалении');
            }
        } catch (error) {
            console.error('Ошибка:', error);
            showError('Не удалось удалить город');
        }
    }

    function showNotification(message, type) {
        const existing = document.querySelector('.notification');
        if (existing) {
            existing.remove();
        }

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    function showSuccess(message) {
        showNotification(message, 'success');
    }

    function showError(message) {
        showNotification(message, 'error');
    }

    refreshBtn.addEventListener('click', loadWeather);

    addCityForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const cityData = {
            city: document.getElementById('cityName').value,
            temperature: parseInt(document.getElementById('temperature').value) || 20,
            weather: document.getElementById('weather').value,
            humidity: parseInt(document.getElementById('humidity').value) || 50,
            windSpeed: parseInt(document.getElementById('windSpeed').value) || 3,
            windDirection: document.getElementById('windDirection').value || "С"
        };

        addCity(cityData);
    });

    weatherCards.addEventListener('click', function(e) {
        const target = e.target;

        if (target.classList.contains('update-btn')) {
            const cityKey = target.getAttribute('data-city');
            updateCity(cityKey);
        }

        if (target.classList.contains('delete-btn')) {
            const cityKey = target.getAttribute('data-city');
            deleteCity(cityKey);
        }
    });

    loadWeather();
});