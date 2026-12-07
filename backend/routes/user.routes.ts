import { Router } from 'express';
import controller from '../controllers/user.controller.ts';
import { requireAuth } from '../middleware/auth.middleware.ts';

const router = Router();

router.post('/', (req: any, res: any, next: any) => {
  const { login, password, email } = req.body;
  if (typeof login !== 'string' || !login.trim()) return res.status(400).json({ message: 'Логин не может быть пустым' });
  if (typeof email !== 'string' || !email.trim()) return res.status(400).json({ message: 'Email не может быть пустым' });
  if (typeof password !== 'string' || password.length < 4 || password.length > 72) return res.status(400).json({ message: 'Пароль должен содержать от 4 до 72 символов' });
  next();
}, (req, res) => controller.Create(req, res));

router.post('/auth', (req: any, res: any, next: any) => {
  const { login, password } = req.body;
  if (!login) return res.status(400).json({ message: 'Логин не может быть пустым' });
  if (!password) return res.status(400).json({ message: 'Пароль не может быть пустым' });
  next();
}, (req, res) => controller.Auth(req, res));

router.get('/me', requireAuth, (req, res) => controller.Me(req, res));
router.patch('/profile', requireAuth, (req, res) => controller.UpdateProfile(req, res));
router.post('/logout', (req, res) => controller.Logout(req, res));

export default router;
