import jwt from 'jsonwebtoken';

export const JWT_SECRET = process.env.JWT_SECRET ?? 'dev-secret-change-me';

import pool from '../db.ts';

export async function requireAuth(req: any, res: any, next: any) {
  const token = req.cookies?.token;
  if (!token) return res.status(401).json({ message: 'Не авторизован' });

  let id: number;
  try {
    ({ id } = jwt.verify(token, JWT_SECRET) as { id: number });
  } catch {
    return res.status(401).json({ message: 'Токен недействителен' });
  }

    try {
    const r = await pool.query('SELECT id, role FROM "Логины" WHERE id = $1', [id]);
    if (r.rows.length === 0) return res.status(401).json({ message: 'Пользователь не найден' });
    req.user = r.rows[0];
  } catch (e) {
    return res.status(500).json({ message: `${e}` });
  }
  next();
}

export const requireRole = (...roles: string[]) => (req: any, res: any, next: any) =>
  roles.includes(req.user?.role) ? next() : res.status(403).json({ message: 'Недостаточно прав' });