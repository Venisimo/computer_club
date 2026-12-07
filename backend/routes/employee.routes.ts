import { Router } from 'express';
import controller from '../controllers/employee.controller.ts';
import { requireRole } from '../middleware/auth.middleware.ts';
import { checkId } from '../validation.ts';

const router = Router();
const canManage = requireRole('role_admin', 'role_hr');
const canDelete = requireRole('role_admin');

router.get('/', (req: any, res: any) => controller.Get(req, res));
router.get('/options', canManage, (req: any, res: any) => controller.Options(req, res));
router.post('/', canManage, (req: any, res: any) => controller.Create(req, res));
router.get('/:id', canManage, checkId, (req: any, res: any) => controller.GetOne(req, res));
router.patch('/:id', canManage, checkId, (req: any, res: any) => controller.Update(req, res));
router.delete('/:id', canDelete, checkId, (req: any, res: any) => controller.Delete(req, res));

export default router;
