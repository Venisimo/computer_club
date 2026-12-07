import { workplaceApi } from '../../api/workplace.api.ts';
import { userApi } from '../../api/user.api.ts';
import { getExportContext, reloadCurrentTable, renderRecords } from './data-view.js';
import { showToast } from './toast.js';

const addButton = document.getElementById('addButton');
const recordsContainer = document.getElementById('recordsContainer');

const dialog = document.getElementById('workplaceDialog');
const form = document.getElementById('workplaceForm');
const formTitle = document.getElementById('workplaceTitle');
const formError = document.getElementById('workplaceFormError');
const submitButton = document.getElementById('workplaceSubmit');

const deleteDialog = document.getElementById('deleteDialog');
const deleteText = document.getElementById('deleteText');
const deleteError = document.getElementById('deleteError');
const deleteConfirm = document.getElementById('deleteConfirm');

// поле формы → ключ в ответе /workplaces/options
const FIELDS = {
    status: 'statuses',
    tariff: 'tariffs',
    motherboard: 'motherboards',
    ram: 'ram',
    processor: 'processors',
    mouse: 'mice',
    keyboard: 'keyboards'
};

// значения по умолчанию; у остальных полей выбирается первый элемент списка
const DEFAULTS = { status: 'Свободно' };

// кнопки в строках таблицы (только для удобства — реальные права проверяет сервер и база)
const CAN_EDIT = ['role_admin', 'role_tech_spec', 'role_operator'];
const CAN_DELETE = ['role_admin'];

let role = null;
let mode = 'add';       // 'add' | 'edit'
let editingId = null;
let deletingId = null;

/* =========================
   Кнопки в строках таблицы
========================= */

function rowActions(record) {
    const id = Number(record.id);
    const buttons = [];

    if (CAN_EDIT.includes(role)) {
        buttons.push(`
            <button type="button" class="row-action" data-action="edit" data-id="${id}" title="Изменить">
                <i data-lucide="pencil"></i>
            </button>`);
    }

    if (CAN_DELETE.includes(role)) {
        buttons.push(`
            <button type="button" class="row-action danger" data-action="delete" data-id="${id}" title="Удалить">
                <i data-lucide="trash-2"></i>
            </button>`);
    }

    return `<div class="row-actions-group">${buttons.join('')}</div>`;
}

async function initRowActions() {
    try {
        role = (await userApi.me()).role;
    } catch {
        return; // неавторизованного уведёт на /login guard
    }

    if (CAN_EDIT.includes(role)) {
        getExportContext().tables.workplaces.rowActions = rowActions;
        renderRecords();
    }
}

recordsContainer?.addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (!button) return;

    const id = Number(button.dataset.id);
    if (button.dataset.action === 'edit') openForm('edit', id);
    if (button.dataset.action === 'delete') openDelete(id);
});

/* =========================
   Форма: добавление / изменение
========================= */

function fillSelect(select, items) {
    select.replaceChildren(...items.map(item => {
        const option = document.createElement('option');
        option.value = typeof item === 'string' ? item : item.id;
        option.textContent = typeof item === 'string' ? item : item.name;
        return option;
    }));
}

function setBusy(busy) {
    submitButton.disabled = busy;
    form.classList.toggle('loading', busy);
}

async function openForm(newMode, id = null) {
    mode = newMode;
    editingId = id;

    formTitle.textContent = mode === 'edit' ? `Рабочее место №${id}` : 'Новое рабочее место';
    submitButton.textContent = mode === 'edit' ? 'Сохранить' : 'Добавить';
    formError.textContent = '';
    form.reset();
    setBusy(true);
    dialog.showModal();

    try {
        const [options, record] = await Promise.all([
            workplaceApi.options(),
            mode === 'edit' ? workplaceApi.getForEdit(id) : null
        ]);

        for (const [field, key] of Object.entries(FIELDS)) {
            const select = form.elements[field];
            const wrapper = select.closest('.form-field');

            // поле без списка (например, у оператора) скрываем
            wrapper.hidden = !options[key];
            if (options[key]) fillSelect(select, options[key]);

            if (mode === 'edit') {
                // поля, которые роль менять не может, показываем заблокированными
                select.disabled = !options.editable.includes(field);
                if (record[field] != null) select.value = record[field];
            } else {
                select.disabled = false;
                if (DEFAULTS[field]) select.value = DEFAULTS[field];
            }
        }

        setBusy(false);
    } catch (error) {
        formError.textContent = error.message;
    }
}

async function submitForm(event) {
    event.preventDefault();
    formError.textContent = '';

    // заблокированных полей в FormData нет, поэтому уходят только изменяемые
    const data = Object.fromEntries(new FormData(form));
    for (const key of Object.keys(data)) {
        if (key !== 'status') data[key] = Number(data[key]);
    }

    setBusy(true);

    try {
        if (mode === 'edit') {
            await workplaceApi.edit(editingId, data);
            showToast(`Рабочее место №${editingId} обновлено`);
        } else {
            const { id } = await workplaceApi.add(data);
            showToast(`Рабочее место №${id} добавлено`);
        }

        dialog.close();
        reloadCurrentTable();
    } catch (error) {
        formError.textContent = error.message;
    } finally {
        setBusy(false);
    }
}

/* =========================
   Удаление
========================= */

function openDelete(id) {
    deletingId = id;
    deleteText.textContent = `Рабочее место №${id} будет удалено без возможности восстановления.`;
    deleteError.textContent = '';
    deleteDialog.showModal();
}

async function confirmDelete() {
    deleteConfirm.disabled = true;
    deleteError.textContent = '';

    try {
        await workplaceApi.delete(deletingId);
        deleteDialog.close();
        reloadCurrentTable();
        showToast(`Рабочее место №${deletingId} удалено`);
    } catch (error) {
        deleteError.textContent = error.message;
    } finally {
        deleteConfirm.disabled = false;
    }
}

/* =========================
   Общее
========================= */

// кнопка «Добавить» нужна только на вкладке рабочих мест
function updateAddButton() {
    if (addButton) addButton.hidden = getExportContext().currentTable !== 'workplaces';
}

addButton?.addEventListener('click', () => openForm('add'));
form?.addEventListener('submit', submitForm);
deleteConfirm?.addEventListener('click', confirmDelete);

[dialog, deleteDialog].forEach(item => {
    item?.querySelectorAll('[data-close]').forEach(button => {
        button.addEventListener('click', () => item.close());
    });

    // клик по затемнённому фону закрывает окно
    item?.addEventListener('click', event => {
        if (event.target === item) item.close();
    });
});

document.querySelectorAll('.table-tab').forEach(tab => {
    tab.addEventListener('click', updateAddButton);
});

updateAddButton();
initRowActions();
