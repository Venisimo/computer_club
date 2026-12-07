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
    'УПРАВЛЕНИЕ БАЗОЙ ДАННЫХ':'DATABASE MANAGEMENT','Таблицы базы данных':'Database tables',
    'Информация обо всех объектах компьютерного клуба':'Information about all computer club records',
    'Добавить':'Add','Сохранить':'Save','Отмена':'Cancel','Удалить':'Delete','Экспорт':'Export','Поиск...':'Search...',
    'Статус':'Status','Тариф':'Tariff','Материнская плата':'Motherboard','Оперативная память':'RAM','Процессор':'Processor','Мышь':'Mouse','Клавиатура':'Keyboard',
    'Фамилия':'Surname','Имя':'First name','Отчество':'Patronymic','Оклад':'Salary','Должность':'Position','Город':'City','Улица':'Street','Дом':'House','Квартира':'Apartment','Дата увольнения':'Dismissal date',
    'Новый клиент':'New client','Новый сотрудник':'New employee','Новое рабочее место':'New workplace','Изменить':'Edit','Загрузка данных...':'Loading data...',
    'Данные не найдены':'No data found','Ничего не найдено':'Nothing found','В таблице нет записей.':'There are no records in this table.',
    'Попробуйте изменить поисковый запрос.':'Try changing the search query.','ЛИЧНЫЙ КАБИНЕТ':'ACCOUNT',
    'Измените логин, персональные данные и пароль.':'Update your login, personal information, and password.',
    'Персональные данные':'Personal information','Смена пароля':'Change password',
    'Оставьте поля пустыми, если менять пароль не нужно.':'Leave fields blank if you do not want to change your password.',
    'Текущий пароль':'Current password','Новый пароль':'New password','Повторите новый пароль':'Confirm new password',
    'СПРАВКА':'HELP','ОТЧЁТЫ И ЗАПРОСЫ':'REPORTS & QUERIES','Готовые документы':'Ready-made reports',
    'Выберите готовый документ или отредактируйте SQL-запрос вручную.':'Choose a report or edit the SQL query manually.',
    'Выполнить':'Run','Ctrl + Enter — выполнить':'Ctrl + Enter — run','ID':'ID','Профиль':'Profile'
};
const reverseTranslations = Object.fromEntries(Object.entries(translations).map(([ru, en]) => [en, ru]));
const originalText = new Map();
const originalAttributes = new Map();

function readSettings() {
    try { return { font: 'inter', language: 'ru', theme: 'dark', ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') }; }
    catch { return { font: 'inter', language: 'ru', theme: 'dark' }; }
}
let settings = readSettings();
let translating = false;

function translateTextNode(node, language) {
    const value = node.nodeValue;
    if (!originalText.has(node)) originalText.set(node, value);
    const original = originalText.get(node);
    const lookup = language === 'en' ? translations : reverseTranslations;
    const trimmed = original.trim();
    const translated = lookup[trimmed];
    node.nodeValue = translated ? original.replace(trimmed, translated) : original;
}

function translateElement(element, language = settings.language) {
    if (!element || translating) return;
    translating = true;
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) translateTextNode(node, language);

    element.querySelectorAll?.('[placeholder], [title], [aria-label]').forEach(el => {
        for (const attr of ['placeholder', 'title', 'aria-label']) {
            if (!el.hasAttribute(attr)) continue;
            let saved = originalAttributes.get(el);
            if (!saved) originalAttributes.set(el, saved = new Map());
            if (!saved.has(attr)) saved.set(attr, el.getAttribute(attr));
            const original = saved.get(attr);
            const lookup = language === 'en' ? translations : reverseTranslations;
            el.setAttribute(attr, lookup[original] || original);
        }
    });
    translating = false;
}

function applyLanguage(language) {
    // Restore the source strings first; this makes switching back to Russian
    // immediate and avoids trying to infer the source from already translated text.
    for (const [node, original] of originalText) {
        if (node.isConnected) node.nodeValue = original;
    }
    for (const [element, attributes] of originalAttributes) {
        if (!element.isConnected) continue;
        for (const [attribute, original] of attributes) element.setAttribute(attribute, original);
    }
    if (language === 'en') translateElement(document.body, 'en');
}

function applySettings(previousLanguage = settings.language) {
    document.documentElement.dataset.theme = settings.theme;
    document.documentElement.lang = settings.language;
    document.documentElement.style.setProperty('--app-font-family', FONT_FAMILIES[settings.font] || FONT_FAMILIES.inter);
    document.querySelectorAll('[data-preference]').forEach(select => { select.value = settings[select.dataset.preference]; });
    if (previousLanguage !== settings.language) applyLanguage(settings.language);
    else if (settings.language === 'en') translateElement(document.body, 'en');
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
            const previousLanguage = settings.language;
            settings[select.dataset.preference] = select.value;
            persist();
            applySettings(previousLanguage);
        });
    });

    applySettings();
    const observer = new MutationObserver(mutations => {
        if (translating || settings.language !== 'en') return;
        for (const mutation of mutations) {
            if (mutation.type === 'childList') {
                mutation.addedNodes.forEach(node => {
                    if (node.nodeType === Node.ELEMENT_NODE) translateElement(node, 'en');
                    else if (node.nodeType === Node.TEXT_NODE) translateTextNode(node, 'en');
                });
            } else if (mutation.type === 'characterData' && !originalText.has(mutation.target)) {
                originalText.set(mutation.target, mutation.target.nodeValue);
                translateTextNode(mutation.target, 'en');
            }
        }
    });
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
}
