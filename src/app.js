const express = require('express');
const path = require('path');

const requestLogger = require('./middleware/requestLogger');

const weatherRoutes = require('./routes/weatherRoutes');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

app.use(express.static(path.join(__dirname, '../public')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.use('/api/weather', weatherRoutes);

app.use((req, res) => {
    res.status(404).json({
        error: 'Страница не найдена',
        message: `Маршрут ${req.url} не существует`
    });
});

app.use((err, req, res, next) => {
    console.error('Ошибка сервера:', err);
    res.status(500).json({
        error: 'Внутренняя ошибка сервера',
        message: err.message || 'Что-то пошло не так'
    });
});

module.exports = app;