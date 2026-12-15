const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Подключаем обработку JSON и данных из HTML
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Настраиваем сохранение сессии пользователя
app.use(session({
    secret: 'lucky-seven-secret',
    resave: false,
    saveUninitialized: false
}));

// Подключаем папку с файлами сайта
app.use(express.static('public'));

// Указываем путь к файлу с пользователями
const usersFile = path.join(__dirname, 'data', 'users.json');

// Функция для получения списка пользователей из JSON
function getUsers() {
    const data = fs.readFileSync(usersFile, 'utf8');
    return JSON.parse(data);
}

// Функция для сохранения пользователей в JSON
function saveUsers(users) {
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 4));
}


// Регистрация нового пользователя
app.post('/register', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Проверяем, что пользователь заполнил оба поля
        if (!username || !password) {
            return res.status(400).json({
                message: 'Заполните все поля!'
            });
        }

        // Проверяем минимальную длину имени и пароля
        if (username.trim().length < 3 || password.length < 4) {
            return res.status(400).json({
                message: 'Имя должно содержать минимум 3 символа, пароль — 4.'
            });
        }

        const users = getUsers();

        // Проверяем, существует ли уже такой пользователь
        const existingUser = users.find(
            user => user.username.toLowerCase() === username.trim().toLowerCase()
        );

        if (existingUser) {
            return res.status(400).json({
                message: 'Пользователь с таким именем уже существует!'
            });
        }

        // Хешируем пароль перед сохранением
        const hashedPassword = await bcrypt.hash(password, 10);

        // Создаём новый аккаунт
        const newUser = {
            id: Date.now().toString(),
            username: username.trim(),
            password: hashedPassword,
            balance: 1000
        };

        // Добавляем пользователя в общий список
        users.push(newUser);

        // Сохраняем обновлённый список в JSON-файл
        saveUsers(users);

        // Запоминаем пользователя в сессии
        req.session.userId = newUser.id;

        res.json({
            message: 'Регистрация прошла успешно!',
            user: {
                id: newUser.id,
                username: newUser.username,
                balance: newUser.balance
            }
        });

    } catch (error) {
        console.error('Ошибка регистрации:', error);
        res.status(500).json({
            message: 'Ошибка сервера при регистрации.'
        });
    }
});


// Вход в аккаунт
app.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                message: 'Заполните все поля!'
            });
        }

        const users = getUsers();

        // Ищем пользователя по имени
        const user = users.find(
            item => item.username.toLowerCase() === username.trim().toLowerCase()
        );

        if (!user) {
            return res.status(400).json({
                message: 'Неверное имя пользователя или пароль.'
            });
        }

        // Сравниваем введённый пароль с сохранённым хешем
        const passwordCorrect = await bcrypt.compare(password, user.password);

        if (!passwordCorrect) {
            return res.status(400).json({
                message: 'Неверное имя пользователя или пароль.'
            });
        }

        // Сохраняем ID пользователя в сессии
        req.session.userId = user.id;

        res.json({
            message: 'Вы успешно вошли в аккаунт!',
            user: {
                id: user.id,
                username: user.username,
                balance: user.balance
            }
        });

    } catch (error) {
        console.error('Ошибка входа:', error);
        res.status(500).json({
            message: 'Ошибка сервера при входе.'
        });
    }
});


// Получение информации о текущем пользователе
app.get('/me', (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({
            message: 'Вы не авторизованы.'
        });
    }

    const users = getUsers();

    const user = users.find(
        item => item.id === req.session.userId
    );

    if (!user) {
        return res.status(401).json({
            message: 'Пользователь не найден.'
        });
    }

    // Не отправляем пароль браузеру
    res.json({
        id: user.id,
        username: user.username,
        balance: user.balance
    });
});


// Выход из аккаунта
app.post('/logout', (req, res) => {
    req.session.destroy(() => {
        res.json({
            message: 'Вы вышли из аккаунта.'
        });
    });
});
// Запускаем сервер
app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
});