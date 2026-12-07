import { queryAs } from '../db.ts'
import type { Controller } from './controller.ts';

class EmployeeController implements Controller {
  async Create(req: any, res: any): Promise<any> {}

  async Get(req: any, res: any): Promise<any> {
    try {
      const employees = await queryAs(req.user.role, `SELECT
        s.id,
        s."Фамилия",
        s."Имя",
        s."Отчество",
        s."Оклад",
        d."Название" AS "Должность",
        g."Название" AS "Город",
        u."Название" AS "Улица",
        s."Дом",
        s."Квартира",
        s."Дата увольнения"
          FROM public."Сотрудник" s
          JOIN public."Должность" d ON d.id = s."Должность"
          JOIN public."Город"     g ON g.id = s."Город"
          JOIN public."Улица"     u ON u.id = s."Улица";`);
      return res.json(employees.rows);
    } catch (e) {
      return res.status(500).json({ message: `${e}` });
    }
  }

  async Update(req: any, res: any): Promise<any> {}
  async Delete(req: any, res: any): Promise<any> {}
}

export default new EmployeeController();
