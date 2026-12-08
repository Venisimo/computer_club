import { request } from '../../api/http.ts';
import { userApi } from '../../api/user.api.ts';

async function getExportContextForDataView() {
  const root = document.getElementById('recordsContainer');
  const title = document.getElementById('tableTitle')?.textContent || 'Данные';
  const table = root?.querySelector('.database-table');
  if (!table) return { name: 'data', title, columns: [], rows: [] };

  const ths = [...table.querySelectorAll('thead th')];
  const labels = ths.map(th => th.textContent.replace(/ [▲▼↕]$/, '').trim());
  const rows = [...table.querySelectorAll('tbody tr')].map(tr => {
    const record = {};
    [...tr.querySelectorAll('td')].forEach((td, index) => {
      record[labels[index] || `column${index + 1}`] = td.textContent === '—' ? null : td.textContent;
    });
    return record;
  });
  const columns = labels.map(label => [label, label]);
  return { name: root.dataset.table || 'data', title, columns, rows };
}

export { getExportContextForDataView };
