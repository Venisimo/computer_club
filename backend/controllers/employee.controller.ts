import { queryAs } from '../db.ts'
import type { Controller } from './controller.ts';

class EmployeeController implements Controller {
  async Create(req: any, res: any): Promise<any> {}

  async Get(req: any, res: any): Promise<any> {
    try {
      const employees = await queryAs(req.user.role, `SELECT * FROM public."Сотрудники (подробно)" ORDER BY id`);
      return res.json(employees.rows);
    } catch (e) {
      return res.status(500).json({ message: `${e}` });
    }
  }

  async Update(req: any, res: any): Promise<any> {}
  async Delete(req: any, res: any): Promise<any> {}
}

export default new EmployeeController();
