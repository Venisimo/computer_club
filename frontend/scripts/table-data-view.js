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

function renderRows(rows) {
  const root = document.getElementById('recordsContainer');
  const title = document.getElementById('tableTitle');
  const count = document.getElementById('recordCount');
  if (!root) return;
  if (!rows.length) {
    root.innerHTML = '<div class="empty-state"><h3>Данные не найдены</h3></div>';
    if (count) count.textContent = '0 записей';
    return;
  }
  const columns = [...new Set(rows.flatMap(row => Object.keys(row)))];
  const table = document.createElement('table');
  table.className = 'database-table';
  const thead = document.createElement('thead');
  const header = document.createElement('tr');
  for (const column of columns) { const th = document.createElement('th'); th.textContent = column; header.append(th); }
  thead.append(header);
  const tbody = document.createElement('tbody');
  for (const row of rows) {
    const tr = document.createElement('tr');
    for (const column of columns) { const td = document.createElement('td'); const value = row[column]; td.textContent = value == null ? '—' : String(value); tr.append(td); }
    tbody.append(tr);
  }
  table.append(thead, tbody);
  const wrap = document.createElement('div'); wrap.className = 'database-table-wrap'; wrap.append(table);
  root.replaceChildren(wrap);
  if (title) title.textContent = rows.title ?? '';
  if (count) count.textContent = `${rows.length} записей`;
}

async function initTableData() {
  const me = await userApi.me();
  const tabs = document.getElementById('tableTabs');
  if (!tabs) return;

  // Add missing tabs from the real read endpoints; each is a normal table tab.
  for (const [key, [label, , roles]] of Object.entries(TABLES)) {
    if (tabs.querySelector(`[data-table="${key}"]`)) continue;
    const button = document.createElement('button');
    button.className = 'table-tab'; button.dataset.table = key; button.dataset.roles = roles;
    button.textContent = label; tabs.append(button);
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
    const root = document.getElementById('recordsContainer');
    if (root) root.textContent = 'Загрузка данных…';
    try {
      const rows = await request(config[1]);
      renderRows(rows);
      if (title) title.textContent = config[0];
    } catch (error) {
      if (root) root.textContent = error.message || 'Не удалось загрузить данные';
    }
  };

  tabs.addEventListener('click', event => {
    const tab = event.target.closest('[data-table]');
    if (tab && TABLES[tab.dataset.table]) show(tab.dataset.table);
  });
  document.addEventListener('table-changed', event => show(event.detail.table));
  const selected = tabs.querySelector('.table-tab.active');
  if (selected && TABLES[selected.dataset.table]) show(selected.dataset.table);
}

initTableData().catch(error => console.error('Не удалось загрузить таблицы:', error));
