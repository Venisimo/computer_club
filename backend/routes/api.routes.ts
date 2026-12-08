import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.middleware.ts';
import clientRoutes from './client.routes.ts';
import employeeRoutes from './employee.routes.ts';
import workplaceRoutes from './workplace.routes.ts';
import analyticsRoutes from './analytics.routes.ts';
import sqlRoutes from './sql.routes.ts';
import genericRoutes from './generic.routes.ts';

const router = Router();

router.use('/clients', requireAuth, clientRoutes);
router.use('/employees', requireAuth, requireRole('role_admin', 'role_hr'), employeeRoutes);
router.use('/workplaces', requireAuth, workplaceRoutes);
router.use('/analytics', requireAuth, analyticsRoutes);
router.use('/sql', requireAuth, requireRole('role_admin'), sqlRoutes);

router.use('/generic', requireAuth, genericRoutes);

export default router;
