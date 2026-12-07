import { setAnalyticsActive } from './analytics.js';

const analyticsView = document.getElementById('analyticsView');
const dataSections = ['.table-navigation', '.sql-console', '.content-section']
    .map(selector => document.querySelector(selector));
const pageTitle = document.querySelector('.page-heading h2');
const pageDescription = document.querySelector('.page-heading p');
const menuBar = document.getElementById('menuBar');

/* =========================
   Переключение разделов
========================= */

function showView(name) {
    const isAnalytics = name === 'analytics';

    dataSections.forEach(section => {
        if (section) section.hidden = isAnalytics;
    });
    if (analyticsView) analyticsView.hidden = !isAnalytics;

    if (pageTitle) {
        pageTitle.textContent = isAnalytics ? 'Аналитика' : 'Просмотр данных';
    }
    if (pageDescription) {
        pageDescription.textContent = isAnalytics
            ? 'Дашборд по сеансам, выручке и загрузке рабочих мест'
            : 'Информация обо всех объектах компьютерного клуба';
    }

    menuBar?.querySelectorAll('[data-view]').forEach(button => {
        button.classList.toggle('active', button.dataset.view === name);
    });

    setAnalyticsActive(isAnalytics);
}

/* =========================
   Кнопка "Аналитика" в меню
========================= */

document.querySelectorAll('.menu-button[data-view="analytics"]').forEach(button => {
    button.addEventListener('click', () => showView('analytics'));
});

/* =========================
   Закрытие открытых меню по клику вне / Esc
========================= */

function closeMenu() {
    document.querySelectorAll('.menu-item.open')
        .forEach(item => item.classList.remove('open'));
}

document.addEventListener('click', closeMenu);
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeMenu();
});