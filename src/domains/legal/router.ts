/** LEGAL — Router (expandido). */
import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import { auditMiddleware } from '../audit/middleware';
import { legalService } from './service';
export const legalRouter = Router(); legalRouter.use(requireAuth);
const D = 'LEGAL' as const;
legalRouter.get('/contracts', requirePermission(D, 'read'), async (req, res) => res.json({ success: true, contracts: await legalService.getContracts() }));
legalRouter.post('/contracts', requirePermission(D, 'create'), auditMiddleware(D, 'contracts', 'create'), async (req, res) => res.json({ success: true, contract: await legalService.createContract(req.body) }));
legalRouter.post('/contracts/:id/approve', requirePermission(D, 'approve'), auditMiddleware(D, 'contracts', 'update'), async (req, res) => res.json({ success: true, contract: await legalService.approveContract(req.params['id'], req.user?.uid || '') }));
legalRouter.get('/licenses', requirePermission(D, 'read'), async (req, res) => res.json({ success: true, licenses: await legalService.getLicenses() }));
legalRouter.get('/licenses/expiring', requirePermission(D, 'read'), async (req, res) => res.json({ success: true, licenses: await legalService.getExpiringLicenses(Number(req.query.days) || 30) }));
legalRouter.post('/licenses', requirePermission(D, 'create'), auditMiddleware(D, 'licenses', 'create'), async (req, res) => res.json({ success: true, license: await legalService.createLicense(req.body) }));
export default legalRouter;
