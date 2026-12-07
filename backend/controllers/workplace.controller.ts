import db, { queryAs } from '../db.ts';
import type { Controller } from './controller.ts';

class WorkplaceController implements Controller {
  async Create(req: any, res: any): Promise<any> {
      try {
            const {email, login, password} = await req.body;
              
      } catch(e) {
          return res.status(400).json( {message: `${e}`} )
      }
  }

  async Get(req: any, res: any): Promise<any> {
    try {
      const workplaces = await queryAs(req.user.role, `SELECT
            w.id,
            w."Статус",
            t."Название"   AS "Тариф",
            mb."Название"  AS "Материнская плата",
            ram."Название" AS "Оперативная память",
            cpu."Название" AS "Процессор",
            m."Название"   AS "Мышь",
            k."Название"   AS "Клавиатура"
        FROM "Рабочее место" w
        JOIN "Тариф" 			t ON t.id   = w."Тариф"
        JOIN "Материнская плата" mb  ON mb.id  = w."Материнская плата"
        JOIN "Оперативная память" ram ON ram.id = w."Оперативная память"
        JOIN "Процессор"         cpu ON cpu.id = w."Процессор"
        JOIN "Мышь"              m   ON m.id   = w."Мышь"
        JOIN "Клавиатура"        k   ON k.id   = w."Клавиатура";`);
      
      return res.json(workplaces.rows);
    } catch (e) {
      return res.status(500).json({ message: `${e}` });
    }
  }

  async Update(req: any, res: any): Promise<any> {}
  async Delete(req: any, res: any): Promise<any> {}
}

export default new WorkplaceController();
