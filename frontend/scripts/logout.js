import { userApi } from '../../api/user.api.ts';

const profileMenu = document.getElementById('profileMenu');
const profileButton = document.getElementById('profileButton');
const logoutButton = document.getElementById('logoutButton');

if (!document.getElementById('settingsProfileButton')) {
    const settingsButton = document.createElement('button');
    settingsButton.type = 'button';
    settingsButton.id = 'settingsProfileButton';
    settingsButton.className = 'profile-dropdown-item';
    settingsButton.innerHTML = '<i data-lucide="settings"></i><span>Настройки профиля</span>';
    logoutButton?.before(settingsButton);
    window.lucide?.createIcons();
}

const settingsProfileButton = document.getElementById('settingsProfileButton');

profileButton?.addEventListener('click', event => {
    event.stopPropagation();
    profileMenu?.classList.toggle('open');
});

settingsProfileButton?.addEventListener('click', () => {
    profileMenu?.classList.remove('open');
    window.location.href = '/settings';
});

document.addEventListener('click', event => {
    if (!profileMenu?.contains(event.target)) profileMenu?.classList.remove('open');
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape') profileMenu?.classList.remove('open');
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
