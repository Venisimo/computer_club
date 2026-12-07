import { Router } from 'express';
import controller from '../controllers/analytics.controller.ts';

const router = Router();

router.get('/', (req, res) => controller.Get(req, res));

export default router;
