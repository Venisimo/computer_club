import { Router } from 'express';
import controller from '../controllers/client.controller.ts';
import { requireRole } from '../middleware/auth.middleware.ts';
import { checkId } from '../validation.ts';

const router = Router();
const canManage = requireRole('role_admin', 'role_operator');
const canDelete = requireRole('role_admin');

// Standard users can only browse workplaces, tariffs and equipment, not client records.
router.get('/', canManage, (req: any, res: any) => controller.Get(req, res));

// Creating one's own profile after registration remains available to any authenticated account.
router.post('/profile', (req: any, res: any, next: any) => {
  const { name, surname, patronymic } = req.body;
  if (!name) return res.status(400).json({ message: 'Имя не может быть пустым' });
  if (!surname) return res.status(400).json({ message: 'Фамилия не может быть пустой' });
  if (!patronymic) return res.status(400).json({ message: 'Отчество не может быть пустым' });
  next();
}, (req: any, res: any) => controller.CreateProfile(req, res));

router.post('/', canManage, (req: any, res: any) => controller.Create(req, res));
router.get('/:id', canManage, checkId, (req: any, res: any) => controller.GetOne(req, res));
router.patch('/:id', canManage, checkId, (req: any, res: any) => controller.Update(req, res));
// Per approved policy, deleting clients remains administrator-only.
router.delete('/:id', canDelete, checkId, (req: any, res: any) => controller.Delete(req, res));

export default router;
