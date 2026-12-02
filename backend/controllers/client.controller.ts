import db from '../db.ts'
import type { Controller } from './controller.ts';

class ClientController implements Controller {

  async Create(req: any, res: any): Promise<any> {
            try {
                const {name, surname, patronymic } = await req.body;

                const userId = req.user.id;

                const client = await db.query(`INSERT INTO "Клиент" (Имя, Фамилия, Отчество) values ($1, $2, $3) RETURNING *`,
                [name, surname, patronymic]);

                const clientId = client.rows[0].id;

                await db.query(`UPDATE "Логины" SET client_id = $1 WHERE id = $2 RETURNING *`,
                [clientId, userId]);

                res.json({ message: "Профиль успешно создан", client: client.rows[0] });

        } catch(e) {
            return res.status(400).json( {message: `${e}`} )
        }
  }

  async Get(req: any, res: any): Promise<any> {
    try {
      const clients = await db.query(`SELECT id, "Фамилия", "Имя", "Отчество" FROM public."Клиент" ORDER BY id`);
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
