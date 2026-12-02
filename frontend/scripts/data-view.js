import { guard } from './guard.js';
guard('home');

const tables = {
    workplaces: {
        title: 'Рабочие места',
        endpoint: '/workplaces',
        records: [],
        columns: [
            ['id', 'ID'], ['Статус', 'Статус'], ['Тариф', 'Тариф'],
            ['Материнская плата', 'Материнская плата'], ['Оперативная память', 'Оперативная память'],
            ['Процессор', 'Процессор'], ['Мышь', 'Мышь'], ['Клавиатура', 'Клавиатура']
        ]
    },
    employees: {
        title: 'Сотрудники',
        endpoint: '/employees',
        records: [],
        columns: [
            ['id', 'ID'], ['Фамилия', 'Фамилия'], ['Имя', 'Имя'], ['Отчество', 'Отчество'],
            ['Оклад', 'Оклад'], ['Должность', 'Должность'], ['Город', 'Город'],
            ['Улица', 'Улица'], ['Дом', 'Дом'], ['Квартира', 'Квартира'], ['Дата увольнения', 'Дата увольнения']
        ]
    },
    clients: {
        title: 'Клиенты',
        endpoint: '/clients',
        records: [],
        columns: [['id', 'ID'], ['Фамилия', 'Фамилия'], ['Имя', 'Имя'], ['Отчество', 'Отчество']]
    },

    sessions: { title: 'Сеансы', records: [], columns: [] },
    tariffs: { title: 'Тарифы', records: [], columns: [] },
    positions: { title: 'Должности', records: [], columns: [] },
    bookings: { title: 'Бронирования', records: [], columns: [] },
    equipment: { title: 'Оборудование', records: [], columns: [] }
};

let currentTable = 'workplaces';

const recordsContainer = document.getElementById('recordsContainer');
const tableTitle = document.getElementById('tableTitle');
const recordCount = document.getElementById('recordCount');
const searchInput = document.getElementById('searchInput');

function escapeHtml(value) {
    if (value === null || value === undefined || value === '') return '—';
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) {
        return escapeHtmlText(value.slice(0, 10).split('-').reverse().join('.'));
    }
    return escapeHtmlText(String(value));
}

function escapeHtmlText(value) {
    return value
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

function createDatabaseTable(table, records) {
    if (table.columns.length === 0) return '';

    const headers = table.columns.map(([, label]) => `<th>${escapeHtmlText(label)}</th>`).join('');
    const rows = records.map(record => `
        <tr>
            ${table.columns.map(([key]) => `<td data-label="${escapeHtmlText(table.columns.find(([columnKey]) => columnKey === key)?.[1] || key)}">${escapeHtml(record[key])}</td>`).join('')}
        </tr>
    `).join('');

    return `
        <div class="database-table-wrap">
            <table class="database-table">
                <thead><tr>${headers}</tr></thead>
                <tbody>${rows}</tbody>
            </table>
        </div>
    `;
}

function renderRecords() {
    const table = tables[currentTable];
    const searchValue = searchInput.value.toLowerCase().trim();

    tableTitle.textContent = table.title;

    const filteredRecords = table.records.filter(record =>
        JSON.stringify(record).toLowerCase().includes(searchValue)
    );

    recordCount.textContent = `${filteredRecords.length} записей`;

    if (table.loading) {
        recordsContainer.innerHTML = `
            <div class="empty-state"><i data-lucide="loader-circle"></i><h3>Загрузка данных...</h3></div>
        `;
        lucide.createIcons();
        return;
    }

    if (filteredRecords.length === 0) {
        recordsContainer.innerHTML = `
            <div class="empty-state">
                <i data-lucide="database"></i>
                <h3>${table.records.length === 0 ? 'Данные не найдены' : 'Ничего не найдено'}</h3>
                <p>${table.records.length === 0 ? 'В таблице нет записей.' : 'Попробуйте изменить поисковый запрос.'}</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    if (['workplaces', 'employees', 'clients'].includes(currentTable)) {
        recordsContainer.innerHTML = createDatabaseTable(table, filteredRecords);
    } else {
        recordsContainer.innerHTML = `
            <div class="empty-state">
                <i data-lucide="database"></i>
                <h3>Формат отображения не настроен</h3>
                <p>Для таблицы «${table.title}» нужно добавить собственные поля.</p>
            </div>
        `;
    }

    lucide.createIcons();
}

async function loadTable(tableName) {
    const table = tables[tableName];
    if (!table.endpoint || table.loaded) return;

    table.loading = true;
    renderRecords();

    try {
        const response = await fetch(`/api/v1${table.endpoint}`);
        const data = await response.json().catch(() => ({ message: 'Ошибка ответа сервера' }));

        if (!response.ok) throw new Error(data.message || 'Не удалось загрузить данные');

        table.records = Array.isArray(data) ? data : [];
        table.loaded = true;
    } catch (error) {
        table.records = [];
        table.error = error.message;
    } finally {
        table.loading = false;
        renderRecords();
    }
}

document.querySelectorAll('.table-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelector('.table-tab.active')?.classList.remove('active');
        tab.classList.add('active');
        currentTable = tab.dataset.table;
        searchInput.value = '';
        renderRecords();
        loadTable(currentTable);
    });
});

searchInput.addEventListener('input', renderRecords);

renderRecords();
loadTable(currentTable);
