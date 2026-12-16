// Получаем элементы страницы, в которые будем выводить информацию
const usernameElement = document.getElementById('username');
const userIdElement = document.getElementById('userId');
const balanceElement = document.getElementById('balance');

// Загружаем информацию о текущем пользователе
async function loadUser() {
    try {
        // Отправляем запрос серверу для получения данных аккаунта
        const response = await fetch('/me');

        // Если пользователь не авторизован, отправляем его на вход
        if (!response.ok) {
            window.location.href = 'login.html';
            return;
        }

        const user = await response.json();

        // Показываем данные пользователя на странице
        usernameElement.textContent = user.username;
        userIdElement.textContent = user.id;
        balanceElement.textContent = user.balance;

    } catch (error) {
        console.error('Ошибка загрузки аккаунта:', error);
        usernameElement.textContent = 'Ошибка загрузки';
    }
}

// Выход из аккаунта
const logoutButton = document.getElementById('logoutButton');

logoutButton.addEventListener('click', async () => {
    try {
        // Отправляем серверу запрос на завершение сессии
        const response = await fetch('/logout', {
            method: 'POST'
        });

        if (response.ok) {
            // Возвращаем пользователя на главную страницу
            window.location.href = 'index.html';
        }

    } catch (error) {
        console.error('Ошибка выхода:', error);
    }
});

// Загружаем данные при открытии страницы
loadUser();

// Находим элементы игрового автомата
const spinButton = document.getElementById('spinButton');
const addMoneyButton = document.getElementById('addMoneyButton');

const betInput = document.getElementById('bet');
const gameMessage = document.getElementById('gameMessage');

const slot1 = document.getElementById('slot1');
const slot2 = document.getElementById('slot2');
const slot3 = document.getElementById('slot3');

// Обработка нажатия кнопки игры
spinButton.addEventListener('click', async () => {
    const bet = Number(betInput.value);

    // Отправляем ставку на сервер
    spinButton.disabled = true;

    try {
        const response = await fetch('/spin', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ bet: bet })
        });

        const data = await response.json();

        if (!response.ok) {
            gameMessage.textContent = data.message;
            return;
        }

        // Показываем выпавшие символы
        slot1.textContent = data.result[0];
        slot2.textContent = data.result[1];
        slot3.textContent = data.result[2];

        // Обновляем баланс игрока
        balanceElement.textContent = data.balance;

        // Показываем результат игры
        if (data.winnings > 0) {
            gameMessage.textContent =
                data.message + ' Выигрыш: ' + data.winnings + ' монет.';
        } else {
            gameMessage.textContent = data.message;
        }

    } catch (error) {
        console.error('Ошибка игры:', error);
        gameMessage.textContent = 'Не удалось выполнить игру.';
    } finally {
        spinButton.disabled = false;
    }
});

// Обработка бесплатного пополнения
addMoneyButton.addEventListener('click', async () => {
    addMoneyButton.disabled = true;

    try {
        const response = await fetch('/add-money', {
            method: 'POST'
        });

        const data = await response.json();

        if (!response.ok) {
            gameMessage.textContent = data.message;
            return;
        }

        // Обновляем баланс после пополнения
        balanceElement.textContent = data.balance;

        gameMessage.textContent = data.message;

    } catch (error) {
        console.error('Ошибка пополнения:', error);
        gameMessage.textContent = 'Не удалось пополнить баланс.';
    } finally {
        addMoneyButton.disabled = false;
    }
});