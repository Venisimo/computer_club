import { Router } from 'express';
import controller from '../controllers/workplace.controller.ts';
import { requireRole } from '../middleware/auth.middleware.ts';

const router = Router();

const canView = requireRole('role_admin', 'role_operator', 'role_tech_spec', 'role_user');
const canCreate = requireRole('role_admin', 'role_tech_spec');
const canEdit = requireRole('role_admin', 'role_tech_spec', 'role_operator');
const canDelete = requireRole('role_admin');

function checkId(req: any, res: any, next: any) {
    if (!Number.isInteger(Number(req.params.id))) {
        return res.status(400).json({ message: 'Некорректный id' });
    }
    next();
}

router.get('/', canView, (req: any, res: any) => controller.Get(req, res));
router.get('/options', canEdit, (req: any, res: any) => controller.Options(req, res));

router.post('/', canCreate, (req: any, res: any, next: any) => {
    const required = {
        tariff: 'Тариф', motherboard: 'Материнская плата', ram: 'Оперативная память',
        processor: 'Процессор', mouse: 'Мышь', keyboard: 'Клавиатура'
    };

    for (const [key, label] of Object.entries(required)) {
        if (!Number.isInteger(req.body[key])) {
            return res.status(400).json({ message: `Не выбрано значение: ${label}` });
        }
    }
    next();
}, (req: any, res: any) => controller.Create(req, res));

router.get('/:id', canEdit, checkId, (req: any, res: any) => controller.GetOne(req, res));
router.patch('/:id', canEdit, checkId, (req: any, res: any) => controller.Update(req, res));
router.delete('/:id', canDelete, checkId, (req: any, res: any) => controller.Delete(req, res));

export default router;
