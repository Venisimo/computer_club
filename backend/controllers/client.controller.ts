import pool, { queryAs } from '../db.ts';
import type { Controller } from './controller.ts';
import type { FieldSpecs } from '../validation.ts';
import { parseFields, buildInsert, buildUpdate, selectColumns } from '../validation.ts';

const FIELDS: FieldSpecs = {
  surname:    { column: 'Фамилия',  label: 'Фамилия',  type: 'text', required: true, max: 25 },
  name:       { column: 'Имя',      label: 'Имя',      type: 'text', required: true, max: 25 },
  patronymic: { column: 'Отчество', label: 'Отчество', type: 'text', max: 25 }
};

class ClientController implements Controller {
  // Создание СВОЕГО профиля после регистрации: запись клиента + привязка к логину.
  // Выполняется от app_user (без SET ROLE), поэтому доступно любому вошедшему пользователю.
  async CreateProfile(req: any, res: any): Promise<any> {
    const { name, surname, patronymic } = req.body;

    const conn = await pool.connect();
    try {
      await conn.query('BEGIN');

      const client = await conn.query(
        `INSERT INTO "Клиент" ("Имя", "Фамилия", "Отчество") VALUES ($1, $2, $3) RETURNING id`,
        [name, surname, patronymic]);

      const upd = await conn.query(
        `UPDATE "Логины" SET client_id = $1
         WHERE id = $2 AND client_id IS NULL AND employee_id IS NULL`,
        [client.rows[0].id, req.user.id]);

      if (upd.rowCount === 0) {
        await conn.query('ROLLBACK');
        return res.status(409).json({ message: 'Профиль уже создан' });
      }

      await conn.query('COMMIT');
      return res.json({
        message: 'Профиль успешно создан',
        client: { id: client.rows[0].id, name, surname, patronymic }
      });
    } catch (e) {
      await conn.query('ROLLBACK');
      return res.status(400).json({ message: `${e}` });
    } finally {
      conn.release();
    }
  }

  // Добавление клиента сотрудником
  async Create(req: any, res: any): Promise<any> {
    try {
      const parsed = parseFields(FIELDS, req.body, false);
      if ('error' in parsed) return res.status(400).json({ message: parsed.error });

      const { text, params } = buildInsert('Клиент', FIELDS, parsed.values);
      const result = await queryAs(req.user.role, text, params);
      return res.status(201).json({ message: 'Клиент добавлен', id: result.rows[0].id });
    } catch (e) {
      return res.status(400).json({ message: `${e}` });
    }
  }

  async Get(req: any, res: any): Promise<any> {
    try {
      const clients = await queryAs(req.user.role,
        `SELECT id, "Фамилия", "Имя", "Отчество" FROM public."Клиент" ORDER BY id`);
      return res.json(clients.rows);
    } catch (e) {
      return res.status(500).json({ message: `${e}` });
    }
  }

  async GetOne(req: any, res: any): Promise<any> {
    try {
      const result = await queryAs(req.user.role,
        `SELECT id, ${selectColumns(FIELDS)} FROM public."Клиент" WHERE id = $1`,
        [req.params.id]);
      if (result.rows.length === 0) return res.status(404).json({ message: 'Клиент не найден' });
      return res.json(result.rows[0]);
    } catch (e) {
      return res.status(500).json({ message: `${e}` });
    }
  }

  async Update(req: any, res: any): Promise<any> {
    try {
      const parsed = parseFields(FIELDS, req.body, true);
      if ('error' in parsed) return res.status(400).json({ message: parsed.error });
      if (parsed.values.length === 0) return res.status(400).json({ message: 'Нет данных для изменения' });

      const { text, params } = buildUpdate('Клиент', FIELDS, parsed.values, req.params.id);
      const result = await queryAs(req.user.role, text, params);
      if (result.rowCount === 0) return res.status(404).json({ message: 'Клиент не найден' });
      return res.json({ message: 'Клиент обновлён', id: result.rows[0].id });
    } catch (e) {
      return res.status(400).json({ message: `${e}` });
    }
  }

  async Delete(req: any, res: any): Promise<any> {
    try {
      const result = await queryAs(req.user.role,
        `DELETE FROM public."Клиент" WHERE id = $1 RETURNING id`, [req.params.id]);
      if (result.rowCount === 0) return res.status(404).json({ message: 'Клиент не найден' });
      return res.json({ message: 'Клиент удалён', id: result.rows[0].id });
    } catch (e: any) {
      if (e.code === '23503') {
        return res.status(409).json({ message: 'Нельзя удалить: у клиента есть сеансы или привязанная учётная запись' });
      }
      return res.status(400).json({ message: `${e}` });
    }
  }
}

export default new ClientController();
