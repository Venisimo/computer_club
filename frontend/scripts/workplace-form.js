import { workplaceApi } from '../../api/workplace.api.ts';
import { clientApi } from '../../api/client.api.ts';
import { employeeApi } from '../../api/employee.api.ts';
import { userApi } from '../../api/user.api.ts';
import { getExportContext, reloadCurrentTable, renderRecords } from './data-view.js';
import { showToast } from './toast.js';

const tables = getExportContext().tables;
const addButton = document.getElementById('addButton');
const recordsContainer = document.getElementById('recordsContainer');
const deleteDialog = document.getElementById('deleteDialog');
const deleteText = document.getElementById('deleteText');
const deleteError = document.getElementById('deleteError');
const deleteConfirm = document.getElementById('deleteConfirm');

const configs = {
    workplaces: {
        api: workplaceApi, dialog: 'workplaceDialog', form: 'workplaceForm', title: 'workplaceTitle', error: 'workplaceFormError', submit: 'workplaceSubmit',
        noun: 'Рабочее место', canAdd: ['role_admin', 'role_tech_spec'], canEdit: ['role_admin', 'role_tech_spec', 'role_operator'], canDelete: ['role_admin'],
        fields: ['status', 'tariff', 'motherboard', 'ram', 'processor', 'mouse', 'keyboard'],
        optionsKeys: { status: 'statuses', tariff: 'tariffs', motherboard: 'motherboards', ram: 'ram', processor: 'processors', mouse: 'mice', keyboard: 'keyboards' },
        apiFor: () => workplaceApi,
        numberFields: ['tariff', 'motherboard', 'ram', 'processor', 'mouse', 'keyboard']
    },
    clients: {
        api: clientApi, dialog: 'clientDialog', form: 'clientForm', title: 'clientTitle', error: 'clientFormError', submit: 'clientSubmit',
        noun: 'Клиент', canAdd: ['role_admin', 'role_operator'], canEdit: ['role_admin', 'role_operator'], canDelete: ['role_admin'],
        fields: ['surname', 'name', 'patronymic'], numberFields: []
    },
    employees: {
        api: employeeApi, dialog: 'employeeDialog', form: 'employeeForm', title: 'employeeTitle', error: 'employeeFormError', submit: 'employeeSubmit',
        noun: 'Сотрудник', canAdd: ['role_admin', 'role_hr'], canEdit: ['role_admin', 'role_hr'], canDelete: ['role_admin'],
        fields: ['surname', 'name', 'patronymic', 'salary', 'position', 'city', 'street', 'house', 'apartment', 'dismissalDate'],
        optionsKeys: { position: 'positions', city: 'cities', street: 'streets' },
        numberFields: ['salary', 'position', 'city', 'street']
    }
};

let role = null;
let activeEntity = null;
let activeMode = 'add';
let editingId = null;
let deletingId = null;
let deleteEntity = null;

function rowActions(entity, record) {
    const config = configs[entity];
    const id = Number(record.id);
    const buttons = [];
    if (config.canEdit.includes(role)) buttons.push(`<button type="button" class="row-action" data-action="edit" data-entity="${entity}" data-id="${id}" title="Изменить"><i data-lucide="pencil"></i></button>`);
    if (config.canDelete.includes(role)) buttons.push(`<button type="button" class="row-action danger" data-action="delete" data-entity="${entity}" data-id="${id}" title="Удалить"><i data-lucide="trash-2"></i></button>`);
    return `<div class="row-actions-group">${buttons.join('')}</div>`;
}

function setupActions() {
    for (const entity of Object.keys(configs)) {
        tables[entity].rowActions = record => rowActions(entity, record);
    }
    updateAddButton();
    renderRecords();
}

async function init() {
    try {
        role = (await userApi.me()).role;
        setupActions();
    } catch (error) {
        console.error('Не удалось определить роль пользователя:', error);
    }
}

function updateAddButton() {
    if (!addButton) return;
    const entity = getExportContext().currentTable;
    const config = configs[entity];
    addButton.hidden = !config || !config.canAdd.includes(role);
}

function fillSelect(select, items) {
    select.replaceChildren(...items.map(item => {
        const option = document.createElement('option');
        option.value = typeof item === 'string' ? item : item.id;
        option.textContent = typeof item === 'string' ? item : item.name;
        return option;
    }));
}

function setBusy(form, button, busy) {
    button.disabled = busy;
    form.classList.toggle('loading', busy);
}

async function openForm(entity, mode, id = null) {
    const config = configs[entity];
    activeEntity = entity;
    activeMode = mode;
    editingId = id;

    const dialog = document.getElementById(config.dialog);
    const form = document.getElementById(config.form);
    const title = document.getElementById(config.title);
    const error = document.getElementById(config.error);
    const submit = document.getElementById(config.submit);

    title.textContent = mode === 'edit' ? `${config.noun} №${id}` : `Новый: ${config.noun.toLowerCase()}`;
    submit.textContent = mode === 'edit' ? 'Сохранить' : 'Добавить';
    error.textContent = '';
    form.reset();
    setBusy(form, submit, true);
    dialog.showModal();

    try {
        let record = null;
        let options = null;
        if (entity === 'workplaces') {
            [options, record] = await Promise.all([workplaceApi.options(), mode === 'edit' ? workplaceApi.getForEdit(id) : null]);
        } else if (entity === 'employees') {
            [options, record] = await Promise.all([employeeApi.options(), mode === 'edit' ? employeeApi.getForEdit(id) : null]);
        } else if (mode === 'edit') {
            record = await clientApi.getForEdit(id);
        }

        if (entity === 'workplaces') {
            for (const [field, key] of Object.entries(config.optionsKeys)) {
                const input = form.elements[field];
                const wrapper = input.closest('.form-field');
                wrapper.hidden = !options[key];
                if (options[key]) fillSelect(input, options[key]);
                input.disabled = mode === 'edit' && !options.editable.includes(field);
                if (mode === 'edit' && record[field] != null) input.value = record[field];
                if (mode === 'add' && field === 'status') input.value = 'Свободно';
            }
        } else if (entity === 'employees') {
            for (const [field, key] of Object.entries(config.optionsKeys)) {
                fillSelect(form.elements[field], options[key] ?? []);
            }
        }

        if (record) {
            for (const field of config.fields) {
                const input = form.elements[field];
                const value = record[field];
                if (input && value != null) input.value = value;
            }
        }
        setBusy(form, submit, false);
    } catch (requestError) {
        error.textContent = requestError.message;
        setBusy(form, submit, false);
    }
}

function formData(config, form) {
    const data = Object.fromEntries(new FormData(form));
    for (const field of config.fields) {
        const element = form.elements[field];
        if (!element || element.disabled) {
            delete data[field];
            continue;
        }
        if (data[field] === '') data[field] = null;
        else if (config.numberFields.includes(field)) data[field] = Number(data[field]);
    }
    return data;
}

async function submitForm(event) {
    event.preventDefault();
    const config = configs[activeEntity];
    const form = event.currentTarget;
    const error = document.getElementById(config.error);
    const submit = document.getElementById(config.submit);
    error.textContent = '';
    const data = formData(config, form);
    setBusy(form, submit, true);

    try {
        if (activeMode === 'edit') {
            await config.api.edit(editingId, data);
            showToast(`${config.noun} №${editingId} обновлён`);
        } else {
            const result = await config.api.add(data);
            showToast(`${config.noun} №${result.id} добавлен`);
        }
        document.getElementById(config.dialog).close();
        await reloadCurrentTable();
    } catch (requestError) {
        error.textContent = requestError.message;
    } finally {
        setBusy(form, submit, false);
    }
}

function openDelete(entity, id) {
    const config = configs[entity];
    deleteEntity = entity;
    deletingId = id;
    deleteText.textContent = `${config.noun} №${id} будет удалён без возможности восстановления.`;
    deleteError.textContent = '';
    deleteDialog.showModal();
}

async function confirmDelete() {
    const config = configs[deleteEntity];
    deleteConfirm.disabled = true;
    deleteError.textContent = '';
    try {
        await config.api.delete(deletingId);
        deleteDialog.close();
        await reloadCurrentTable();
        showToast(`${config.noun} №${deletingId} удалён`);
    } catch (error) {
        deleteError.textContent = error.message;
    } finally {
        deleteConfirm.disabled = false;
    }
}

addButton?.addEventListener('click', () => {
    const entity = getExportContext().currentTable;
    if (configs[entity]) openForm(entity, 'add');
});

document.querySelectorAll('.table-tab').forEach(tab => tab.addEventListener('click', updateAddButton));
document.querySelectorAll('[data-select-table]').forEach(button => button.addEventListener('click', () => {
    const tab = document.querySelector(`.table-tab[data-table="${button.dataset.selectTable}"]`);
    tab?.click();
}));

recordsContainer?.addEventListener('click', event => {
    const button = event.target.closest('[data-action][data-entity]');
    if (!button) return;
    const id = Number(button.dataset.id);
    const entity = button.dataset.entity;
    if (button.dataset.action === 'edit') openForm(entity, 'edit', id);
    if (button.dataset.action === 'delete') openDelete(entity, id);
});

for (const config of Object.values(configs)) {
    document.getElementById(config.form)?.addEventListener('submit', submitForm);
}
deleteConfirm?.addEventListener('click', confirmDelete);

document.querySelectorAll('dialog [data-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
}));

init();
