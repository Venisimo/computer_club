const STORAGE_KEY = 'gamezone.preferences';
const FONT_FAMILIES = {
    inter: "'Inter', sans-serif",
    system: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    georgia: "Georgia, 'Times New Roman', serif"
};

const translations = {
    'Разное':'Other','Обновить страницу':'Refresh page','SQL-консоль':'SQL console','Документы':'Documents',
    'Список клиентов':'Client list','Список сотрудников':'Employee list','Список рабочих мест':'Workplace list',
    'Клиенты':'Clients','Сеансы':'Sessions','Бронирования':'Bookings','Счета':'Invoices','Персонал':'Staff',
    'Сотрудники':'Employees','Должности':'Positions','Оборудование':'Equipment','Рабочие места':'Workplaces',
    'Материнские платы':'Motherboards','Процессоры':'Processors','Модули памяти':'Memory modules','Мониторы':'Monitors',
    'Мыши':'Mice','Клавиатуры':'Keyboards','Программы':'Software','Справочники':'Reference data','Тарифы':'Tariffs',
    'Улицы':'Streets','Единицы измерения':'Units of measure','Типы памяти':'Memory types','Форм-факторы':'Form factors','Сокеты':'Sockets',
    'Просмотр данных':'Data view','Аналитика':'Analytics','Окно':'Window','Во весь экран':'Fullscreen','Справка':'Help',
    'Руководство пользователя':'User guide','О программе':'About','Настройки':'Settings','Шрифт':'Font','Язык':'Language','Тема':'Theme',
    'Тёмная':'Dark','Светлая':'Light','Русский':'Russian','Выйти':'Sign out','Настройки профиля':'Profile settings',
    'УПРАВЛЕНИЕ БАЗОЙ ДАННЫХ':'DATABASE MANAGEMENT','Таблицы базы данных':'Database tables','Справка':'Help',
    'Информация обо всех объектах компьютерного клуба':'Information about all computer club records',
    'Добавить':'Add','Сохранить':'Save','Отмена':'Cancel','Удалить':'Delete','Экспорт':'Export','Поиск...':'Search...',
    'Статус':'Status','Тариф':'Tariff','Материнская плата':'Motherboard','Оперативная память':'RAM','Процессор':'Processor','Мышь':'Mouse','Клавиатура':'Keyboard',
    'Фамилия':'Surname','Имя':'First name','Отчество':'Patronymic','Оклад':'Salary','Должность':'Position','Город':'City','Улица':'Street','Дом':'House','Квартира':'Apartment','Дата увольнения':'Dismissal date',
    'Новый клиент':'New client','Новый сотрудник':'New employee','Новое рабочее место':'New workplace','Изменить':'Edit','Загрузка данных...':'Loading data...',
    'Данные не найдены':'No data found','Ничего не найдено':'Nothing found','В таблице нет записей.':'There are no records in this table.',
    'Попробуйте изменить поисковый запрос.':'Try changing the search query.','Настройки профиля':'Profile settings',
    'ЛИЧНЫЙ КАБИНЕТ':'ACCOUNT','Измените логин, персональные данные и пароль.':'Update your login, personal information, and password.',
    'Персональные данные':'Personal information','Смена пароля':'Change password',
    'Оставьте поля пустыми, если менять пароль не нужно.':'Leave fields blank if you do not want to change your password.',
    'Текущий пароль':'Current password','Новый пароль':'New password','Повторите новый пароль':'Confirm new password',
    'СПРАВКА':'HELP','Руководство пользователя':'User guide','О программе':'About',
    'ОТЧЁТЫ И ЗАПРОСЫ':'REPORTS & QUERIES','Готовые документы':'Ready-made reports',
    'Выберите готовый документ или отредактируйте SQL-запрос вручную.':'Choose a report or edit the SQL query manually.',
    'Выполнить':'Run','Ctrl + Enter — выполнить':'Ctrl + Enter — run',
    'ID':'ID','Профиль':'Profile'
};

function readSettings() {
    try { return { font: 'inter', language: 'ru', theme: 'dark', ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') }; }
    catch { return { font: 'inter', language: 'ru', theme: 'dark' }; }
}
let settings = readSettings();
let translating = false;

function translateElement(element) {
    if (settings.language !== 'en' || translating) return;
    translating = true;
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
        const text = node.nodeValue;
        const trimmed = text.trim();
        if (translations[trimmed]) node.nodeValue = text.replace(trimmed, translations[trimmed]);
    }
    element.querySelectorAll?.('[placeholder], [title], [aria-label]').forEach(el => {
        for (const attr of ['placeholder', 'title', 'aria-label']) {
            if (el.hasAttribute(attr) && translations[el.getAttribute(attr)]) el.setAttribute(attr, translations[el.getAttribute(attr)]);
        }
    });
    translating = false;
}

function applySettings() {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.lang = settings.language;
    document.documentElement.style.setProperty('--app-font-family', FONT_FAMILIES[settings.font] || FONT_FAMILIES.inter);
    document.querySelectorAll('[data-preference]').forEach(select => { select.value = settings[select.dataset.preference]; });
    if (settings.language === 'en') translateElement(document.body);
}

function persist() { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); }

export function initPreferences() {
    if (!document.querySelector('link[data-preferences-style]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = '/styles/preferences.css';
        link.dataset.preferencesStyle = 'true';
        document.head.append(link);
    }

    document.querySelectorAll('[data-preference]').forEach(select => {
        select.addEventListener('change', () => {
            settings[select.dataset.preference] = select.value;
            persist();
            applySettings();
        });
    });

    applySettings();
    const observer = new MutationObserver(mutations => {
        if (settings.language !== 'en' || translating) return;
        for (const mutation of mutations) {
            if (mutation.type === 'childList') mutation.addedNodes.forEach(node => {
                if (node.nodeType === Node.ELEMENT_NODE) translateElement(node);
                else if (node.nodeType === Node.TEXT_NODE) {
                    const trimmed = node.nodeValue.trim();
                    if (translations[trimmed]) node.nodeValue = node.nodeValue.replace(trimmed, translations[trimmed]);
                }
            });
        }
    });
    observer.observe(document.body, { childList: true, subtree: true });
}
