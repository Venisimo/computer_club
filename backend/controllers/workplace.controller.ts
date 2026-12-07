import { queryAs } from '../db.ts';
import type { Controller } from './controller.ts';

// поле формы → столбец в таблице «Рабочее место»
const COLUMNS: Record<string, string> = {
  status: 'Статус',
  tariff: 'Тариф',
  motherboard: 'Материнская плата',
  ram: 'Оперативная память',
  processor: 'Процессор',
  mouse: 'Мышь',
  keyboard: 'Клавиатура'
};

const isField = (key: string) => Object.prototype.hasOwnProperty.call(COLUMNS, key);

// какие поля роль может менять — совпадает с GRANT UPDATE в базе
const EDITABLE: Record<string, string[]> = {
  role_admin: Object.keys(COLUMNS),
  role_tech_spec: ['status', 'motherboard', 'ram', 'processor', 'mouse', 'keyboard'],
  role_operator: ['status']
};

const list = (table: string) =>
  `COALESCE((SELECT json_agg(json_build_object('id', id, 'name', "Название") ORDER BY id) FROM public."${table}"), '[]')`;

const LISTS: Record<string, string> = {
  statuses: `(SELECT json_agg(s) FROM unnest(enum_range(NULL::public."Статус рабочего места")) s)`,
  tariffs: list('Тариф'),
  motherboards: list('Материнская плата'),
  ram: list('Оперативная память'),
  processors: list('Процессор'),
  mice: list('Мышь'),
  keyboards: list('Клавиатура')
};

class WorkplaceController implements Controller {
  async Create(req: any, res: any): Promise<any> {
    try {
      const { status, tariff, motherboard, ram, processor, mouse, keyboard } = req.body;

      const result = await queryAs(req.user.role,
        `INSERT INTO public."Рабочее место"
           ("Статус", "Тариф", "Материнская плата", "Оперативная память", "Процессор", "Мышь", "Клавиатура")
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
        [status ?? 'Свободно', tariff, motherboard, ram, processor, mouse, keyboard]);

      return res.status(201).json({ message: 'Рабочее место добавлено', id: result.rows[0].id });
    } catch (e) {
      return res.status(400).json({ message: `${e}` });
    }
  }

  // таблица для просмотра: вместо id — названия. ORDER BY нужен, иначе после UPDATE строка «уезжает» вниз
  async Get(req: any, res: any): Promise<any> {
    try {
      const workplaces = await queryAs(req.user.role,
        `SELECT * FROM public."Рабочие места (подробно)" ORDER BY id`);
      return res.json(workplaces.rows);
    } catch (e) {
      return res.status(500).json({ message: `${e}` });
    }
  }

  // одна запись с id справочников — для формы редактирования
  async GetOne(req: any, res: any): Promise<any> {
    try {
      const result = await queryAs(req.user.role,
        `SELECT id,
                "Статус" AS status,
                "Тариф" AS tariff,
                "Материнская плата" AS motherboard,
                "Оперативная память" AS ram,
                "Процессор" AS processor,
                "Мышь" AS mouse,
                "Клавиатура" AS keyboard
         FROM public."Рабочее место" WHERE id = $1`,
        [req.params.id]);

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Рабочее место не найдено' });
      }
      return res.json(result.rows[0]);
    } catch (e) {
      return res.status(500).json({ message: `${e}` });
    }
  }

  // значения для select-боксов + список полей, которые роль может менять
  async Options(req: any, res: any): Promise<any> {
    try {
      // у оператора нет прав на справочники комплектующих — ему доступен только статус
      const keys = req.user.role === 'role_operator' ? ['statuses'] : Object.keys(LISTS);

      const result = await queryAs(req.user.role,
        `SELECT json_build_object(${keys.map(key => `'${key}', ${LISTS[key]}`).join(', ')}) AS options`);

      return res.json({ ...result.rows[0].options, editable: EDITABLE[req.user.role] ?? [] });
    } catch (e) {
      return res.status(500).json({ message: `${e}` });
    }
  }

  async Update(req: any, res: any): Promise<any> {
    try {
      const allowed = EDITABLE[req.user.role] ?? [];
      const entries = Object.entries(req.body ?? {}).filter(([key]) => isField(key));

      if (entries.length === 0) {
        return res.status(400).json({ message: 'Нет данных для изменения' });
      }

      for (const [key, value] of entries) {
        if (!allowed.includes(key)) {
          return res.status(403).json({ message: `Нет прав на изменение поля «${COLUMNS[key]}»` });
        }
        if (key !== 'status' && !Number.isInteger(value)) {
          return res.status(400).json({ message: `Не выбрано значение: ${COLUMNS[key]}` });
        }
      }

      // имена столбцов берутся только из COLUMNS, значения — параметрами
      const sets = entries.map(([key], i) => `"${COLUMNS[key]}" = $${i + 1}`).join(', ');
      const values = entries.map(([, value]) => value);

      const result = await queryAs(req.user.role,
        `UPDATE public."Рабочее место" SET ${sets} WHERE id = $${values.length + 1} RETURNING id`,
        [...values, req.params.id]);

      if (result.rowCount === 0) {
        return res.status(404).json({ message: 'Рабочее место не найдено' });
      }
      return res.json({ message: 'Рабочее место обновлено', id: result.rows[0].id });
    } catch (e) {
      return res.status(400).json({ message: `${e}` });
    }
  }

  async Delete(req: any, res: any): Promise<any> {
    try {
      const result = await queryAs(req.user.role,
        `DELETE FROM public."Рабочее место" WHERE id = $1 RETURNING id`,
        [req.params.id]);

      if (result.rowCount === 0) {
        return res.status(404).json({ message: 'Рабочее место не найдено' });
      }
      return res.json({ message: 'Рабочее место удалено', id: result.rows[0].id });
    } catch (e: any) {
      // 23503 — нарушение внешнего ключа: на рабочее место ссылаются другие таблицы
      if (e.code === '23503') {
        return res.status(409).json({
          message: 'Нельзя удалить: у рабочего места есть сеансы, бронирования или комплектующие'
        });
      }
      return res.status(400).json({ message: `${e}` });
    }
  }
}

export default new WorkplaceController();
