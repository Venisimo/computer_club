import { Router } from 'express';
import controller from '../controllers/analytics.controller.ts';
import { requireRole } from '../middleware/auth.middleware.ts';

const router = Router();
// Revenue reports are available to accountants and administrators, never standard users.
router.get('/', requireRole('role_admin', 'role_accountant'), (req, res) => controller.Get(req, res));

export default router;
