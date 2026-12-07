import { applyRoles } from './guard.js';

const routes = { data: '/', analytics: '/analytics', documents: '/documents' };
const current = location.pathname === routes.analytics ? 'analytics' : location.pathname === routes.documents ? 'documents' : 'data';

applyRoles().catch(error => console.error('Не удалось применить права интерфейса:', error));

document.querySelectorAll('.menu-button[data-view]').forEach(button => {
    button.classList.toggle('active', button.dataset.view === current);
    button.addEventListener('click', () => { location.href = routes[button.dataset.view]; });
});

document.addEventListener('click', event => {
    const menuButton = event.target.closest('.menu-item > .menu-button');
    if (menuButton && !menuButton.dataset.view) {
        event.stopPropagation();
        const item = menuButton.closest('.menu-item');
        const wasOpen = item.classList.contains('open');
        closeMenu();
        if (!wasOpen) item.classList.add('open');
        return;
    }
    if (!event.target.closest('.menu-item')) closeMenu();
});

function closeMenu() {
    document.querySelectorAll('.menu-item.open').forEach(item => item.classList.remove('open'));
}

document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
