import db, { queryAs } from '../db.ts';

export type CrudMode = 'admin' | 'catalog' | 'operator' | 'accountant' | 'read';

const TABLE_FIELDS: Record<string, Record<string, string>> = {
  'Тариф': { id: 'id', name: 'Название', hourly: 'Стоимость часа работы', trafficLimit: 'Лимит трафика в час', unit: 'Лимит_ЕдИзм', overLimit: 'Стоимость сверх лимита' },
  'Единица измерения': { id: 'id', name: 'Название' },
  'Тип памяти': { id: 'id', name: 'Название' },
  'Форм-фактор': { id: 'id', name: 'Название', height: 'Высота', heightUnit: 'Высота_ЕдИзм', width: 'Ширина', widthUnit: 'Ширина_ЕдИзм' },
  'Сокет': { id: 'id', name: 'Название' },
  'Город': { id: 'id', name: 'Название' },
  'Улица': { id: 'id', name: 'Название' },
  'Должность': { id: 'id', name: 'Название' },
  'HDD': { id: 'id', name: 'Название', volume: 'Объем', volumeUnit: 'Объем_ЕдИзм', cache: 'Объем кэш-памяти', cacheUnit: 'КэшПамять_ЕдИзм', rpm: 'Скорость вращения шпинделя', rpmUnit: 'Скорость_ЕдИзм', transfer: 'Макс скорость передачи данных', transferUnit: 'ПередачаДанных_ЕдИзм' },
  'SSD': { id: 'id', name: 'Название', interface: 'Интерфейс', volume: 'Объем', volumeUnit: 'Объем_ЕдИзм', read: 'Макс скорость последовательного ч', readUnit: 'Чтение_ЕдИзм', write: 'Макс скорость последовательной за', writeUnit: 'Запись_ЕдИзм' },
  'Видеокарта': { id: 'id', name: 'Название', memory: 'Объем видеопамяти', memoryUnit: 'Объем_ЕдИзм', frequency: 'Тактовая частота', frequencyUnit: 'Частота_ЕдИзм', memoryType: 'Тип памяти' },
  'Монитор': { id: 'id', name: 'Название', diagonal: 'Диагональ экрана', diagonalUnit: 'Диагональ_ЕдИзм', refreshRate: 'Частота обновления кадров', refreshUnit: 'Частота_ЕдИзм', aspectRatio: 'Соотношение сторон', resolution: 'Максимальное разрешение', response: 'Время отклика', responseUnit: 'Отклик_ЕдИзм' },
  'Мышь': { id: 'id', name: 'Название', connection: 'Подключение', resolution: 'Разрешение датчика', resolutionUnit: 'Разрешение_ЕдИзм', polling: 'Частота опроса', pollingUnit: 'Частота_ЕдИзм', weight: 'Вес', weightUnit: 'Вес_ЕдИзм' },
  'Клавиатура': { id: 'id', name: 'Название', connection: 'Подключение', type: 'Тип клавиатуры', backlight: 'Подсветка' },
  'Материнская плата': { id: 'id', name: 'Название', slots: 'Количество слотов памяти', maxMemory: 'Максимальный объем памяти', memoryUnit: 'Объем_ЕдИзм', formFactor: 'Форм-фактор', memoryType: 'Тип памяти', socket: 'Сокет' },
  'Оперативная память': { id: 'id', name: 'Название', volume: 'Объем', volumeUnit: 'Объем_ЕдИзм', frequency: 'Тактовая частота', frequencyUnit: 'Частота_ЕдИзм', memoryType: 'Тип памяти' },
  'Процессор': { id: 'id', name: 'Название', cores: 'Количество ядер', threads: 'Количество потоков', frequency: 'Тактовая частота', frequencyUnit: 'Частота_ЕдИзм', socket: 'Сокет' },
  'Программное обеспечение': { id: 'id', name: 'Название', size: 'Размер', sizeUnit: 'Размер_ЕдИзм', version: 'Версия' },
  'Бронирование': { id: 'id', start: 'Начало бронирования', end: 'Окончание бронирования', employee: 'Сотрудник', workplace: 'Рабочее место' },
  'Сеанс': { id: 'id', start: 'Начало сеанса', end: 'Окончание сеанса', employee: 'Сотрудник', workplace: 'Рабочее место', invoice: 'Счет', client: 'Клиент' },
  'Счет': { number: 'Номер', date: 'Дата формирования', traffic: 'Сумма за трафик', time: 'Сумма за время', total: 'Итоговая сумма' }
};

const LINK_TABLES: Record<string, { table: string; first: string; second: string }> = {
  'workplace-hdd': { table: 'Рабочее место - HDD', first: 'Рабочее место', second: 'HDD' },
  'workplace-ssd': { table: 'Рабочее место - SSD', first: 'Рабочее место', second: 'SSD' },
  'workplace-gpu': { table: 'Рабочее место - Видеокарта', first: 'Рабочее место', second: 'Видеокарта' },
  'workplace-monitors': { table: 'Рабочее место - Монитор', first: 'Рабочее место', second: 'Монитор' },
  'workplace-ram': { table: 'Рабочее место - Оперативная память', first: 'Рабочее место', second: 'Оперативная память' },
  'workplace-software': { table: 'Рабочее место - ПО', first: 'Рабочее место', second: 'Программное обеспечение' }
};

export function escapeIdentifier(identifier: string) {
  return `"${identifier.replaceAll('"', '""')}"`;
}

export async function listTable(role: string, tableName: string) {
  const fields = TABLE_FIELDS[tableName];
  if (!fields) throw new Error('Неизвестная таблица');
  const columns = Object.entries(fields).map(([alias, column]) => `${escapeIdentifier(column)} AS ${escapeIdentifier(alias)}`).join(', ');
  return (await queryAs(role, `SELECT ${columns} FROM public.${escapeIdentifier(tableName)} ORDER BY 1`)).rows;
}

export async function listLinkTable(role: string, linkKey: string) {
  const link = LINK_TABLES[linkKey];
  if (!link) throw new Error('Неизвестная связующая таблица');
  const extra = linkKey === 'workplace-ram' ? ', "Количество плашек" AS count' : '';
  return (await queryAs(role, `SELECT "${link.first}" AS workplace_id, "${link.second}" AS item_id${extra} FROM public."${link.table}" ORDER BY "${link.first}", "${link.second}"`)).rows;
}

export async function createRow(role: string, tableName: string, body: Record<string, unknown>) {
  const fields = TABLE_FIELDS[tableName];
  if (!fields) throw new Error('Неизвестная таблица');
  const entries = Object.entries(body).filter(([key]) => key !== 'id' && key !== 'number' && fields[key]);
  if (!entries.length) throw new Error('Нет данных для добавления');
  const columns = entries.map(([, column]) => escapeIdentifier(column)).join(', ');
  const placeholders = entries.map((_, i) => `$${i + 1}`).join(', ');
  const result = await queryAs(role, `INSERT INTO public.${escapeIdentifier(tableName)} (${columns}) VALUES (${placeholders}) RETURNING *`, entries.map(([, value]) => value));
  return result.rows[0];
}

export async function updateRow(role: string, tableName: string, id: unknown, body: Record<string, unknown>) {
  const fields = TABLE_FIELDS[tableName];
  if (!fields) throw new Error('Неизвестная таблица');
  const entries = Object.entries(body).filter(([key]) => fields[key] && key !== 'id' && key !== 'number');
  if (!entries.length) throw new Error('Нет данных для изменения');
  const sets = entries.map(([key], i) => `${escapeIdentifier(fields[key])} = $${i + 1}`).join(', ');
  const pk = tableName === 'Счет' ? 'Номер' : 'id';
  return (await queryAs(role, `UPDATE public.${escapeIdentifier(tableName)} SET ${sets} WHERE ${escapeIdentifier(pk)} = $${entries.length + 1} RETURNING *`, [...entries.map(([, value]) => value), id])).rows[0];
}

export async function deleteRow(role: string, tableName: string, id: unknown) {
  const pk = tableName === 'Счет' ? 'Номер' : 'id';
  return (await queryAs(role, `DELETE FROM public.${escapeIdentifier(tableName)} WHERE ${escapeIdentifier(pk)} = $1 RETURNING *`, [id])).rows[0];
}
