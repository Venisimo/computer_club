import { Router } from 'express';
import { requireRole } from '../middleware/auth.middleware.ts';
import { listTable, listLinkTable, createRow, updateRow, deleteRow } from '../controllers/generic.controller.ts';

const router = Router();

const VIEW_TABLES = ['Тариф','Единица измерения','Тип памяти','Форм-фактор','Сокет','Город','Улица','Должность','HDD','SSD','Видеокарта','Монитор','Мышь','Клавиатура','Материнская плата','Оперативная память','Процессор','Программное обеспечение','Бронирование','Сеанс','Счет'];

router.get('/tables/:table', async (req, res) => {
  const table = req.params.table;
  const decoded = decodeURIComponent(table);
  if (!VIEW_TABLES.includes(decoded)) return res.status(404).json({ message: 'Таблица не найдена' });
  const role = req.user.role;
  const standardUser = role === 'role_user';
  if (standardUser && !['Тариф','HDD','SSD','Видеокарта','Монитор','Мышь','Клавиатура','Материнская плата','Оперативная память','Процессор','Программное обеспечение','Единица измерения','Тип памяти','Форм-фактор','Сокет'].includes(decoded)) {
    return res.status(403).json({ message: 'Недостаточно прав' });
  }
  try { return res.json(await listTable(role, decoded)); }
  catch (error: any) { return res.status(400).json({ message: error.message }); }
});

router.get('/links/:key', async (req, res) => {
  const allowed = ['role_admin','role_tech_spec','role_user'];
  if (!allowed.includes(req.user.role)) return res.status(403).json({ message: 'Недостаточно прав' });
  try { return res.json(await listLinkTable(req.user.role, req.params.key)); }
  catch (error: any) { return res.status(400).json({ message: error.message }); }
});

router.post('/tables/:table', requireRole('role_admin','role_tech_spec','role_operator','role_hr','role_accountant'), async (req, res) => {
  try { return res.status(201).json(await createRow(req.user.role, decodeURIComponent(req.params.table), req.body ?? {})); }
  catch (error: any) { return res.status(400).json({ message: error.message }); }
});

router.patch('/tables/:table/:id', requireRole('role_admin','role_tech_spec','role_operator','role_hr','role_accountant'), async (req, res) => {
  try { const row = await updateRow(req.user.role, decodeURIComponent(req.params.table), req.params.id, req.body ?? {}); if (!row) return res.status(404).json({ message: 'Запись не найдена' }); return res.json(row); }
  catch (error: any) { return res.status(400).json({ message: error.message }); }
});

router.delete('/tables/:table/:id', requireRole('role_admin','role_tech_spec','role_operator','role_hr'), async (req, res) => {
  try { const row = await deleteRow(req.user.role, decodeURIComponent(req.params.table), req.params.id); if (!row) return res.status(404).json({ message: 'Запись не найдена' }); return res.json(row); }
  catch (error: any) { return res.status(400).json({ message: error.message }); }
});

export default router;
