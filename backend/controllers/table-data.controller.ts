import { queryAs } from '../db.ts';
import type { Controller } from './controller.ts';

// Explicit read controllers follow the same Controller/Get and queryAs pattern as
// the existing workplace, client and employee controllers. Every SQL statement
// and identifier is fixed in source; request data never selects a SQL identifier.
class TableDataController implements Controller {
  private async send(req: any, res: any, sql: string) {
    try {
      const result = await queryAs(req.user.role, sql);
      return res.json(result.rows);
    } catch (error) {
      console.error('Table data query failed:', error);
      return res.status(500).json({ message: 'Не удалось загрузить данные' });
    }
  }

  async GetTariffs(req: any, res: any) {
    return this.send(req, res, `SELECT t.id, t."Название", t."Стоимость часа работы", t."Лимит трафика в час", u."Название" AS "Единица лимита", t."Стоимость сверх лимита" FROM public."Тариф" t JOIN public."Единица измерения" u ON u.id = t."Лимит_ЕдИзм" ORDER BY t.id`);
  }
  async GetUnits(req: any, res: any) { return this.send(req, res, `SELECT id, "Название" FROM public."Единица измерения" ORDER BY id`); }
  async GetMemoryTypes(req: any, res: any) { return this.send(req, res, `SELECT id, "Название" FROM public."Тип памяти" ORDER BY id`); }
  async GetFormFactors(req: any, res: any) { return this.send(req, res, `SELECT f.id, f."Название", f."Высота", uh."Название" AS "Единица высоты", f."Ширина", uw."Название" AS "Единица ширины" FROM public."Форм-фактор" f LEFT JOIN public."Единица измерения" uh ON uh.id = f."Высота_ЕдИзм" LEFT JOIN public."Единица измерения" uw ON uw.id = f."Ширина_ЕдИзм" ORDER BY f.id`); }
  async GetSockets(req: any, res: any) { return this.send(req, res, `SELECT id, "Название" FROM public."Сокет" ORDER BY id`); }
  async GetCities(req: any, res: any) { return this.send(req, res, `SELECT id, "Название" FROM public."Город" ORDER BY id`); }
  async GetStreets(req: any, res: any) { return this.send(req, res, `SELECT id, "Название" FROM public."Улица" ORDER BY id`); }
  async GetPositions(req: any, res: any) { return this.send(req, res, `SELECT id, "Название" FROM public."Должность" ORDER BY id`); }

  async GetHdd(req: any, res: any) { return this.send(req, res, `SELECT h.id, h."Название", h."Объем", uv."Название" AS "Единица объема", h."Объем кэш-памяти", uc."Название" AS "Единица кэша", h."Скорость вращения шпинделя", ur."Название" AS "Единица скорости", h."Макс скорость передачи данных", ut."Название" AS "Единица передачи" FROM public."HDD" h JOIN public."Единица измерения" uv ON uv.id = h."Объем_ЕдИзм" LEFT JOIN public."Единица измерения" uc ON uc.id = h."КэшПамять_ЕдИзм" LEFT JOIN public."Единица измерения" ur ON ur.id = h."Скорость_ЕдИзм" LEFT JOIN public."Единица измерения" ut ON ut.id = h."ПередачаДанных_ЕдИзм" ORDER BY h.id`); }
  async GetSsd(req: any, res: any) { return this.send(req, res, `SELECT s.id, s."Название", s."Интерфейс", s."Объем", u."Название" AS "Единица объема", s."Макс скорость последовательного ч", s."Макс скорость последовательной за" FROM public."SSD" s JOIN public."Единица измерения" u ON u.id = s."Объем_ЕдИзм" ORDER BY s.id`); }
  async GetGpus(req: any, res: any) { return this.send(req, res, `SELECT v.id, v."Название", v."Объем видеопамяти", u."Название" AS "Единица объема", v."Тактовая частота", mt."Название" AS "Тип памяти" FROM public."Видеокарта" v JOIN public."Единица измерения" u ON u.id = v."Объем_ЕдИзм" JOIN public."Тип памяти" mt ON mt.id = v."Тип памяти" ORDER BY v.id`); }
  async GetMonitors(req: any, res: any) { return this.send(req, res, `SELECT m.id, m."Название", m."Диагональ экрана", u."Название" AS "Единица диагонали", m."Частота обновления кадров", m."Соотношение сторон", m."Максимальное разрешение", m."Время отклика" FROM public."Монитор" m JOIN public."Единица измерения" u ON u.id = m."Диагональ_ЕдИзм" ORDER BY m.id`); }
  async GetMice(req: any, res: any) { return this.send(req, res, `SELECT m.id, m."Название", m."Подключение", m."Разрешение датчика", u."Название" AS "Единица разрешения", m."Частота опроса", m."Вес" FROM public."Мышь" m JOIN public."Единица измерения" u ON u.id = m."Разрешение_ЕдИзм" ORDER BY m.id`); }
  async GetKeyboards(req: any, res: any) { return this.send(req, res, `SELECT id, "Название", "Подключение", "Тип клавиатуры", "Подсветка" FROM public."Клавиатура" ORDER BY id`); }
  async GetMotherboards(req: any, res: any) { return this.send(req, res, `SELECT m.id, m."Название", m."Количество слотов памяти", m."Максимальный объем памяти", u."Название" AS "Единица объема", f."Название" AS "Форм-фактор", mt."Название" AS "Тип памяти", s."Название" AS "Сокет" FROM public."Материнская плата" m JOIN public."Единица измерения" u ON u.id = m."Объем_ЕдИзм" JOIN public."Форм-фактор" f ON f.id = m."Форм-фактор" JOIN public."Тип памяти" mt ON mt.id = m."Тип памяти" JOIN public."Сокет" s ON s.id = m."Сокет" ORDER BY m.id`); }
  async GetRam(req: any, res: any) { return this.send(req, res, `SELECT r.id, r."Название", r."Объем", u."Название" AS "Единица объема", r."Тактовая частота", mt."Название" AS "Тип памяти" FROM public."Оперативная память" r JOIN public."Единица измерения" u ON u.id = r."Объем_ЕдИзм" JOIN public."Тип памяти" mt ON mt.id = r."Тип памяти" ORDER BY r.id`); }
  async GetProcessors(req: any, res: any) { return this.send(req, res, `SELECT p.id, p."Название", p."Количество ядер", p."Количество потоков", p."Тактовая частота", s."Название" AS "Сокет" FROM public."Процессор" p JOIN public."Сокет" s ON s.id = p."Сокет" ORDER BY p.id`); }
  async GetSoftware(req: any, res: any) { return this.send(req, res, `SELECT p.id, p."Название", p."Размер", u."Название" AS "Единица размера", p."Версия" FROM public."Программное обеспечение" p LEFT JOIN public."Единица измерения" u ON u.id = p."Размер_ЕдИзм" ORDER BY p.id`); }

  async GetBookings(req: any, res: any) { return this.send(req, res, `SELECT b.id, b."Начало бронирования", b."Окончание бронирования", b."Сотрудник" AS employee_id, b."Рабочее место" AS workplace_id FROM public."Бронирование" b ORDER BY b.id`); }
  async GetSessions(req: any, res: any) { return this.send(req, res, `SELECT s.id, s."Начало сеанса", s."Окончание сеанса", s."Сотрудник" AS employee_id, s."Рабочее место" AS workplace_id, s."Счет" AS invoice_id, s."Клиент" AS client_id FROM public."Сеанс" s ORDER BY s.id`); }
  async GetCompletedSessions(req: any, res: any) { return this.send(req, res, `SELECT s.id, s."Начало сеанса", s."Окончание сеанса", s."Рабочее место" AS workplace_id, c."Итоговая сумма" AS revenue FROM public."Сеанс" s JOIN public."Счет" c ON c."Номер" = s."Счет" WHERE s."Окончание сеанса" IS NOT NULL ORDER BY s."Окончание сеанса" DESC`); }
  async GetInvoices(req: any, res: any) { return this.send(req, res, `SELECT "Номер", "Дата формирования", "Сумма за время", "Сумма за трафик", "Итоговая сумма" FROM public."Счет" ORDER BY "Дата формирования" DESC`); }

  async GetWorkplaceHdd(req: any, res: any) { return this.send(req, res, `SELECT wh."Рабочее место" AS workplace_id, wh."HDD" AS item_id, w."Название" AS item_name FROM public."Рабочее место - HDD" wh JOIN public."HDD" w ON w.id = wh."HDD" ORDER BY wh."Рабочее место", wh."HDD"`); }
  async GetWorkplaceSsd(req: any, res: any) { return this.send(req, res, `SELECT ws."Рабочее место" AS workplace_id, ws."SSD" AS item_id, s."Название" AS item_name FROM public."Рабочее место - SSD" ws JOIN public."SSD" s ON s.id = ws."SSD" ORDER BY ws."Рабочее место", ws."SSD"`); }
  async GetWorkplaceGpu(req: any, res: any) { return this.send(req, res, `SELECT wv."Рабочее место" AS workplace_id, wv."Видеокарта" AS item_id, v."Название" AS item_name FROM public."Рабочее место - Видеокарта" wv JOIN public."Видеокарта" v ON v.id = wv."Видеокарта" ORDER BY wv."Рабочее место", wv."Видеокарта"`); }
  async GetWorkplaceMonitors(req: any, res: any) { return this.send(req, res, `SELECT wm."Рабочее место" AS workplace_id, wm."Монитор" AS item_id, m."Название" AS item_name FROM public."Рабочее место - Монитор" wm JOIN public."Монитор" m ON m.id = wm."Монитор" ORDER BY wm."Рабочее место", wm."Монитор"`); }
  async GetWorkplaceRam(req: any, res: any) { return this.send(req, res, `SELECT wr."Рабочее место" AS workplace_id, wr."Оперативная память" AS item_id, r."Название" AS item_name, wr."Количество плашек" AS count FROM public."Рабочее место - Оперативная память" wr JOIN public."Оперативная память" r ON r.id = wr."Оперативная память" ORDER BY wr."Рабочее место", wr."Оперативная память"`); }
  async GetWorkplaceSoftware(req: any, res: any) { return this.send(req, res, `SELECT wp."Рабочее место" AS workplace_id, wp."Программное обеспечение" AS item_id, p."Название" AS item_name FROM public."Рабочее место - ПО" wp JOIN public."Программное обеспечение" p ON p.id = wp."Программное обеспечение" ORDER BY wp."Рабочее место", wp."Программное обеспечение"`); }
}

export default new TableDataController();
