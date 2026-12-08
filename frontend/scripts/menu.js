// Load the table-tab handlers before building menu links that activate those tabs.
import './table-data-view.js';

import { applyRoles } from './guard.js';
import { initPreferences } from './preferences.js';

const table = (name, label, roles) => ({ label, href: `/?table=${name}`, table: name, roles });
const report = (name, label) => ({ label, href: `/documents?report=${name}` });
const SEPARATOR = { separator: true };

const MENU = [
    { label: 'Разное', items: [
        { label: 'Обновить страницу', action: 'reload' },
        { label: 'SQL-консоль', href: '/documents', roles: 'role_admin' }
    ] },
    { label: 'Документы', page: 'documents', roles: 'role_admin', items: [
        report('clients', 'Список клиентов'), report('employees', 'Список сотрудников'), report('workplaces', 'Список рабочих мест')
    ] },
    { label: 'Клиенты', items: [
        table('clients', 'Клиенты', 'role_admin role_operator'),
        table('sessions', 'Сеансы', 'role_admin role_operator'),
        table('bookings', 'Бронирования', 'role_admin role_operator'),
        table('invoices', 'Счета', 'role_admin role_accountant')
    ] },
    { label: 'Персонал', items: [
        table('employees', 'Сотрудники', 'role_admin role_hr'),
        table('positions', 'Должности', 'role_admin role_hr')
    ] },
    { label: 'Оборудование', items: [
        table('workplaces', 'Рабочие места'),
        table('motherboards', 'Материнские платы', 'role_admin role_tech_spec role_user'),
        table('processors', 'Процессоры', 'role_admin role_tech_spec role_user'),
        table('ram', 'Оперативная память', 'role_admin role_tech_spec role_user'),
        table('monitors', 'Мониторы', 'role_admin role_tech_spec role_user'),
        table('mice', 'Мыши', 'role_admin role_tech_spec role_user'),
        table('keyboards', 'Клавиатуры', 'role_admin role_tech_spec role_user'),
        table('software', 'Программное обеспечение', 'role_admin role_tech_spec role_user')
    ] },
    {
        label: 'Связи рабочих мест',
        roles: 'role_admin role_tech_spec',
        items: [
            table('workplace-hdd', 'Рабочее место — HDD', 'role_admin role_tech_spec'),
            table('workplace-ssd', 'Рабочее место — SSD', 'role_admin role_tech_spec'),
            table('workplace-gpu', 'Рабочее место — видеокарты', 'role_admin role_tech_spec'),
            table('workplace-monitors', 'Рабочее место — мониторы', 'role_admin role_tech_spec'),
            table('workplace-ram', 'Рабочее место — оперативная память', 'role_admin role_tech_spec'),
            table('workplace-software', 'Рабочее место — ПО', 'role_admin role_tech_spec')
        ]
    },
    { label: 'Справочники', items: [
        table('tariffs', 'Тарифы'),
        table('streets', 'Улицы', 'role_admin role_hr'),
        table('units', 'Единицы измерения'),
        table('memory-types', 'Типы памяти', 'role_admin role_tech_spec role_user'),
        table('form-factors', 'Форм-факторы', 'role_admin role_tech_spec role_user'),
        table('sockets', 'Сокеты', 'role_admin role_tech_spec role_user')
    ] },
    { label: 'Просмотр данных', href: '/', page: 'data' },
    { label: 'Аналитика', href: '/analytics', page: 'analytics', roles: 'role_admin role_accountant' },
    { label: 'Окно', items: [
        { label: 'Просмотр данных', href: '/' },
        { label: 'Документы', href: '/documents', roles: 'role_admin' },
        { label: 'Аналитика', href: '/analytics', roles: 'role_admin role_accountant' },
        SEPARATOR,
        { label: 'Во весь экран', action: 'fullscreen' }
    ] },
    { label: 'Справка', items: [
        { label: 'Руководство пользователя', href: '/user-guide', page: 'user-guide' },
        { label: 'О программе', href: '/about', page: 'about' }
    ] },
    { label: 'Настройки', page: 'preferences', preferences: true }
];

const ACTIONS = {
    reload: () => location.reload(),
    fullscreen: () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()
};
const PAGES = {
    '/': 'data', '/analytics': 'analytics', '/documents': 'documents', '/settings': 'settings',
    '/user-guide': 'user-guide', '/about': 'about'
};
const current = PAGES[location.pathname];

function roles(item) { return item.roles ? ` data-roles="${item.roles}"` : ''; }
function renderDropdownItem(item) {
    if (item.separator) return '<div class="menu-separator"></div>';
    if (item.href) return `<a class="menu-dropdown-item" href="${item.href}"${item.table ? ` data-table="${item.table}"` : ''}${roles(item)}>${item.label}</a>`;
    return `<button type="button" class="menu-dropdown-item" data-action="${item.action}"${roles(item)}>${item.label}</button>`;
}
function renderTopItem(item) {
    const active = item.page && item.page === current ? ' active' : '';
    const button = item.items || item.preferences
        ? `<button type="button" class="menu-button${active}">${item.label}</button>`
        : `<a class="menu-button${active}" href="${item.href}"${roles(item)}>${item.label}</a>`;
    const dropdownContent = item.preferences
        ? `<div class="preferences-dropdown">
            <label class="preference-control"><span data-i18n="font">Шрифт</span><select data-preference="font"><option value="inter">Inter</option><option value="system">System</option><option value="roboto">Roboto</option></select></label>
            <label class="preference-control"><span data-i18n="language">Язык</span><select data-preference="language"><option value="ru">Русский</option><option value="en">English</option></select></label>
            <label class="preference-control"><span data-i18n="theme">Тема</span><select data-preference="theme"><option value="dark">Тёмная</option><option value="light">Светлая</option></select></label>
        </div>`
        : item.items ? item.items.map(renderDropdownItem).join('') : '';
    const dropdown = item.items || item.preferences ? `<div class="menu-dropdown">${dropdownContent}</div>` : '';
    return `<div class="menu-item"${roles(item)}>${button}${dropdown}</div>`;
}

const menuBar = document.getElementById('menuBar');
if (menuBar) menuBar.innerHTML = MENU.map(renderTopItem).join('');
initPreferences();
applyRoles().catch(error => console.error('Не удалось применить права интерфейса:', error));

function closeMenu() { document.querySelectorAll('.menu-item.open').forEach(item => item.classList.remove('open')); }
document.addEventListener('click', event => {
    const menuButton = event.target.closest('.menu-item > button.menu-button');
    if (menuButton) {
        const item = menuButton.closest('.menu-item');
        const wasOpen = item.classList.contains('open');
        closeMenu();
        if (!wasOpen) item.classList.add('open');
        return;
    }
    const actionButton = event.target.closest('.menu-dropdown-item[data-action]');
    if (actionButton) { closeMenu(); ACTIONS[actionButton.dataset.action]?.(); return; }
    const tableLink = event.target.closest('.menu-dropdown-item[data-table]');
    if (tableLink) {
        const tab = document.querySelector(`.table-tab[data-table="${tableLink.dataset.table}"]`);
        if (tab) {
            event.preventDefault();
            history.replaceState(null, '', tableLink.getAttribute('href'));
            tab.click();
        }
    }
    if (!event.target.closest('.menu-item')) closeMenu();
});
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });

if (current === 'data') {
    const name = new URLSearchParams(location.search).get('table');
    if (name) document.querySelector(`.table-tab[data-table="${name}"]`)?.click();
}
