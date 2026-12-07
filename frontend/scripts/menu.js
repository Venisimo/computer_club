const routes = { data: '/', analytics: '/analytics' };
const current = location.pathname === routes.analytics ? 'analytics' : 'data';
import { applyRoles } from './guard.js';

applyRoles();

document.querySelectorAll('.menu-button[data-view]').forEach(button => {
    button.classList.toggle('active', button.dataset.view === current);
    button.addEventListener('click', () => {
        location.href = routes[button.dataset.view];
    });
});

function closeMenu() {
    document.querySelectorAll('.menu-item.open')
        .forEach(item => item.classList.remove('open'));
}

document.addEventListener('click', closeMenu);
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
});