import { userApi } from '../../api/user.api.ts';
import { showToast } from './toast.js';

const profileMenu = document.getElementById('profileMenu');
const profileButton = document.getElementById('profileButton');
const logoutButton = document.getElementById('logoutButton');

// Inject the complete settings dialog on each page that includes this module.
if (!document.getElementById('accountSettingsDialog')) {
    const dialog = document.createElement('dialog');
    dialog.className = 'form-dialog account-settings-dialog';
    dialog.id = 'accountSettingsDialog';
    dialog.innerHTML = `
        <form class="form-dialog-body" id="accountSettingsForm">
            <div class="form-dialog-header">
                <div><h3>Настройки аккаунта</h3><p class="settings-description">Измените данные профиля или пароль.</p></div>
                <button type="button" class="form-dialog-close" data-settings-close aria-label="Закрыть"><i data-lucide="x"></i></button>
            </div>
            <div class="form-grid">
                <label class="form-field"><span>Логин</span><input name="login" autocomplete="username" required maxlength="50"></label>
                <label class="form-field"><span>Имя</span><input name="name" autocomplete="given-name" required maxlength="25"></label>
                <label class="form-field"><span>Фамилия</span><input name="surname" autocomplete="family-name" required maxlength="25"></label>
                <label class="form-field"><span>Отчество</span><input name="patronymic" maxlength="25"></label>
            </div>
            <div class="settings-password-heading">Смена пароля <small>Оставьте поля пустыми, если не хотите менять пароль.</small></div>
            <div class="form-grid">
                <label class="form-field"><span>Текущий пароль</span><input name="currentPassword" type="password" autocomplete="current-password"></label>
                <label class="form-field"><span>Новый пароль</span><input name="newPassword" type="password" autocomplete="new-password" minlength="4" maxlength="72"></label>
                <label class="form-field"><span>Повторите новый пароль</span><input name="confirmPassword" type="password" autocomplete="new-password" minlength="4" maxlength="72"></label>
            </div>
            <div class="form-error" id="accountSettingsError" role="alert"></div>
            <div class="form-dialog-actions">
                <button type="button" class="form-button secondary" data-settings-close>Отмена</button>
                <button type="submit" class="form-button primary" id="accountSettingsSave">Сохранить</button>
            </div>
        </form>`;
    document.body.append(dialog);
    window.lucide?.createIcons();
}

const settingsDialog = document.getElementById('accountSettingsDialog');
const settingsForm = document.getElementById('accountSettingsForm');
const settingsError = document.getElementById('accountSettingsError');
const saveButton = document.getElementById('accountSettingsSave');

async function openSettings() {
    profileMenu?.classList.remove('open');
    settingsError.textContent = '';
    settingsForm.reset();
    saveButton.disabled = true;
    settingsDialog.showModal();
    try {
        const profile = await userApi.me();
        for (const key of ['login', 'name', 'surname', 'patronymic']) {
            settingsForm.elements[key].value = profile[key] ?? '';
        }
        saveButton.disabled = false;
    } catch (error) {
        settingsError.textContent = error.message || 'Не удалось загрузить профиль';
        saveButton.disabled = false;
    }
}

profileButton?.addEventListener('click', openSettings);

document.querySelectorAll('[data-settings-close]').forEach(button => button.addEventListener('click', () => settingsDialog.close()));
settingsDialog.addEventListener('click', event => { if (event.target === settingsDialog) settingsDialog.close(); });

settingsForm.addEventListener('submit', async event => {
    event.preventDefault();
    settingsError.textContent = '';
    const data = Object.fromEntries(new FormData(settingsForm));
    if (data.newPassword !== data.confirmPassword) {
        settingsError.textContent = 'Новый пароль и подтверждение не совпадают';
        return;
    }
    if (data.newPassword && !data.currentPassword) {
        settingsError.textContent = 'Введите текущий пароль для его изменения';
        return;
    }
    delete data.confirmPassword;
    if (!data.newPassword) {
        delete data.newPassword;
        delete data.currentPassword;
    }
    saveButton.disabled = true;
    settingsForm.classList.add('loading');
    try {
        const result = await userApi.updateProfile(data);
        settingsDialog.close();
        showToast(result.message || 'Настройки профиля сохранены');
    } catch (error) {
        settingsError.textContent = error.message || 'Не удалось сохранить настройки';
    } finally {
        saveButton.disabled = false;
        settingsForm.classList.remove('loading');
    }
});

logoutButton?.addEventListener('click', async () => {
    logoutButton.disabled = true;
    try {
        await userApi.logout();
        window.location.replace('/login');
    } catch (error) {
        console.error('Ошибка при выходе:', error);
        logoutButton.disabled = false;
        alert('Не удалось выйти. Попробуйте ещё раз.');
    }
});
