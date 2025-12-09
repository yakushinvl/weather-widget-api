const express = require('express');
const router = express.Router();
const weatherController = require('../controllers/weatherController');

// Получить все города
router.get('/', weatherController.getAllWeather);

// Получить конкретный город
router.get('/:city', weatherController.getWeatherByCity);

// Добавить город
router.post('/', weatherController.addCity);

// Обновить город
router.put('/:city', weatherController.updateCity);

// Удалить город
router.delete('/:city', weatherController.deleteCity);

module.exports = router;