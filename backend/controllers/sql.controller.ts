import pool from '../db.ts';
import type { Controller } from './controller.ts';

class SqlController implements Controller {
    async runSql(req: any, res: any) {
        const { query } = req.body;

        if (typeof query !== 'string' || !query.trim()) {
            return res.status(400).json({ message: 'Пустой запрос' });
        }

        try {
            let result: any = await pool.query(query);
            if (Array.isArray(result)) result = result[result.length - 1]; // несколько команд через ;

            res.json({
                columns: (result.fields ?? []).map((f: any) => f.name),
                rows: result.rows ?? [],
                rowCount: result.rowCount
            });
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }
    async Create(req: any, res: any): Promise<any> {
    }
    async Get(req: any, res: any): Promise<any> {
    }

    async Update(req: any, res: any): Promise<any> {
    }

    async Delete(req: any, res: any): Promise<any> {
    }
    }

export default new SqlController();