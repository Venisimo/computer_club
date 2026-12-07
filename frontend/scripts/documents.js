import { userApi } from '../../api/user.api.ts';

const reports = {
    clients: { title: 'Список клиентов', query: 'SELECT id, "Фамилия", "Имя", "Отчество"\nFROM public."Клиент"\nORDER BY id;' },
    employees: { title: 'Список сотрудников', query: 'SELECT *\nFROM public."Сотрудники (подробно)"\nORDER BY id;' },
    workplaces: { title: 'Список рабочих мест', query: 'SELECT *\nFROM public."Рабочие места (подробно)"\nORDER BY id;' }
};

const sqlInput = document.getElementById('sqlInput');
const runButton = document.getElementById('sqlRunButton');
const resultElement = document.getElementById('sqlResult');
const messageElement = document.getElementById('sqlMessage');
const titleElement = document.getElementById('documentTitle');
const consoleElement = document.querySelector('.documents-console');
const noAccessElement = document.getElementById('noSqlAccess');
let currentReport = null;
let lastResult = null;
let canAccessDocuments = false;

export function getExportContext() {
    return { name: currentReport ?? 'sql_query', title: titleElement.textContent,
        columns: (lastResult?.columns ?? []).map(column => [column, column]), rows: lastResult?.rows ?? [] };
}
function setMessage(message, isError = false) {
    messageElement.className = `sql-message${isError ? ' error' : ''}`;
    messageElement.textContent = message;
}
function selectReport(reportId, updateUrl = true) {
    if (!canAccessDocuments) return;
    const report = reports[reportId];
    if (!report) return;
    currentReport = reportId;
    lastResult = null;
    titleElement.textContent = report.title;
    sqlInput.value = report.query;
    resultElement.replaceChildren();
    messageElement.textContent = '';
    document.querySelectorAll('[data-report]').forEach(button => button.classList.toggle('active', button.dataset.report === reportId));
    if (updateUrl) history.replaceState(null, '', `/documents?report=${encodeURIComponent(reportId)}`);
    sqlInput.focus();
}
function renderResult(data) {
    resultElement.replaceChildren();
    lastResult = data.columns?.length ? data : null;
    if (!data.columns?.length) { setMessage(`Запрос выполнен. Затронуто строк: ${data.rowCount ?? 0}`); return; }
    const wrap = document.createElement('div'); wrap.className = 'database-table-wrap';
    const table = document.createElement('table'); table.className = 'database-table';
    const thead = document.createElement('thead'); const headerRow = document.createElement('tr');
    for (const column of data.columns) { const th = document.createElement('th'); th.textContent = column; headerRow.append(th); }
    thead.append(headerRow); const tbody = document.createElement('tbody');
    for (const row of data.rows ?? []) {
        const tr = document.createElement('tr');
        for (const column of data.columns) {
            const td = document.createElement('td'); const value = row[column];
            td.textContent = value === null || value === undefined ? '—' : typeof value === 'object' ? JSON.stringify(value) : String(value);
            tr.append(td);
        }
        tbody.append(tr);
    }
    table.append(thead, tbody); wrap.append(table); resultElement.append(wrap);
    setMessage(`Запрос выполнен. Строк: ${data.rows?.length ?? 0}`);
}
async function runQuery() {
    if (!canAccessDocuments) return;
    const query = sqlInput.value.trim();
    if (!query) { setMessage('Введите SQL-запрос или выберите документ.', true); return; }
    runButton.disabled = true; lastResult = null; resultElement.replaceChildren(); setMessage('Выполнение запроса...');
    try {
        const { sqlApi } = await import('../../api/sql.api.ts');
        renderResult(await sqlApi.run(query));
    } catch (error) { setMessage(error.message || 'Ошибка выполнения запроса', true); }
    finally { runButton.disabled = false; }
}

document.querySelectorAll('[data-report]').forEach(button => button.addEventListener('click', () => selectReport(button.dataset.report)));
runButton?.addEventListener('click', runQuery);
sqlInput?.addEventListener('keydown', event => { if (event.ctrlKey && event.key === 'Enter') runQuery(); });

async function init() {
    try {
        const me = await userApi.me();
        if (me.role !== 'role_admin') {
            // Do not expose report templates or employee/client data to non-admins.
            location.replace('/');
            return;
        }
        canAccessDocuments = true;
        if (consoleElement) consoleElement.hidden = false;
        if (noAccessElement) noAccessElement.hidden = true;
        const reportId = new URLSearchParams(location.search).get('report');
        if (reportId) selectReport(reportId, false);
    } catch { location.replace('/login'); }
}
init();
