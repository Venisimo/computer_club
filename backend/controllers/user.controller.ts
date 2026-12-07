import db from '../db.ts'
import type { Controller } from './controller.ts'
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret-change-me';

class UserController implements Controller {
  async Create(req: any, res: any): Promise<any> {
            try {
                const {email, login, password} = await req.body;

                const hashedPassword = await bcrypt.hash(password, 10);

                const user = await db.query(`INSERT INTO "Логины" (email, login, password) values ($1, $2, $3) RETURNING *`, 
                [email, login, hashedPassword]);

                res.json({ message: "Пользователь успешно зарегистрирован", user: user.rows[0] });
                
        } catch(e) {
            return res.status(400).json( {message: `${e}`} )
        }
  }

  async Auth(req: any, res: any): Promise<any> {
    try {
        const { login, password } = await req.body;

        const user = await db.query(`SELECT * FROM "Логины" WHERE login = $1`, [login]);

        if (user.rows.length === 0) {
            return res.status(400).json({ message: "Пользователь не найден" });
        }

        const isPasswordValid = await bcrypt.compare(password, user.rows[0].password);

        if (!isPasswordValid) {
            return res.status(400).json({ message: "Неверный пароль" });
        }

       const { id, client_id, employee_id } = user.rows[0];
       const token = jwt.sign({ id }, JWT_SECRET, { expiresIn: '7d' });
       
       res.cookie('token', token, {
          httpOnly: true,
          sameSite: 'lax',
          secure: process.env.NODE_ENV === 'production',
          maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      return res.json({ message: "Успешный вход", client_id, employee_id });

    } catch (e) {
        return res.status(400).json({ message: `${e}` });
    }
  }

  async Me(req: any, res: any): Promise<any> {
    try {
      const r = await db.query(`SELECT client_id, employee_id, role FROM "Логины" WHERE id = $1`, [req.user.id]);

      if (r.rows.length === 0) {
        return res.status(401).json({ message: 'Пользователь не найден' });
      }

      res.json(r.rows[0]);
    } catch (e) {
      console.error(e);
      return res.status(500).json({ message: `${e}` });
    }
  }

  async Logout(req: any, res: any): Promise<any> {
    res.clearCookie('token', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    });
    
    return res.json({ message: 'Вы вышли из системы' });
  }

  async Get(req: any, res: any): Promise<any> {
    // Implementation for getting a user
  }

  async Update(req: any, res: any): Promise<any> {
    // Implementation for updating a user
  }

  async Delete(req: any, res: any): Promise<any> {
    // Implementation for deleting a user
  }
}

export default new UserController();