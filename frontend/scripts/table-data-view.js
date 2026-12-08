import { request } from '../../api/http.ts';
import { userApi } from '../../api/user.api.ts';

const TABLES = {
  tariffs: ['Тарифы', '/data/tariffs', 'role_admin role_operator role_tech_spec role_accountant role_user'],
  bookings: ['Бронирования', '/data/bookings', 'role_admin role_operator'],
  sessions: ['Сеансы', '/data/sessions', 'role_admin role_operator'],
  invoices: ['Счета', '/data/invoices', 'role_admin role_accountant'],
  'memory-types': ['Типы памяти', '/data/lookups/memory-types', 'role_admin role_tech_spec role_user'],
  'form-factors': ['Форм-факторы', '/data/lookups/form-factors', 'role_admin role_tech_spec role_user'],
  sockets: ['Сокеты', '/data/lookups/sockets', 'role_admin role_tech_spec role_user'],
  units: ['Единицы измерения', '/data/lookups/units', 'role_admin role_operator role_tech_spec role_accountant role_hr role_user'],
  streets: ['Улицы', '/data/lookups/streets', 'role_admin role_hr'],
  positions: ['Должности', '/data/lookups/positions', 'role_admin role_hr'],
  cities: ['Города', '/data/lookups/cities', 'role_admin role_hr'],
  hdd: ['HDD', '/data/equipment/hdd', 'role_admin role_tech_spec role_user'],
  ssd: ['SSD', '/data/equipment/ssd', 'role_admin role_tech_spec role_user'],
  gpus: ['Видеокарты', '/data/equipment/gpus', 'role_admin role_tech_spec role_user'],
  monitors: ['Мониторы', '/data/equipment/monitors', 'role_admin role_tech_spec role_user'],
  mice: ['Мыши', '/data/equipment/mice', 'role_admin role_tech_spec role_user'],
  keyboards: ['Клавиатуры', '/data/equipment/keyboards', 'role_admin role_tech_spec role_user'],
  motherboards: ['Материнские платы', '/data/equipment/motherboards', 'role_admin role_tech_spec role_user'],
  ram: ['Оперативная память', '/data/equipment/ram', 'role_admin role_tech_spec role_user'],
  processors: ['Процессоры', '/data/equipment/processors', 'role_admin role_tech_spec role_user'],
  software: ['Программное обеспечение', '/data/equipment/software', 'role_admin role_tech_spec role_user'],
  'workplace-hdd': ['Рабочее место — HDD', '/data/workplace-hdd', 'role_admin role_tech_spec'],
  'workplace-ssd': ['Рабочее место — SSD', '/data/workplace-ssd', 'role_admin role_tech_spec'],
  'workplace-gpu': ['Рабочее место — видеокарты', '/data/workplace-gpus', 'role_admin role_tech_spec'],
  'workplace-monitors': ['Рабочее место — мониторы', '/data/workplace-monitors', 'role_admin role_tech_spec'],
  'workplace-ram': ['Рабочее место — оперативная память', '/data/workplace-ram', 'role_admin role_tech_spec'],
  'workplace-software': ['Рабочее место — ПО', '/data/workplace-software', 'role_admin role_tech_spec'],
  employees: ['Сотрудники', '/employees', 'role_admin role_hr'],
  clients: ['Клиенты', '/clients', 'role_admin role_operator']
};

function escapeHtml(value) {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) value = value.slice(0, 10).split('-').reverse().join('.');
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;');
}

function compareValues(a, b) {
  if (a === null || a === undefined || a === '') return b === null || b === undefined || b === '' ? 0 : 1;
  if (b === null || b === undefined || b === '') return -1;
  const aText = String(a).trim();
  const bText = String(b).trim();
  const aNumber = aText !== '' ? Number(aText) : NaN;
  const bNumber = bText !== '' ? Number(bText) : NaN;
  if (Number.isFinite(aNumber) && Number.isFinite(bNumber)) return aNumber - bNumber;
  return aText.localeCompare(bText, 'ru', { numeric: true, sensitivity: 'base' });
}

const renderedSort = {};

function renderRows(rows, titleText, key) {
  const root = document.getElementById('recordsContainer');
  const title = document.getElementById('tableTitle');
  const count = document.getElementById('recordCount');
  if (!root) return;

  if (title) title.textContent = titleText;
  if (!rows.length) {
    root.innerHTML = '<div class="empty-state"><i data-lucide="database"></i><h3>Данные не найдены</h3></div>';
    if (window.lucide) lucide.createIcons();
    if (count) count.textContent = '0 записей';
    return;
  }

  const columns = [...new Set(rows.flatMap(row => Object.keys(row)))];
  const sort = renderedSort[key];
  const sortedRows = sort
    ? [...rows].sort((a, b) => compareValues(a[sort.key], b[sort.key]) * (sort.direction === 'asc' ? 1 : -1))
    : rows;

  const headers = columns.map(column => {
    const active = sort?.key === column;
    const direction = active ? sort.direction : null;
    const indicator = direction === 'asc' ? ' ▲' : direction === 'desc' ? ' ▼' : ' ↕';
    const ariaSort = direction === 'asc' ? 'ascending' : direction === 'desc' ? 'descending' : 'none';
    return `<th aria-sort="${ariaSort}"><button type="button" class="table-sort${active ? ' active' : ''}" data-table-sort="${escapeHtml(column)}" aria-label="Сортировать по ${escapeHtml(column)}"><span>${escapeHtml(column)}</span><span class="sort-indicator">${indicator}</span></button></th>`;
  }).join('');

  const body = sortedRows.map(row => `<tr>${columns.map(column => `<td>${escapeHtml(row[column])}</td>`).join('')}</tr>`).join('');

  root.innerHTML = `<div class="database-table-wrap"><table class="database-table"><thead><tr>${headers}</tr></thead><tbody>${body}</tbody></table></div>`;
  if (window.lucide) lucide.createIcons();
  if (count) count.textContent = `${rows.length} записей`;

  root.queryset = { columns, rows: sortedRows, title: titleText, name: key };
}

async function initTableData() {
  const me = await userApi.me();
  const tabs = document.getElementById('tableTabs');
  const root = document.getElementById('recordsContainer');
  if (!tabs || !root) return;

  for (const [key, [label, , roles]] of Object.entries(TABLES)) {
    if (tabs.querySelector(`[data-table="${key}"]`)) continue;
    const button = document.createElement('button');
    button.className = 'table-tab';
    button.dataset.table = key;
    button.dataset.roles = roles;
    button.innerHTML = `<span>${label}</span>`;
    tabs.append(button);
  }

  tabs.querySelectorAll('[data-table]').forEach(tab => {
    const config = TABLES[tab.dataset.table];
    if (config && !config[2].split(' ').includes(me.role)) tab.remove();
  });

  const show = async key => {
    const config = TABLES[key];
    if (!config || !config[2].split(' ').includes(me.role)) return;
    const title = document.getElementById('tableTitle');
    if (title) title.textContent = config[0];
    root.innerHTML = '<div class="empty-state"><i data-lucide="loader-circle"></i><h3>Загрузка данных...</h3></div>';
    if (window.lucide) lucide.createIcons();
    try {
      const rows = await request(config[1]);
      renderRows(rows, config[0], key);
      root.dataset.table = key;
    } catch (error) {
      root.innerHTML = `<div class="empty-state"><i data-lucide="triangle-alert"></i><h3>Не удалось загрузить данные</h3><p>${String(error.message || 'Ошибка запроса').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')}</p></div>`;
      if (window.lucide) lucide.createIcons();
    }
  };

  root.addEventListener('click', event => {
    const button = event.target.closest('[data-table-sort]');
    if (!button) return;
    const key = root.dataset.table;
    const column = button.dataset.tableSort;
    const previous = renderedSort[key];
    renderedSort[key] = { key: column, direction: previous?.key === column && previous.direction === 'asc' ? 'desc' : 'asc' };
    const config = TABLES[key];
    if (config) show(key);
  });

  tabs.addEventListener('click', event => {
    const tab = event.target.closest('[data-table]');
    if (tab && TABLES[tab.dataset.table]) {
      root.dataset.table = tab.dataset.table;
      show(tab.dataset.table);
    }
  });
  document.addEventListener('table-changed', event => show(event.detail.table));

  const selected = tabs.querySelector('.table-tab.active');
  if (selected && TABLES[selected.dataset.table]) show(selected.dataset.table);
}

initTableData().catch(error => console.error('Не удалось загрузить таблицы:', error));
