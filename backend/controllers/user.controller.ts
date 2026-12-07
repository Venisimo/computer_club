import db, { queryAs } from '../db.ts';
import type { Controller } from './controller.ts';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret-change-me';

class UserController implements Controller {
  async Create(req: any, res: any): Promise<any> {
    try {
      const { email, login, password } = req.body;
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = await db.query(
        `INSERT INTO "Логины" (email, login, password) VALUES ($1, $2, $3) RETURNING id, login, email`,
        [email, login, hashedPassword]);
      return res.json({ message: 'Пользователь успешно зарегистрирован', user: user.rows[0] });
    } catch (e: any) {
      return res.status(e.code === '23505' ? 409 : 400).json({ message: e.code === '23505' ? 'Такой логин или email уже используется' : `${e}` });
    }
  }

  async Auth(req: any, res: any): Promise<any> {
    try {
      const { login, password } = req.body;
      const user = await db.query(`SELECT * FROM "Логины" WHERE login = $1`, [login]);
      if (user.rows.length === 0) return res.status(400).json({ message: 'Пользователь не найден' });
      const isPasswordValid = await bcrypt.compare(password, user.rows[0].password);
      if (!isPasswordValid) return res.status(400).json({ message: 'Неверный пароль' });

      const { id, client_id, employee_id } = user.rows[0];
      const token = jwt.sign({ id }, JWT_SECRET, { expiresIn: '7d' });
      res.cookie('token', token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      return res.json({ message: 'Успешный вход', client_id, employee_id });
    } catch (e) {
      return res.status(400).json({ message: `${e}` });
    }
  }

  async Me(req: any, res: any): Promise<any> {
    try {
      // app_user reads only the account and its linked IDs. Profile details are fetched
      // under the authenticated application's database role, which has scoped grants.
      const accountResult = await db.query(
        `SELECT id, login, email, client_id, employee_id, role FROM "Логины" WHERE id = $1`,
        [req.user.id]);
      if (accountResult.rows.length === 0) return res.status(401).json({ message: 'Пользователь не найден' });

      const profile = accountResult.rows[0];
      let person: any = {};
      if (profile.client_id != null) {
        const result = await queryAs(req.user.role,
          `SELECT "Имя" AS name, "Фамилия" AS surname, "Отчество" AS patronymic FROM public."Клиент" WHERE id = $1`,
          [profile.client_id]);
        person = result.rows[0] ?? {};
      } else if (profile.employee_id != null) {
        const result = await queryAs(req.user.role,
          `SELECT "Имя" AS name, "Фамилия" AS surname, "Отчество" AS patronymic FROM public."Сотрудник" WHERE id = $1`,
          [profile.employee_id]);
        person = result.rows[0] ?? {};
      }
      return res.json({ ...profile, ...person });
    } catch (e) {
      return res.status(500).json({ message: `${e}` });
    }
  }

  async UpdateProfile(req: any, res: any): Promise<any> {
    const { login, name, surname, patronymic, currentPassword, newPassword } = req.body ?? {};
    if (typeof login !== 'string' || !login.trim() || login.trim().length > 50) {
      return res.status(400).json({ message: 'Логин обязателен и должен быть не длиннее 50 символов' });
    }
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 25) {
      return res.status(400).json({ message: 'Имя обязательно и должно быть не длиннее 25 символов' });
    }
    if (typeof surname !== 'string' || !surname.trim() || surname.trim().length > 25) {
      return res.status(400).json({ message: 'Фамилия обязательна и должна быть не длиннее 25 символов' });
    }
    if (patronymic != null && (typeof patronymic !== 'string' || patronymic.trim().length > 25)) {
      return res.status(400).json({ message: 'Отчество должно быть не длиннее 25 символов' });
    }
    const wantsPasswordChange = typeof newPassword === 'string' && newPassword.length > 0;
    if (wantsPasswordChange && (typeof currentPassword !== 'string' || !currentPassword)) {
      return res.status(400).json({ message: 'Введите текущий пароль для его изменения' });
    }
    if (wantsPasswordChange && (newPassword.length < 4 || newPassword.length > 72)) {
      return res.status(400).json({ message: 'Новый пароль должен содержать от 4 до 72 символов' });
    }

    const conn = await db.connect();
    try {
      await conn.query('BEGIN');
      const account = await conn.query(
        `SELECT id, login, password, client_id, employee_id FROM "Логины" WHERE id = $1 FOR UPDATE`, [req.user.id]);
      if (!account.rows.length) {
        await conn.query('ROLLBACK');
        return res.status(404).json({ message: 'Учётная запись не найдена' });
      }
      const row = account.rows[0];
      if (wantsPasswordChange && !(await bcrypt.compare(currentPassword, row.password))) {
        await conn.query('ROLLBACK');
        return res.status(400).json({ message: 'Текущий пароль указан неверно' });
      }

      const updates = [`login = $1`];
      const params: unknown[] = [login.trim()];
      if (wantsPasswordChange) {
        params.push(await bcrypt.hash(newPassword, 10));
        updates.push(`password = $${params.length}`);
      }
      params.push(req.user.id);
      await conn.query(`UPDATE "Логины" SET ${updates.join(', ')} WHERE id = $${params.length}`, params);

      // Apply the application's scoped grants for the linked profile table, rather
      // than requiring app_user to have unrestricted access to every client/employee.
      await conn.query(`SET LOCAL ROLE ${conn.escapeIdentifier(req.user.role)}`);
      const values = [name.trim(), surname.trim(), patronymic?.trim() || null];
      if (row.client_id != null) {
        await conn.query(`UPDATE public."Клиент" SET "Имя" = $1, "Фамилия" = $2, "Отчество" = $3 WHERE id = $4`, [...values, row.client_id]);
      } else if (row.employee_id != null) {
        await conn.query(`UPDATE public."Сотрудник" SET "Имя" = $1, "Фамилия" = $2, "Отчество" = $3 WHERE id = $4`, [...values, row.employee_id]);
      } else {
        await conn.query('ROLLBACK');
        return res.status(409).json({ message: 'Сначала необходимо создать профиль пользователя' });
      }

      await conn.query('COMMIT');
      return res.json({ message: 'Настройки профиля сохранены', login: login.trim(), name: values[0], surname: values[1], patronymic: values[2] });
    } catch (e: any) {
      await conn.query('ROLLBACK');
      if (e.code === '23505') return res.status(409).json({ message: 'Этот логин уже занят' });
      return res.status(400).json({ message: `${e}` });
    } finally {
      conn.release();
    }
  }

  async Logout(_req: any, res: any): Promise<any> {
    res.clearCookie('token', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' });
    return res.json({ message: 'Вы вышли из системы' });
  }

  async Get(_req: any, _res: any): Promise<any> {}
  async Update(_req: any, _res: any): Promise<any> {}
  async Delete(_req: any, _res: any): Promise<any> {}
}

export default new UserController();
