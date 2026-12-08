import express from 'express';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

import { API_URL } from '../config.js';
import cookieParser from 'cookie-parser';
import { requireAuth, requireRole } from './middleware/auth.middleware.ts';

import userRoutes from './routes/user.routes.ts';
import clientRoutes from './routes/client.routes.ts';
import employeeRoutes from './routes/employee.routes.ts';
import workplaceRoutes from './routes/workplace.routes.ts';
import sqlRoutes from './routes/sql.routes.ts';
import analyticsRoutes from './routes/analytics.routes.ts';
import tableDataRoutes from './routes/table-data.routes.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cookieParser());
app.use(`${API_URL}/users`, userRoutes);
app.use(`${API_URL}/clients`, requireAuth, clientRoutes);
app.use(`${API_URL}/employees`, requireAuth, requireRole('role_admin', 'role_hr'), employeeRoutes);
app.use(`${API_URL}/workplaces`, requireAuth, workplaceRoutes);
app.use(`${API_URL}/data`, requireAuth, tableDataRoutes);
app.use(`${API_URL}/sql`, requireAuth, requireRole('role_admin'), sqlRoutes);
// Route modules enforce administrator/accountant permissions themselves.
app.use(`${API_URL}/analytics`, requireAuth, analyticsRoutes);

app.listen(PORT, () => {
    console.log(`Server started: http://localhost:${PORT}`);
});
