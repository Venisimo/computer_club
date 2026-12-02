import { guard } from './guard.js';
guard('home');

const tables = {
    workplaces: {
        title: 'Рабочие места',
        icon: 'monitor',
        records: [
            {
                id: 1,
                name: 'Рабочее место №1',
                category: 'VIP',
                status: 'Свободно',
                image: '../assets/images/vip.jpg',
                cpu: 'Intel Core i7-13700KF',
                gpu: 'NVIDIA GeForce RTX 4070',
                ram: '32 GB DDR5',
                storage: '1 TB SSD',
                monitor: '27" 2560x1440, 165 Hz',
                price: '180 ₽ / час'
            },
            {
                id: 2,
                name: 'Рабочее место №2',
                category: 'Standard',
                status: 'Занято',
                image: '../assets/images/standard.jpg',
                cpu: 'AMD Ryzen 5 5600X',
                gpu: 'NVIDIA GeForce RTX 3060',
                ram: '16 GB DDR4',
                storage: '512 GB SSD',
                monitor: '24" 1920x1080, 144 Hz',
                price: '100 ₽ / час'
            },
            {
                id: 3,
                name: 'Рабочее место №3',
                category: 'Standard',
                status: 'Ремонт',
                image: '../assets/images/standard.jpg',
                cpu: 'Intel Core i5-12400F',
                gpu: 'NVIDIA GeForce RTX 3060',
                ram: '16 GB DDR4',
                storage: '512 GB SSD',
                monitor: '24" 1920x1080, 144 Hz',
                price: '100 ₽ / час'
            }
        ]
    },

    clients: {
        title: 'Клиенты',
        records: []
    },

    sessions: {
        title: 'Сеансы',
        records: []
    },

    tariffs: {
        title: 'Тарифы',
        records: []
    },

    employees: {
        title: 'Сотрудники',
        records: []
    },

    positions: {
        title: 'Должности',
        records: []
    },

    bookings: {
        title: 'Бронирования',
        records: []
    },

    equipment: {
        title: 'Оборудование',
        records: []
    }
};

let currentTable = 'workplaces';

const recordsContainer = document.getElementById('recordsContainer');
const tableTitle = document.getElementById('tableTitle');
const recordCount = document.getElementById('recordCount');
const searchInput = document.getElementById('searchInput');


function createWorkplaceCard(workplace) {
    const statusClass = {
        'Свободно': 'available',
        'Занято': 'occupied',
        'Ремонт': 'repair'
    };

    return `
        <article class="record-card">

            <div class="record-image">
                <img src="${workplace.image}" alt="${workplace.name}">

                <span class="workplace-category">
                    ${workplace.category}
                </span>
            </div>

            <div class="record-info">

                <div class="record-heading">
                    <div>
                        <h4>${workplace.name}</h4>
                        <span class="record-id">ID: ${workplace.id}</span>
                    </div>

                    <span class="record-status ${statusClass[workplace.status]}">
                        <span></span>
                        ${workplace.status}
                    </span>
                </div>

                <div class="specifications">

                    <div class="specification">
                        <i data-lucide="cpu"></i>
                        <div>
                            <span>Процессор</span>
                            <strong>${workplace.cpu}</strong>
                        </div>
                    </div>

                    <div class="specification">
                        <i data-lucide="monitor"></i>
                        <div>
                            <span>Видеокарта</span>
                            <strong>${workplace.gpu}</strong>
                        </div>
                    </div>

                    <div class="specification">
                        <i data-lucide="memory-stick"></i>
                        <div>
                            <span>Оперативная память</span>
                            <strong>${workplace.ram}</strong>
                        </div>
                    </div>

                    <div class="specification">
                        <i data-lucide="hard-drive"></i>
                        <div>
                            <span>Накопитель</span>
                            <strong>${workplace.storage}</strong>
                        </div>
                    </div>

                    <div class="specification">
                        <i data-lucide="screen-share"></i>
                        <div>
                            <span>Монитор</span>
                            <strong>${workplace.monitor}</strong>
                        </div>
                    </div>

                </div>

                <div class="record-footer">
                    <div class="workplace-price">
                        <span>Стоимость</span>
                        <strong>${workplace.price}</strong>
                    </div>

                    <button class="details-button" data-id="${workplace.id}">
                        Подробнее
                        <i data-lucide="arrow-right"></i>
                    </button>
                </div>

            </div>
        </article>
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

    if (filteredRecords.length === 0) {
        recordsContainer.innerHTML = `
            <div class="empty-state">
                <i data-lucide="database"></i>
                <h3>${table.records.length === 0
                    ? 'Данные пока не добавлены'
                    : 'Ничего не найдено'}</h3>
                <p>${table.records.length === 0
                    ? 'Для этой таблицы пока нет демонстрационных записей.'
                    : 'Попробуйте изменить поисковый запрос.'}</p>
            </div>
        `;

        lucide.createIcons();
        return;
    }

    if (currentTable === 'workplaces') {
        recordsContainer.innerHTML = filteredRecords
            .map(createWorkplaceCard)
            .join('');
    } else {
        recordsContainer.innerHTML = `
            <div class="empty-state">
                <i data-lucide="database"></i>
                <h3>Формат отображения не настроен</h3>
                <p>Для таблицы «${table.title}» нужно добавить собственные карточки.</p>
            </div>
        `;
    }

    lucide.createIcons();
}


document.querySelectorAll('.table-tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelector('.table-tab.active')
            ?.classList.remove('active');

        tab.classList.add('active');

        currentTable = tab.dataset.table;

        searchInput.value = '';

        renderRecords();
    });
});


searchInput.addEventListener('input', renderRecords);


recordsContainer.addEventListener('click', (event) => {
    const button = event.target.closest('.details-button');

    if (!button) return;

    const workplace = tables.workplaces.records.find(
        record => record.id === Number(button.dataset.id)
    );

    if (!workplace) return;

    alert(
        `Рабочее место №${workplace.id}\n\n` +
        `Процессор: ${workplace.cpu}\n` +
        `Видеокарта: ${workplace.gpu}\n` +
        `Оперативная память: ${workplace.ram}\n` +
        `Накопитель: ${workplace.storage}\n` +
        `Монитор: ${workplace.monitor}\n` +
        `Статус: ${workplace.status}`
    );
});

renderRecords();

