import { queryAs } from '../db.ts';
import type { Controller } from './controller.ts';

class WorkplaceController implements Controller {
  async Create(req: any, res: any): Promise<any> {}

  async Get(req: any, res: any): Promise<any> {
    try {
      const workplaces = await queryAs(req.user.role, `SELECT id, "Статус", "Тариф", "Материнская плата", "Оперативная память", "Процессор", "Мышь", "Клавиатура" FROM public."Рабочее место"`);
      return res.json(workplaces.rows);
    } catch (e) {
      return res.status(500).json({ message: `${e}` });
    }
  }

  async Update(req: any, res: any): Promise<any> {}
  async Delete(req: any, res: any): Promise<any> {}
}

export default new WorkplaceController();
