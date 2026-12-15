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