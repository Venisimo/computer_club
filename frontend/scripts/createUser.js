import { userApi } from '../../api/user.api.ts';

const registrationForm = document.getElementById('registrationForm');

registrationForm?.addEventListener('submit', async (event) => {
   
    event.preventDefault();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    
    if (password !== confirmPassword) {
        alert('Пароли не совпадают!');
            return;
    }

    const formData = new FormData(registrationForm);
    
    const userData = {
        login: formData.get('login'),
        email: formData.get('email'),
        password: formData.get('password')
    };

    try {
        await userApi.create(userData);
        alert('Профиль успешно создан!');
    } catch (error) {
        console.error('Ошибка при создании профиля:', error);
        alert('Ошибка при создании профиля.');
    }
});