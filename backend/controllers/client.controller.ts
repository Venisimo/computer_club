import pool, { queryAs } from '../db.ts';
import type { Controller } from './controller.ts';

class ClientController implements Controller {

  async Create(req: any, res: any): Promise<any> {
    const { name, surname, patronymic } = req.body;

    const conn = await pool.connect();   // подключение от app_user, без SET ROLE
    try {
      await conn.query('BEGIN');

      const client = await conn.query(
        `INSERT INTO "Клиент" ("Имя", "Фамилия", "Отчество") VALUES ($1, $2, $3) RETURNING id`,
        [name, surname, patronymic]);

      // привязываем профиль только к своему логину и только если профиля ещё нет
      const upd = await conn.query(
        `UPDATE "Логины" SET client_id = $1
        WHERE id = $2 AND client_id IS NULL AND employee_id IS NULL`,
        [client.rows[0].id, req.user.id]);

      if (upd.rowCount === 0) {
        await conn.query('ROLLBACK');
        return res.status(409).json({ message: 'Профиль уже создан' });
      }

      await conn.query('COMMIT');
      res.json({
        message: 'Профиль успешно создан',
        client: { id: client.rows[0].id, name, surname, patronymic }
      });
    } catch (e) {
      await conn.query('ROLLBACK');
      res.status(400).json({ message: `${e}` });
    } finally {
      conn.release();
    }
  }

  async Get(req: any, res: any): Promise<any> {
    try {
      const clients = await queryAs(req.user.role, `SELECT id, "Фамилия", "Имя", "Отчество" FROM public."Клиент" ORDER BY id`);
      return res.json(clients.rows);
    } catch (e) {
      return res.status(500).json({ message: `${e}` });
    }
  }

  async Update(req: any, res: any): Promise<any> {
  }

  async Delete(req: any, res: any): Promise<any> {
  }
}

export default new ClientController();
