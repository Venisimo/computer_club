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
const sortByTable = {};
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

function compareValues(a, b) {
    if (a === null || a === undefined || a === '') return b === null || b === undefined || b === '' ? 0 : 1;
    if (b === null || b === undefined || b === '') return -1;

    const aText = String(a).trim();
    const bText = String(b).trim();
    const aNumber = typeof a === 'number' ? a : (aText !== '' ? Number(aText) : NaN);
    const bNumber = typeof b === 'number' ? b : (bText !== '' ? Number(bText) : NaN);
    if (Number.isFinite(aNumber) && Number.isFinite(bNumber)) return aNumber - bNumber;

    const aDate = typeof a === 'string' && /^\d{4}-\d{2}-\d{2}/.test(aText) ? Date.parse(aText) : NaN;
    const bDate = typeof b === 'string' && /^\d{4}-\d{2}-\d{2}/.test(bText) ? Date.parse(bText) : NaN;
    if (Number.isFinite(aDate) && Number.isFinite(bDate)) return aDate - bDate;

    return aText.localeCompare(bText, 'ru', { numeric: true, sensitivity: 'base' });
}

function sortRecords(tableName, records) {
    const sort = sortByTable[tableName];
    if (!sort) return records;
    const direction = sort.direction === 'asc' ? 1 : -1;
    return [...records].sort((a, b) => compareValues(a[sort.key], b[sort.key]) * direction);
}

function createDatabaseTable(table, records) {
    if (!table.columns.length) return '';
    const sort = sortByTable[currentTable];
    const hasActions = typeof table.rowActions === 'function';
    const headers = table.columns.map(([key, label]) => {
        const active = sort?.key === key;
        const direction = active ? sort.direction : null;
        const indicator = direction === 'asc' ? ' ▲' : direction === 'desc' ? ' ▼' : ' ↕';
        const ariaSort = direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : 'none';
        return `<th aria-sort="${ariaSort}"><button type="button" class="table-sort${active ? ' active' : ''}" data-sort-key="${escapeHtmlText(key)}" aria-label="Сортировать по столбцу ${escapeHtmlText(label)}${direction ? (direction === 'asc' ? ' по возрастанию' : ' по убыванию') : ''}" title="Нажмите для сортировки">${escapeHtmlText(label)}<span class="sort-indicator" aria-hidden="true">${indicator}</span></button></th>`;
    }).join('') + (hasActions ? '<th aria-label="Действия"></th>' : '');
    const rows = records.map(record => `<tr>${table.columns.map(([key, label]) => `<td data-label="${escapeHtmlText(label)}">${escapeHtml(record[key])}</td>`).join('')}${hasActions ? `<td class="row-actions">${table.rowActions(record)}</td>` : ''}</tr>`).join('');
    return `<div class="database-table-wrap"><table class="database-table"><thead><tr>${headers}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

export function renderRecords() {
    const table = tables[currentTable];
    const searchValue = searchInput.value.toLowerCase().trim();
    tableTitle.textContent = table.title;
    const matchingRecords = table.records.filter(record => JSON.stringify(record).toLowerCase().includes(searchValue));
    const filteredRecords = sortRecords(currentTable, matchingRecords);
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

recordsContainer.addEventListener('click', event => {
    const sortButton = event.target.closest('[data-sort-key]');
    if (!sortButton) return;
    const key = sortButton.dataset.sortKey;
    const previousSort = sortByTable[currentTable];
    sortByTable[currentTable] = {
        key,
        direction: previousSort?.key === key && previousSort.direction === 'asc' ? 'desc' : 'asc'
    };
    renderRecords();
});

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

export function getExportContext() {
    const table = tables[currentTable];
    return { tables, currentTable, name: currentTable, title: table.title, columns: table.columns, rows: table.records };
}
export function reloadCurrentTable() {
    const table = tables[currentTable];
    table.loaded = false;
    table.error = null;
    return loadTable(currentTable);
}
