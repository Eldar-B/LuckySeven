// Находим форму регистрации, если она есть на странице
const registerForm = document.getElementById('registerForm');

// Находим форму входа, если она есть на странице
const loginForm = document.getElementById('loginForm');

// Элемент для отображения сообщений
const message = document.getElementById('message');


// Обработка регистрации
if (registerForm) {
    registerForm.addEventListener('submit', async (event) => {
        // Отменяем стандартную перезагрузку страницы
        event.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        // Отправляем данные формы на сервер
        const response = await fetch('/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        // Показываем ответ сервера
        message.textContent = data.message;

        if (response.ok) {
            // После успешной регистрации переходим в казино
            window.location.href = 'casino.html';
        }
    });
}


// Обработка входа
if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        // Отправляем данные для проверки на сервер
        const response = await fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        message.textContent = data.message;

        if (response.ok) {
            window.location.href = 'casino.html';
        }
    });
}