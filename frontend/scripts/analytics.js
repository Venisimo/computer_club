// Дашборд «Аналитика». Графики — Chart.js, экспорт в PDF — jsPDF (оба подключены в HTML через CDN).

const COLORS = ['#9B5CFF', '#45D483', '#FFCA69', '#FF7897', '#5CB8FF', '#C4A5FF', '#FF9F5C'];
const STATUS_COLORS = {
    'Свободно': '#45D483',
    'Занято': '#FFCA69',
    'Забронировано': '#9B5CFF',
    'В ремонте': '#FF7897'
};
const TEXT_COLOR = '#9299BA';
const GRID_COLOR = '#282D4A';
const CARD_COLOR = '#101329';

const money = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0
});

const $ = id => document.getElementById(id);

const fromInput = $('analyticsFrom');
const toInput = $('analyticsTo');
const presetButtons = $('presetButtons');
const autoRefresh = $('autoRefresh');
const refreshInterval = $('refreshInterval');
const statusLine = $('analyticsStatus');

const charts = {};
let lastData = null;
let active = false;
let loading = false;
let timerId = null;

/* =========================
   Загрузка данных
========================= */

function setStatus(text, isError = false) {
    statusLine.textContent = text;
    statusLine.classList.toggle('error', isError);
}

async function loadAnalytics() {
    if (loading) return;
    loading = true;
    setStatus('Обновление...');

    try {
        const params = new URLSearchParams();
        if (fromInput.value) params.set('from', fromInput.value);
        if (toInput.value) params.set('to', toInput.value);

        const response = await fetch(`/api/v1/analytics?${params}`);
        const data = await response.json().catch(() => ({ message: 'Ошибка ответа сервера' }));

        if (!response.ok) throw new Error(data.message || 'Не удалось загрузить аналитику');

        lastData = data;
        render(data);
        setStatus(`Обновлено: ${new Date().toLocaleTimeString('ru-RU')}`);
    } catch (error) {
        setStatus(error.message, true);
    } finally {
        loading = false;
    }
}

/* =========================
   Отрисовка
========================= */

function baseOptions(extra = {}) {
    return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        ...extra
    };
}

function axes(horizontal = false) {
    const grid = { color: GRID_COLOR };
    return {
        scales: {
            x: { grid: horizontal ? grid : { display: false }, beginAtZero: true },
            y: { grid: horizontal ? { display: false } : grid, beginAtZero: true }
        }
    };
}

// Если график уже создан — обновляем данные на месте, чтобы автообновление не мигало
function upsertChart(canvasId, config) {
    if (charts[canvasId]) {
        charts[canvasId].data = config.data;
        charts[canvasId].update();
    } else {
        charts[canvasId] = new Chart($(canvasId), config);
    }
}

function formatDay(isoDate) {
    const [, month, day] = isoDate.split('-');
    return `${day}.${month}`;
}

function render(data) {
    Chart.defaults.color = TEXT_COLOR;
    Chart.defaults.borderColor = GRID_COLOR;
    Chart.defaults.font.family = 'Inter, sans-serif';

    // Показатели
    $('kpiRevenue').textContent = money.format(data.kpi.revenue);
    $('kpiSessions').textContent = data.kpi.sessions;
    $('kpiAvg').textContent = money.format(data.kpi.avg_check);
    $('kpiClients').textContent = data.kpi.clients;

    // Выручка по дням
    upsertChart('chartRevenueByDay', {
        type: 'line',
        data: {
            labels: data.byDay.map(row => formatDay(row.label)),
            datasets: [{
                label: 'Выручка, ₽',
                data: data.byDay.map(row => row.revenue),
                borderColor: COLORS[0],
                backgroundColor: 'rgba(155, 92, 255, 0.15)',
                fill: true,
                tension: 0.3,
                pointRadius: 3
            }]
        },
        options: baseOptions(axes())
    });

    // Статусы рабочих мест
    upsertChart('chartStatuses', {
        type: 'doughnut',
        data: {
            labels: data.statuses.map(row => row.label),
            datasets: [{
                data: data.statuses.map(row => row.value),
                backgroundColor: data.statuses.map((row, i) => STATUS_COLORS[row.label] ?? COLORS[i % COLORS.length]),
                borderColor: CARD_COLOR,
                borderWidth: 3
            }]
        },
        options: baseOptions({ plugins: { legend: { display: true, position: 'right' } } })
    });

    // Выручка по тарифам
    upsertChart('chartRevenueByTariff', {
        type: 'bar',
        data: {
            labels: data.byTariff.map(row => row.label),
            datasets: [{
                label: 'Выручка, ₽',
                data: data.byTariff.map(row => row.revenue),
                backgroundColor: COLORS,
                borderRadius: 6
            }]
        },
        options: baseOptions(axes())
    });

    // Сеансы по часам суток (подставляем нули для часов без сеансов)
    const hours = Array.from({ length: 24 }, (_, hour) => hour);
    const byHour = new Map(data.byHour.map(row => [row.label, row.value]));
    upsertChart('chartSessionsByHour', {
        type: 'bar',
        data: {
            labels: hours.map(hour => `${hour}:00`),
            datasets: [{
                label: 'Сеансов',
                data: hours.map(hour => byHour.get(hour) ?? 0),
                backgroundColor: COLORS[4],
                borderRadius: 4
            }]
        },
        options: baseOptions(axes())
    });

    // Выручка по сотрудникам
    upsertChart('chartRevenueByEmployee', {
        type: 'bar',
        data: {
            labels: data.byEmployee.map(row => row.label),
            datasets: [{
                label: 'Выручка, ₽',
                data: data.byEmployee.map(row => row.revenue),
                backgroundColor: COLORS[1],
                borderRadius: 6
            }]
        },
        options: baseOptions({ indexAxis: 'y', ...axes(true) })
    });
}

/* =========================
   Фильтры по периоду
========================= */

function toDateInput(date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
}

function markPreset(button) {
    presetButtons.querySelectorAll('.preset-button').forEach(item => {
        item.classList.toggle('active', item === button);
    });
}

presetButtons.addEventListener('click', event => {
    const button = event.target.closest('.preset-button');
    if (!button) return;

    const days = Number(button.dataset.days);

    if (days === 0) {
        fromInput.value = '';
        toInput.value = '';
    } else {
        const end = new Date();
        const start = new Date();
        start.setDate(end.getDate() - days + 1);
        fromInput.value = toDateInput(start);
        toInput.value = toDateInput(end);
    }

    markPreset(button);
    loadAnalytics();
});

[fromInput, toInput].forEach(input => {
    input.addEventListener('change', () => {
        markPreset(null);
        loadAnalytics();
    });
});

/* =========================
   Обновление в реальном времени
========================= */

function restartTimer() {
    clearInterval(timerId);
    timerId = null;

    if (active && autoRefresh.checked) {
        timerId = setInterval(loadAnalytics, Number(refreshInterval.value) * 1000);
    }
}

autoRefresh.addEventListener('change', restartTimer);
refreshInterval.addEventListener('change', restartTimer);
$('analyticsRefresh').addEventListener('click', loadAnalytics);

// Вызывается из menu.js при переключении раздела
export function setAnalyticsActive(value) {
    active = value;
    if (active) loadAnalytics();
    restartTimer();
}

/* =========================
   Экспорт в PNG / PDF
========================= */

function download(url, fileName) {
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
}

// Собираем картинку «заголовок + график» на тёмном фоне.
// Заголовок рисуем через canvas, поэтому кириллица в PDF отображается корректно.
function composeChartImage(canvasId) {
    const chart = charts[canvasId];
    if (!chart) return null;

    const title = $(canvasId).closest('.chart-card').querySelector('h4').textContent;
    // масштаб заголовка зависит от ширины графика, чтобы в PDF все заголовки выглядели одинаково
    const ratio = Math.max(chart.currentDevicePixelRatio || window.devicePixelRatio || 1, chart.canvas.width / 600);
    const pad = 24 * ratio;
    const titleHeight = 56 * ratio;

    const out = document.createElement('canvas');
    out.width = chart.canvas.width + pad * 2;
    out.height = chart.canvas.height + titleHeight + pad;

    const ctx = out.getContext('2d');
    ctx.fillStyle = CARD_COLOR;
    ctx.fillRect(0, 0, out.width, out.height);

    ctx.fillStyle = '#E8EAFF';
    ctx.font = `600 ${22 * ratio}px Inter, sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.fillText(title, pad, titleHeight / 2);

    ctx.drawImage(chart.canvas, pad, titleHeight);
    return out;
}

function composeSummaryImage() {
    const width = 1200;
    const height = 230;
    const out = document.createElement('canvas');
    out.width = width;
    out.height = height;

    const ctx = out.getContext('2d');
    ctx.fillStyle = CARD_COLOR;
    ctx.fillRect(0, 0, width, height);
    ctx.textBaseline = 'middle';

    const period = fromInput.value || toInput.value
        ? `Период: ${fromInput.value || '…'} — ${toInput.value || '…'}`
        : 'Период: всё время';

    ctx.fillStyle = '#E8EAFF';
    ctx.font = '700 34px Inter, sans-serif';
    ctx.fillText('GameZone — Аналитика', 32, 46);

    ctx.fillStyle = TEXT_COLOR;
    ctx.font = '400 20px Inter, sans-serif';
    ctx.fillText(`${period}   |   Сформирован: ${new Date().toLocaleString('ru-RU')}`, 32, 90);

    const kpi = [
        ['Выручка', money.format(lastData.kpi.revenue)],
        ['Сеансов', String(lastData.kpi.sessions)],
        ['Средний чек', money.format(lastData.kpi.avg_check)],
        ['Клиентов', String(lastData.kpi.clients)]
    ];

    kpi.forEach(([label, value], index) => {
        const x = 32 + index * 290;
        ctx.fillStyle = TEXT_COLOR;
        ctx.font = '400 18px Inter, sans-serif';
        ctx.fillText(label, x, 150);
        ctx.fillStyle = '#B99AFF';
        ctx.font = '700 30px Inter, sans-serif';
        ctx.fillText(value, x, 188);
    });

    return out;
}

function exportPng(canvasId) {
    const image = composeChartImage(canvasId);
    if (image) download(image.toDataURL('image/png'), `${canvasId}.png`);
}

function exportPdf() {
    if (!lastData) {
        setStatus('Нет данных для экспорта', true);
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 10;
    const imageWidth = pageWidth - margin * 2;

    const images = [composeSummaryImage(), ...Object.keys(charts).map(composeChartImage)];

    let y = margin;
    for (const image of images) {
        const imageHeight = imageWidth * image.height / image.width;

        if (y + imageHeight > pageHeight - margin) {
            doc.addPage();
            y = margin;
        }

        doc.addImage(image.toDataURL('image/jpeg', 0.92), 'JPEG', margin, y, imageWidth, imageHeight);
        y += imageHeight + 6;
    }

    doc.save('analytics.pdf');
}

document.querySelectorAll('[data-export]').forEach(button => {
    button.addEventListener('click', () => exportPng(button.dataset.export));
});

$('analyticsPdf').addEventListener('click', exportPdf);
