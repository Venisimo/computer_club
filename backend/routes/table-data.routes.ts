import { Router } from 'express';
import controller from '../controllers/table-data.controller.ts';
import { requireRole } from '../middleware/auth.middleware.ts';

const router = Router();
const everyone = requireRole('role_admin', 'role_operator', 'role_tech_spec', 'role_accountant', 'role_hr', 'role_user');
const adminTech = requireRole('role_admin', 'role_tech_spec');
const operator = requireRole('role_admin', 'role_operator');
const accountant = requireRole('role_admin', 'role_accountant');
const hr = requireRole('role_admin', 'role_hr');

router.get('/tariffs', requireRole('role_admin', 'role_operator', 'role_tech_spec', 'role_accountant', 'role_user'), (req, res) => controller.GetTariffs(req, res));
router.get('/lookups/units', everyone, (req, res) => controller.GetUnits(req, res));
router.get('/lookups/memory-types', requireRole('role_admin', 'role_tech_spec', 'role_user'), (req, res) => controller.GetMemoryTypes(req, res));
router.get('/lookups/form-factors', requireRole('role_admin', 'role_tech_spec', 'role_user'), (req, res) => controller.GetFormFactors(req, res));
router.get('/lookups/sockets', requireRole('role_admin', 'role_tech_spec', 'role_user'), (req, res) => controller.GetSockets(req, res));
router.get('/lookups/cities', hr, (req, res) => controller.GetCities(req, res));
router.get('/lookups/streets', hr, (req, res) => controller.GetStreets(req, res));
router.get('/lookups/positions', hr, (req, res) => controller.GetPositions(req, res));

router.get('/equipment/hdd', requireRole('role_admin', 'role_tech_spec', 'role_user'), (req, res) => controller.GetHdd(req, res));
router.get('/equipment/ssd', requireRole('role_admin', 'role_tech_spec', 'role_user'), (req, res) => controller.GetSsd(req, res));
router.get('/equipment/gpus', requireRole('role_admin', 'role_tech_spec', 'role_user'), (req, res) => controller.GetGpus(req, res));
router.get('/equipment/monitors', requireRole('role_admin', 'role_tech_spec', 'role_user'), (req, res) => controller.GetMonitors(req, res));
router.get('/equipment/mice', requireRole('role_admin', 'role_tech_spec', 'role_user'), (req, res) => controller.GetMice(req, res));
router.get('/equipment/keyboards', requireRole('role_admin', 'role_tech_spec', 'role_user'), (req, res) => controller.GetKeyboards(req, res));
router.get('/equipment/motherboards', requireRole('role_admin', 'role_tech_spec', 'role_user'), (req, res) => controller.GetMotherboards(req, res));
router.get('/equipment/ram', requireRole('role_admin', 'role_tech_spec', 'role_user'), (req, res) => controller.GetRam(req, res));
router.get('/equipment/processors', requireRole('role_admin', 'role_tech_spec', 'role_user'), (req, res) => controller.GetProcessors(req, res));
router.get('/equipment/software', requireRole('role_admin', 'role_tech_spec', 'role_user'), (req, res) => controller.GetSoftware(req, res));

router.get('/bookings', operator, (req, res) => controller.GetBookings(req, res));
router.get('/sessions', operator, (req, res) => controller.GetSessions(req, res));
router.get('/completed-sessions', accountant, (req, res) => controller.GetCompletedSessions(req, res));
router.get('/invoices', accountant, (req, res) => controller.GetInvoices(req, res));

router.get('/workplace-hdd', adminTech, (req, res) => controller.GetWorkplaceHdd(req, res));
router.get('/workplace-ssd', adminTech, (req, res) => controller.GetWorkplaceSsd(req, res));
router.get('/workplace-gpus', adminTech, (req, res) => controller.GetWorkplaceGpu(req, res));
router.get('/workplace-monitors', adminTech, (req, res) => controller.GetWorkplaceMonitors(req, res));
router.get('/workplace-ram', adminTech, (req, res) => controller.GetWorkplaceRam(req, res));
router.get('/workplace-software', adminTech, (req, res) => controller.GetWorkplaceSoftware(req, res));

export default router;
