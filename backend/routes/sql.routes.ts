import { Router } from 'express';
import controller from '../controllers/sql.controller.ts';

const router = Router();

router.post('/', (req: any, res: any, next: any) => {
    next();
}, (req, res) => controller.runSql(req, res));

export default router;
