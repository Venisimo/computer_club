import { userApi } from '../../api/user.api.ts';
import { showToast } from './toast.js';

const form = document.getElementById('accountSettingsForm');
const errorElement = document.getElementById('accountSettingsError');
const saveButton = document.getElementById('accountSettingsSave');

async function loadProfile() {
    try {
        const profile = await userApi.me();
        for (const key of ['login', 'name', 'surname', 'patronymic']) {
            if (form.elements[key]) form.elements[key].value = profile[key] ?? '';
        }
    } catch (error) {
        errorElement.textContent = error.message || 'Не удалось загрузить профиль';
    }
}

form?.addEventListener('submit', async event => {
    event.preventDefault();
    errorElement.textContent = '';

    const data = Object.fromEntries(new FormData(form));
    if (data.newPassword !== data.confirmPassword) {
        errorElement.textContent = 'Новый пароль и подтверждение не совпадают';
        return;
    }
    if (data.newPassword && !data.currentPassword) {
        errorElement.textContent = 'Введите текущий пароль для его изменения';
        return;
    }

    delete data.confirmPassword;
    if (!data.newPassword) {
        delete data.newPassword;
        delete data.currentPassword;
    }

    saveButton.disabled = true;
    form.classList.add('loading');
    try {
        const result = await userApi.updateProfile(data);
        showToast(result.message || 'Настройки профиля сохранены');
    } catch (error) {
        errorElement.textContent = error.message || 'Не удалось сохранить настройки';
    } finally {
        saveButton.disabled = false;
        form.classList.remove('loading');
    }
});

loadProfile();
