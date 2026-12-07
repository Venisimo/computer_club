import { getExportContext } from './data-view.js';

function exportCurrentTable() {
    const { tables, currentTable } = getExportContext();
    const table = tables[currentTable];

    if (!table || table.records.length === 0) {
        alert('В этой таблице нет данных для экспорта.');
        return;
    }

    const allKeys = [...new Set(
        table.records.flatMap(record =>
            Object.keys(record).filter(key => key !== 'image')
        )
    )];

    const headersMap = {
        id: 'ID',
        name: 'Название',
        category: 'Категория',
        status: 'Статус',
        cpu: 'Процессор',
        gpu: 'Видеокарта',
        ram: 'Оперативная память',
        storage: 'Накопитель',
        monitor: 'Монитор',
        price: 'Стоимость'
    };

    const escapeValue = (value) => {
        if (value === null || value === undefined) return '';
        const str = String(value).replace(/"/g, '""');
        return /[",\n;]/.test(str) ? `"${str}"` : str;
    };

    const headerRow = allKeys
        .map(key => escapeValue(headersMap[key] || key))
        .join(';');

    const dataRows = table.records.map(record =>
        allKeys.map(key => escapeValue(record[key])).join(';')
    );

    const csvContent = '\uFEFF' + [headerRow, ...dataRows].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `${currentTable}_${date}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}

// Навешиваем обработчик на кнопку
document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('exportButton');
    if (button) {
        button.addEventListener('click', exportCurrentTable);
    }
});