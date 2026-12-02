import { userApi } from '../../api/user.api.ts';
import { redirectIfLoggedIn } from './guard.js';

redirectIfLoggedIn();

const registrationForm = document.getElementById('registrationForm');

registrationForm?.addEventListener('submit', async (event) => {
   
    event.preventDefault();
    
    const formData = new FormData(registrationForm);

    const userData = {
        login: formData.get('login'),
        password: formData.get('password')
    };

    try {
        const user = await userApi.login(userData);
        window.location.href = user.client_id == null && user.employee_id == null ? '/set-data' : '/';
        
        alert('Успешный вход!');
    } catch (error) {
        console.error('Ошибка при входе:', error);
        alert('Ошибка при входе.');
    }
});