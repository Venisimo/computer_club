import { Router } from 'express';
import controller from '../controllers/analytics.controller.ts';
import { requireRole } from '../middleware/auth.middleware.ts';
const router = Router();
router.get('/', requireRole('role_admin', 'role_accountant'), (req, res) => controller.Get(req, res));
export default router;
