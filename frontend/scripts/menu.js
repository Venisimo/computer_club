import { applyRoles } from './guard.js';

const table = (name, label, roles) => ({ label, href: `/?table=${name}`, table: name, roles });
const report = (name, label) => ({ label, href: `/documents?report=${name}` });
const SEPARATOR = { separator: true };

// Единое меню для всех страниц. Пункт с items — выпадающий список, с href — обычная ссылка.
const MENU = [
    { label: 'Разное', items: [
        { label: 'Обновить страницу', action: 'reload' },
        { label: 'SQL-консоль', href: '/documents', roles: 'role_admin' }
    ] },
    { label: 'Документы', page: 'documents', items: [
        report('clients', 'Список клиентов'),
        report('employees', 'Список сотрудников'),
        report('workplaces', 'Список рабочих мест')
    ] },
    { label: 'Клиенты', items: [
        table('clients', 'Клиенты'), table('sessions', 'Сеансы'),
        table('bookings', 'Бронирования'), table('invoices', 'Счета')
    ] },
    { label: 'Персонал', items: [
        table('employees', 'Сотрудники', 'role_admin role_hr'), table('positions', 'Должности')
    ] },
    { label: 'Оборудование', items: [
        table('workplaces', 'Рабочие места'), table('equipment', 'Оборудование'), SEPARATOR,
        table('motherboards', 'Материнские платы'), table('processors', 'Процессоры'),
        table('ram', 'Модули памяти'), table('monitors', 'Мониторы'), table('mice', 'Мыши'),
        table('keyboards', 'Клавиатуры'), table('software', 'Программы')
    ] },
    { label: 'Справочники', items: [
        table('tariffs', 'Тарифы'), table('streets', 'Улицы'), table('units', 'Единицы измерения'),
        table('memory-types', 'Типы памяти'), table('form-factors', 'Форм-факторы'), table('sockets', 'Сокеты')
    ] },
    { label: 'Просмотр данных', href: '/', page: 'data' },
    { label: 'Аналитика', href: '/analytics', page: 'analytics', roles: 'role_admin' },
    { label: 'Окно', items: [
        { label: 'Просмотр данных', href: '/' },
        { label: 'Аналитика', href: '/analytics', roles: 'role_admin' },
        SEPARATOR,
        { label: 'Во весь экран', action: 'fullscreen' }
    ] },
    { label: 'Справка', items: [{ label: 'О программе', action: 'about' }] }
];

const ACTIONS = {
    reload: () => location.reload(),
    fullscreen: () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.(),
    about: () => alert('GameZone — информационная система компьютерного клуба.\nКурсовая работа по базам данных.')
};

const PAGES = { '/': 'data', '/analytics': 'analytics', '/documents': 'documents' };
const current = PAGES[location.pathname];

function roles(item) {
    return item.roles ? ` data-roles="${item.roles}"` : '';
}

function renderDropdownItem(item) {
    if (item.separator) return '<div class="menu-separator"></div>';
    if (item.href) {
        return `<a class="menu-dropdown-item" href="${item.href}"${item.table ? ` data-table="${item.table}"` : ''}${roles(item)}>${item.label}</a>`;
    }
    return `<button type="button" class="menu-dropdown-item" data-action="${item.action}"${roles(item)}>${item.label}</button>`;
}

function renderTopItem(item) {
    const active = item.page && item.page === current ? ' active' : '';
    const button = item.items
        ? `<button type="button" class="menu-button${active}">${item.label}</button>`
        : `<a class="menu-button${active}" href="${item.href}">${item.label}</a>`;
    const dropdown = item.items ? `<div class="menu-dropdown">${item.items.map(renderDropdownItem).join('')}</div>` : '';
    return `<div class="menu-item"${roles(item)}>${button}${dropdown}</div>`;
}

document.getElementById('menuBar').innerHTML = MENU.map(renderTopItem).join('');
applyRoles().catch(error => console.error('Не удалось применить права интерфейса:', error));

function closeMenu() {
    document.querySelectorAll('.menu-item.open').forEach(item => item.classList.remove('open'));
}

document.addEventListener('click', event => {
    // Кнопка-родитель выпадающего списка: открыть/закрыть
    const menuButton = event.target.closest('.menu-item > button.menu-button');
    if (menuButton) {
        const item = menuButton.closest('.menu-item');
        const wasOpen = item.classList.contains('open');
        closeMenu();
        if (!wasOpen) item.classList.add('open');
        return;
    }

    // Пункт-действие (обновить, во весь экран, о программе)
    const actionButton = event.target.closest('.menu-dropdown-item[data-action]');
    if (actionButton) {
        closeMenu();
        ACTIONS[actionButton.dataset.action]?.();
        return;
    }

    // Пункт-таблица: на странице данных переключаем вкладку без перезагрузки
    const tableLink = event.target.closest('.menu-dropdown-item[data-table]');
    if (tableLink) {
        const tab = document.querySelector(`.table-tab[data-table="${tableLink.dataset.table}"]`);
        if (tab) {
            event.preventDefault();
            history.replaceState(null, '', tableLink.getAttribute('href'));
            tab.click();
        }
    }

    closeMenu();
});

document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });

// Переход на /?table=... с другой страницы
if (current === 'data') {
    const name = new URLSearchParams(location.search).get('table');
    if (name) document.querySelector(`.table-tab[data-table="${name}"]`)?.click();
}
