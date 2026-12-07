import { queryAs } from '../db.ts';
import type { Controller } from './controller.ts';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Сеансы за выбранный период вместе с суммой счёта.
// $1 — дата начала, $2 — дата окончания (включительно). null = без ограничения.
const PERIOD_CTE = `
WITH ps AS (
    SELECT s.id,
           s."Начало сеанса"  AS start_at,
           s."Сотрудник"      AS employee_id,
           s."Рабочее место"  AS workplace_id,
           s."Клиент"         AS client_id,
           c."Итоговая сумма" AS total
    FROM public."Сеанс" s
    JOIN public."Счет" c ON c."Номер" = s."Счет"
    WHERE s."Начало сеанса" >= COALESCE($1::date::timestamp, '-infinity'::timestamp)
      AND s."Начало сеанса" <  COALESCE(($2::date + 1)::timestamp, 'infinity'::timestamp)
)
`;

const QUERIES = {
    kpi: `
        SELECT COALESCE(SUM(total), 0)::float8 AS revenue,
               COUNT(*)::int                   AS sessions,
               COALESCE(AVG(total), 0)::float8 AS avg_check,
               COUNT(DISTINCT client_id)::int  AS clients
        FROM ps`,

    byDay: `
        SELECT to_char(day, 'YYYY-MM-DD') AS label,
               SUM(total)::float8         AS revenue,
               COUNT(*)::int              AS sessions
        FROM (SELECT start_at::date AS day, total FROM ps) d
        GROUP BY day
        ORDER BY day`,

    byTariff: `
        SELECT t."Название" AS label,
               SUM(ps.total)::float8 AS revenue
        FROM ps
        JOIN public."Рабочее место" w ON w.id = ps.workplace_id
        JOIN public."Тариф" t ON t.id = w."Тариф"
        GROUP BY t.id, t."Название"
        ORDER BY revenue DESC`,

    byHour: `
        SELECT EXTRACT(HOUR FROM start_at)::int AS label,
               COUNT(*)::int                    AS value
        FROM ps
        GROUP BY 1
        ORDER BY 1`,

    byEmployee: `
        SELECT e."Фамилия" || ' ' || LEFT(e."Имя", 1) || '.' AS label,
               SUM(ps.total)::float8 AS revenue
        FROM ps
        JOIN public."Сотрудник" e ON e.id = ps.employee_id
        GROUP BY e.id, e."Фамилия", e."Имя"
        ORDER BY revenue DESC
        LIMIT 7`
};

// Текущее состояние парка — от периода не зависит
const STATUSES_QUERY = `
    SELECT "Статус"::text AS label, COUNT(*)::int AS value
    FROM public."Рабочее место"
    GROUP BY "Статус"
    ORDER BY label`;

class AnalyticsController implements Controller {
    async Get(req: any, res: any): Promise<any> {
        const from = DATE_RE.test(String(req.query.from)) ? String(req.query.from) : null;
        const to = DATE_RE.test(String(req.query.to)) ? String(req.query.to) : null;
        const params = [from, to];

        const run = async (sql: string) => (await queryAs(req.user.role, PERIOD_CTE + sql, params)).rows;

        try {
            const [kpi, byDay, byTariff, byHour, byEmployee, statuses] = await Promise.all([
                run(QUERIES.kpi),
                run(QUERIES.byDay),
                run(QUERIES.byTariff),
                run(QUERIES.byHour),
                run(QUERIES.byEmployee),
                queryAs(req.user.role, STATUSES_QUERY).then((r: any) => r.rows)
            ]);

            res.json({ kpi: kpi[0], byDay, byTariff, byHour, byEmployee, statuses });
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    async Create(req: any, res: any): Promise<any> {
        res.status(405).json({ message: 'Не поддерживается' });
    }

    async Update(req: any, res: any): Promise<any> {
        res.status(405).json({ message: 'Не поддерживается' });
    }

    async Delete(req: any, res: any): Promise<any> {
        res.status(405).json({ message: 'Не поддерживается' });
    }
}

export default new AnalyticsController();
