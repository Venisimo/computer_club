import { Router } from 'express';
import controller from '../controllers/employee.controller.ts';

const router = Router();

router.get('/', (req: any, res: any) => controller.Get(req, res));

export default router;
