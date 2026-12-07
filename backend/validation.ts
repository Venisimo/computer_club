// Общие проверки и сборка INSERT/UPDATE для контроллеров клиентов и сотрудников.
// Имена столбцов берутся только из FieldSpecs (константы в коде), значения — всегда параметрами.

export interface FieldSpec {
  column: string;
  label: string;
  type: 'text' | 'id' | 'number' | 'date';
  required?: boolean;
  max?: number;
}

export type FieldSpecs = Record<string, FieldSpec>;
export type FieldValues = [string, unknown][];

export function checkId(req: any, res: any, next: any) {
  if (!Number.isInteger(Number(req.params.id))) {
    return res.status(400).json({ message: 'Некорректный id' });
  }
  next();
}

/**
 * partial = false — создание: проверяются все поля из specs
 * partial = true  — изменение: только те, что пришли в теле запроса
 * Пустая строка у необязательного поля превращается в NULL (так поле можно очистить).
 */
export function parseFields(specs: FieldSpecs, body: any, partial: boolean): { values: FieldValues } | { error: string } {
  const values: FieldValues = [];

  for (const [key, spec] of Object.entries(specs)) {
    if (partial && !Object.prototype.hasOwnProperty.call(body ?? {}, key)) continue;

    let value = body?.[key];
    if (typeof value === 'string') value = value.trim();
    if (value === '' || value === undefined) value = null;

    if (value === null) {
      if (spec.required) return { error: `Заполните поле: ${spec.label}` };
      values.push([key, null]);
      continue;
    }

    switch (spec.type) {
      case 'text':
        if (typeof value !== 'string') return { error: `Некорректное значение: ${spec.label}` };
        if (spec.max && value.length > spec.max) return { error: `${spec.label}: не более ${spec.max} символов` };
        break;
      case 'id':
        if (!Number.isInteger(value)) return { error: `Не выбрано значение: ${spec.label}` };
        break;
      case 'number':
        if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
          return { error: `${spec.label}: введите неотрицательное число` };
        }
        break;
      case 'date':
        if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) {
          return { error: `${spec.label}: некорректная дата` };
        }
        break;
    }

    values.push([key, value]);
  }

  return { values };
}

export function buildInsert(table: string, specs: FieldSpecs, values: FieldValues) {
  const columns = values.map(([key]) => `"${specs[key].column}"`).join(', ');
  const marks = values.map((_, i) => `$${i + 1}`).join(', ');

  return {
    text: `INSERT INTO public."${table}" (${columns}) VALUES (${marks}) RETURNING id`,
    params: values.map(([, value]) => value)
  };
}

export function buildUpdate(table: string, specs: FieldSpecs, values: FieldValues, id: unknown) {
  const sets = values.map(([key], i) => `"${specs[key].column}" = $${i + 1}`).join(', ');

  return {
    text: `UPDATE public."${table}" SET ${sets} WHERE id = $${values.length + 1} RETURNING id`,
    params: [...values.map(([, value]) => value), id]
  };
}

// SELECT с английскими алиасами — формат, который ждёт форма редактирования
export function selectColumns(specs: FieldSpecs) {
  return Object.entries(specs).map(([key, spec]) => `"${spec.column}" AS "${key}"`).join(', ');
}
