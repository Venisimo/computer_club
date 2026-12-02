import { Router } from 'express';
import controller from '../controllers/client.controller.ts';

const router = Router();

router.get('/', (req: any, res: any) => controller.Get(req, res));

router.post('/', (req: any, res: any, next: any) => {
    const { name, surname, patronymic } = req.body;

    if (!name) {
        return res.status(400).json({ message: "Имя не может быть пустым" });
    }
    if (!surname) {
        return res.status(400).json({ message: "Фамилия не может быть пустой" });
    }
    if (!patronymic) {
        return res.status(400).json({ message: "Отчество не может быть пустым" });
    }

    next();
}, (req: any, res: any) => controller.Create(req, res));


export default router;
