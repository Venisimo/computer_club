import { clientApi } from '../../api/client.api.ts';
import { employeeApi } from '../../api/employee.api.ts';
import { workplaceApi } from '../../api/workplace.api.ts';
import { guard } from './guard.js';

guard('home');

const tables = {
    workplaces: { title: 'Рабочие места', api: workplaceApi, records: [], columns: [
        ['id', 'ID'], ['Статус', 'Статус'], ['Тариф', 'Тариф'], ['Материнская плата', 'Материнская плата'],
        ['Оперативная память', 'Оперативная память'], ['Процессор', 'Процессор'], ['Мышь', 'Мышь'], ['Клавиатура', 'Клавиатура']
    ] },
    employees: { title: 'Сотрудники', api: employeeApi, records: [], columns: [
        ['id', 'ID'], ['Фамилия', 'Фамилия'], ['Имя', 'Имя'], ['Отчество', 'Отчество'], ['Оклад', 'Оклад'],
        ['Должность', 'Должность'], ['Город', 'Город'], ['Улица', 'Улица'], ['Дом', 'Дом'], ['Квартира', 'Квартира'], ['Дата увольнения', 'Дата увольнения']
    ] },
    clients: { title: 'Клиенты', api: clientApi, records: [], columns: [['id', 'ID'], ['Фамилия', 'Фамилия'], ['Имя', 'Имя'], ['Отчество', 'Отчество']] },
    sessions: { title: 'Сеансы', records: [], columns: [] }, tariffs: { title: 'Тарифы', records: [], columns: [] },
    positions: { title: 'Должности', records: [], columns: [] }, bookings: { title: 'Бронирования', records: [], columns: [] },
    equipment: { title: 'Оборудование', records: [], columns: [] }, invoices: { title: 'Счета', records: [], columns: [] },
    streets: { title: 'Улицы', records: [], columns: [] }, units: { title: 'Единицы измерения', records: [], columns: [] },
    'memory-types': { title: 'Типы памяти', records: [], columns: [] }, 'form-factors': { title: 'Форм-факторы', records: [], columns: [] },
    sockets: { title: 'Сокеты', records: [], columns: [] }, motherboards: { title: 'Материнские платы', records: [], columns: [] },
    processors: { title: 'Процессоры', records: [], columns: [] }, ram: { title: 'Модули памяти', records: [], columns: [] },
    monitors: { title: 'Мониторы', records: [], columns: [] }, mice: { title: 'Мыши', records: [], columns: [] },
    keyboards: { title: 'Клавиатуры', records: [], columns: [] }, software: { title: 'Программы', records: [], columns: [] }
};

let currentTable = 'workplaces';
const recordsContainer = document.getElementById('recordsContainer');
const tableTitle = document.getElementById('tableTitle');
const recordCount = document.getElementById('recordCount');
const searchInput = document.getElementById('searchInput');

function escapeHtmlText(value) {
    return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;');
}

function escapeHtml(value) {
    if (value === null || value === undefined || value === '') return '—';
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) value = value.slice(0, 10).split('-').reverse().join('.');
    return escapeHtmlText(value);
}

function createDatabaseTable(table, records) {
    if (!table.columns.length) return '';
    const hasActions = typeof table.rowActions === 'function';
    const headers = table.columns.map(([, label]) => `<th>${escapeHtmlText(label)}</th>`).join('') + (hasActions ? '<th></th>' : '');
    const rows = records.map(record => `<tr>${table.columns.map(([key, label]) => `<td data-label="${escapeHtmlText(label)}">${escapeHtml(record[key])}</td>`).join('')}${hasActions ? `<td class="row-actions">${table.rowActions(record)}</td>` : ''}</tr>`).join('');
    return `<div class="database-table-wrap"><table class="database-table"><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

export function renderRecords() {
    const table = tables[currentTable];
    const searchValue = searchInput.value.toLowerCase().trim();
    tableTitle.textContent = table.title;
    const filteredRecords = table.records.filter(record => JSON.stringify(record).toLowerCase().includes(searchValue));
    recordCount.textContent = `${filteredRecords.length} записей`;

    if (table.loading) {
        recordsContainer.innerHTML = '<div class="empty-state"><i data-lucide="loader-circle"></i><h3>Загрузка данных...</h3></div>';
        lucide.createIcons();
        return;
    }
    if (table.error) {
        recordsContainer.innerHTML = `<div class="empty-state"><i data-lucide="triangle-alert"></i><h3>Не удалось загрузить данные</h3><p>${escapeHtml(table.error)}</p></div>`;
        lucide.createIcons();
        return;
    }
    if (!filteredRecords.length) {
        recordsContainer.innerHTML = `<div class="empty-state"><i data-lucide="database"></i><h3>${table.records.length ? 'Ничего не найдено' : 'Данные не найдены'}</h3><p>${table.records.length ? 'Попробуйте изменить поисковый запрос.' : 'В таблице нет записей.'}</p></div>`;
        lucide.createIcons();
        return;
    }
    if (table.columns.length) recordsContainer.innerHTML = createDatabaseTable(table, filteredRecords);
    else recordsContainer.innerHTML = `<div class="empty-state"><i data-lucide="database"></i><h3>Формат отображения не настроен</h3><p>Для таблицы «${escapeHtml(table.title)}» нужно добавить поля.</p></div>`;
    lucide.createIcons();
}

async function loadTable(tableName) {
    const table = tables[tableName];
    if (!table.api || table.loaded || table.loading) return;
    table.loading = true;
    table.error = null;
    renderRecords();
    try {
        const data = await table.api.getAll();
        table.records = Array.isArray(data) ? data : [];
        table.loaded = true;
    } catch (error) {
        table.records = [];
        table.error = error.message || 'Ошибка запроса';
    } finally {
        table.loading = false;
        renderRecords();
    }
}

function selectTable(tab) {
    document.querySelector('.table-tab.active')?.classList.remove('active');
    tab.classList.add('active');
    currentTable = tab.dataset.table;
    searchInput.value = '';
    renderRecords();
    loadTable(currentTable);
    document.dispatchEvent(new CustomEvent('table-changed', { detail: { table: currentTable } }));
}

document.querySelectorAll('.table-tab').forEach(tab => tab.addEventListener('click', () => selectTable(tab)));
document.querySelectorAll('[data-select-table]').forEach(button => button.addEventListener('click', () => {
    const tab = document.querySelector(`.table-tab[data-table="${button.dataset.selectTable}"]`);
    if (tab) selectTable(tab);
}));
searchInput.addEventListener('input', renderRecords);

renderRecords();
loadTable(currentTable);

export function getExportContext() { return { tables, currentTable }; }
export function reloadCurrentTable() {
    const table = tables[currentTable];
    table.loaded = false;
    table.error = null;
    return loadTable(currentTable);
}
