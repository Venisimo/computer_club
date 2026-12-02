import { clientApi } from '../../api/client.api.ts';
import { guard } from './guard.js';
guard('set-data');

const registrationForm = document.getElementById('registrationForm');

registrationForm?.addEventListener('submit', async (event) => {
  event.preventDefault();

  const formData = new FormData(registrationForm);
  const userData = {
    name: formData.get('name'),
    surname: formData.get('surname'),
    patronymic: formData.get('patronymic')
  };

  try {
    await clientApi.create(userData);
    alert('Профиль успешно создан!');
    window.location.href = '/';
  } catch (error) {
    console.error('Ошибка при создании профиля:', error);
    alert('Ошибка при создании профиля.');
  }
});