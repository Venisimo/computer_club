import { queryAs } from '../db.ts'
import type { Controller } from './controller.ts';

class EmployeeController implements Controller {
  async Create(req: any, res: any): Promise<any> {}

  async Get(req: any, res: any): Promise<any> {
    try {
      const employees = await queryAs(req.user.role, `SELECT id, "Фамилия", "Имя", "Отчество", "Оклад", "Должность", "Город", "Улица", "Дом", "Квартира", "Дата увольнения" FROM "Сотрудник"`);
      return res.json(employees.rows);
    } catch (e) {
      return res.status(500).json({ message: `${e}` });
    }
  }

  async Update(req: any, res: any): Promise<any> {}
  async Delete(req: any, res: any): Promise<any> {}
}

export default new EmployeeController();
