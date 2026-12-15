//подключаю експресс
const express = require('express');

//делаю сервер
const app = express();
//с портом 3000
const PORT = 3000;

// Разрешаю серверу работать с JSON
app.use(express.json());

// Подключаю папку с сайтом
app.use(express.static('public'));

// Запускаю сервер
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});