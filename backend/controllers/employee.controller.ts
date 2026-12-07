import { queryAs } from '../db.ts';
import type { Controller } from './controller.ts';
import type { FieldSpecs } from '../validation.ts';
import { parseFields, buildInsert, buildUpdate, selectColumns } from '../validation.ts';

const FIELDS: FieldSpecs = {
  surname:      { column: 'Фамилия',         label: 'Фамилия',         type: 'text', required: true, max: 25 },
  name:         { column: 'Имя',             label: 'Имя',             type: 'text', required: true, max: 25 },
  patronymic:   { column: 'Отчество',        label: 'Отчество',        type: 'text', max: 25 },
  salary:       { column: 'Оклад',           label: 'Оклад',           type: 'number', required: true },
  position:     { column: 'Должность',       label: 'Должность',       type: 'id', required: true },
  city:         { column: 'Город',           label: 'Город',           type: 'id', required: true },
  street:       { column: 'Улица',           label: 'Улица',           type: 'id', required: true },
  house:        { column: 'Дом',             label: 'Дом',             type: 'text', required: true, max: 10 },
  apartment:    { column: 'Квартира',        label: 'Квартира',        type: 'text', max: 10 },
  dismissalDate:{ column: 'Дата увольнения', label: 'Дата увольнения', type: 'date' }
};

const list = (table: string) =>
  `COALESCE((SELECT json_agg(json_build_object('id', id, 'name', "Название") ORDER BY id) FROM public."${table}"), '[]')`;

class EmployeeController implements Controller {
  async Create(req: any, res: any): Promise<any> {
    try {
      const parsed = parseFields(FIELDS, req.body, false);
      if ('error' in parsed) return res.status(400).json({ message: parsed.error });

      const { text, params } = buildInsert('Сотрудник', FIELDS, parsed.values);
      const result = await queryAs(req.user.role, text, params);
      return res.status(201).json({ message: 'Сотрудник добавлен', id: result.rows[0].id });
    } catch (e) {
      return res.status(400).json({ message: `${e}` });
    }
  }

  async Get(req: any, res: any): Promise<any> {
    try {
      const employees = await queryAs(req.user.role,
        `SELECT * FROM public."Сотрудники (подробно)" ORDER BY id`);
      return res.json(employees.rows);
    } catch (e) {
      return res.status(500).json({ message: `${e}` });
    }
  }

  async GetOne(req: any, res: any): Promise<any> {
    try {
      const result = await queryAs(req.user.role,
        `SELECT id, ${selectColumns(FIELDS)} FROM public."Сотрудник" WHERE id = $1`,
        [req.params.id]);
      if (result.rows.length === 0) return res.status(404).json({ message: 'Сотрудник не найден' });
      return res.json(result.rows[0]);
    } catch (e) {
      return res.status(500).json({ message: `${e}` });
    }
  }

  async Options(req: any, res: any): Promise<any> {
    try {
      const result = await queryAs(req.user.role,
        `SELECT json_build_object(
          'positions', ${list('Должность')},
          'cities', ${list('Город')},
          'streets', ${list('Улица')}
        ) AS options`);
      return res.json(result.rows[0].options);
    } catch (e) {
      return res.status(500).json({ message: `${e}` });
    }
  }

  async Update(req: any, res: any): Promise<any> {
    try {
      const parsed = parseFields(FIELDS, req.body, true);
      if ('error' in parsed) return res.status(400).json({ message: parsed.error });
      if (parsed.values.length === 0) return res.status(400).json({ message: 'Нет данных для изменения' });

      const { text, params } = buildUpdate('Сотрудник', FIELDS, parsed.values, req.params.id);
      const result = await queryAs(req.user.role, text, params);
      if (result.rowCount === 0) return res.status(404).json({ message: 'Сотрудник не найден' });
      return res.json({ message: 'Сотрудник обновлён', id: result.rows[0].id });
    } catch (e) {
      return res.status(400).json({ message: `${e}` });
    }
  }

  async Delete(req: any, res: any): Promise<any> {
    try {
      const result = await queryAs(req.user.role,
        `DELETE FROM public."Сотрудник" WHERE id = $1 RETURNING id`, [req.params.id]);
      if (result.rowCount === 0) return res.status(404).json({ message: 'Сотрудник не найден' });
      return res.json({ message: 'Сотрудник удалён', id: result.rows[0].id });
    } catch (e: any) {
      if (e.code === '23503') {
        return res.status(409).json({ message: 'Нельзя удалить: с сотрудником связана учётная запись или другие данные' });
      }
      return res.status(400).json({ message: `${e}` });
    }
  }
}

export default new EmployeeController();
