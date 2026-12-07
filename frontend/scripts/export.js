const LIBS = {
    pdf: [
        'https://unpkg.com/jspdf@2.5.2/dist/jspdf.umd.min.js',
        'https://unpkg.com/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js'
    ],
    excel: ['https://unpkg.com/xlsx@0.18.5/dist/xlsx.full.min.js']
};
const FONT_URL = '/fonts/Roboto-Regular.ttf'; // обычный jsPDF не умеет кириллицу, поэтому подключаем шрифт

const scriptCache = {};
function loadScript(src) {
    scriptCache[src] ??= new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        script.onerror = () => reject(new Error(`Не удалось загрузить библиотеку: ${src}`));
        document.head.append(script);
    });
    return scriptCache[src];
}

async function loadLibs(format) {
    for (const src of LIBS[format] ?? []) await loadScript(src); // по порядку: autotable требует jsPDF
}

function formatValue(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'object') return JSON.stringify(value);
    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10).split('-').reverse().join('.');
    return String(value);
}

function fileName(name, extension) {
    return `${name}_${new Date().toISOString().slice(0, 10)}.${extension}`;
}

function saveBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

function exportCsv({ name, columns, rows }) {
    const escapeValue = value => {
        const text = formatValue(value).replace(/"/g, '""');
        return /[";\r\n]/.test(text) ? `"${text}"` : text;
    };
    const lines = [
        columns.map(([, label]) => escapeValue(label)).join(';'),
        ...rows.map(row => columns.map(([key]) => escapeValue(row[key])).join(';'))
    ];
    saveBlob(new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' }), fileName(name, 'csv'));
}

async function loadFontBase64() {
    const response = await fetch(FONT_URL);
    if (!response.ok) throw new Error('Не удалось загрузить шрифт для PDF');
    const bytes = new Uint8Array(await response.arrayBuffer());
    let binary = '';
    for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(binary);
}

async function exportPdf({ name, title, columns, rows }) {
    await loadLibs('pdf');
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: columns.length > 6 ? 'landscape' : 'portrait', unit: 'mm', format: 'a4' });

    doc.addFileToVFS('Roboto-Regular.ttf', await loadFontBase64());
    doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
    doc.setFont('Roboto', 'normal');

    doc.setFontSize(15);
    doc.text(title, 14, 16);
    doc.setFontSize(9);
    doc.text(`GameZone · ${new Date().toLocaleDateString('ru-RU')} · записей: ${rows.length}`, 14, 22);

    doc.autoTable({
        startY: 27,
        head: [columns.map(([, label]) => label)],
        body: rows.map(row => columns.map(([key]) => formatValue(row[key]))),
        styles: { font: 'Roboto', fontStyle: 'normal', fontSize: 8, cellPadding: 2 },
        headStyles: { font: 'Roboto', fontStyle: 'normal', fillColor: [91, 63, 166] },
        alternateRowStyles: { fillColor: [244, 241, 252] },
        margin: { left: 14, right: 14, bottom: 14 },
        didDrawPage: () => {
            const pageSize = doc.internal.pageSize;
            doc.setFont('Roboto', 'normal');
            doc.setFontSize(8);
            doc.text(`Стр. ${doc.internal.getNumberOfPages()}`, pageSize.getWidth() - 14, pageSize.getHeight() - 7, { align: 'right' });
        }
    });

    doc.save(fileName(name, 'pdf'));
}

async function exportExcel({ name, title, columns, rows }) {
    await loadLibs('excel');
    const cell = value => typeof value === 'number' ? value : formatValue(value);
    const sheet = XLSX.utils.aoa_to_sheet([
        columns.map(([, label]) => label),
        ...rows.map(row => columns.map(([key]) => cell(row[key])))
    ]);
    sheet['!cols'] = columns.map(([key, label]) => ({
        wch: Math.min(40, Math.max(String(label).length, ...rows.map(row => formatValue(row[key]).length)) + 2)
    }));
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, sheet, title.replace(/[:\\/?*[\]]/g, ' ').slice(0, 31) || 'Данные');
    XLSX.writeFile(book, fileName(name, 'xlsx'));
}

const FORMATS = [
    { id: 'csv', label: 'CSV (.csv)', run: exportCsv },
    { id: 'pdf', label: 'PDF (.pdf)', run: exportPdf },
    { id: 'excel', label: 'Excel (.xlsx)', run: exportExcel }
];

async function getContext() {
    // Страница данных и страница документов отдают данные для экспорта по-своему
    const module = document.getElementById('recordsContainer')
        ? await import('./data-view.js')
        : await import('./documents.js');
    return module.getExportContext();
}

async function runExport(format, button) {
    const context = await getContext();
    if (!context.rows.length) {
        alert('Нет данных для экспорта.');
        return;
    }
    button.disabled = true;
    try {
        await FORMATS.find(item => item.id === format).run(context);
    } catch (error) {
        console.error('Ошибка экспорта:', error);
        alert(error.message || 'Не удалось выполнить экспорт.');
    } finally {
        button.disabled = false;
    }
}

function setupExportMenu(button) {
    const menu = document.createElement('div');
    menu.className = 'export-menu';
    menu.hidden = true;
    menu.innerHTML = FORMATS.map(({ id, label }) => `<button type="button" data-format="${id}">${label}</button>`).join('');
    document.body.append(menu);

    const close = () => { menu.hidden = true; };

    button.addEventListener('click', event => {
        event.stopPropagation();
        if (!menu.hidden) return close();
        const rect = button.getBoundingClientRect();
        menu.style.top = `${rect.bottom + 6}px`;
        menu.style.left = `${Math.max(8, rect.right - menu.offsetWidth)}px`;
        menu.hidden = false;
        menu.style.left = `${Math.max(8, rect.right - menu.offsetWidth)}px`;
    });

    menu.addEventListener('click', event => {
        const item = event.target.closest('[data-format]');
        if (!item) return;
        close();
        runExport(item.dataset.format, button);
    });

    document.addEventListener('click', close);
    document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
    window.addEventListener('resize', close);
}

const exportButton = document.getElementById('exportButton');
if (exportButton) setupExportMenu(exportButton);
