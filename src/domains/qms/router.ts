/** QMS — Router. */
import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import { auditMiddleware } from '../audit/middleware';
import { qmsService } from './service';
export const qmsRouter = Router(); qmsRouter.use(requireAuth);
const D = 'QMS' as const;
qmsRouter.get('/policies', requirePermission(D, 'read'), async (req, res) => res.json({ success: true, policies: await qmsService.getPolicies() }));
qmsRouter.post('/policies', requirePermission(D, 'create'), auditMiddleware(D, 'policies', 'create'), async (req, res) => res.json({ success: true, policy: await qmsService.createPolicy(req.body) }));
qmsRouter.get('/non-conformities', requirePermission(D, 'read'), async (req, res) => res.json({ success: true, ncs: await qmsService.getNonConformities() }));
qmsRouter.post('/non-conformities', requirePermission(D, 'create'), auditMiddleware(D, 'non_conformities', 'create'), async (req, res) => res.json({ success: true, nc: await qmsService.createNonConformity(req.body) }));
qmsRouter.post('/non-conformities/:id/resolve', requirePermission(D, 'approve'), auditMiddleware(D, 'non_conformities', 'update'), async (req, res) => res.json({ success: true, nc: await qmsService.resolveNonConformity(req.params['id'], req.body.correctiveAction) }));
qmsRouter.get('/audits', requirePermission(D, 'read'), async (req, res) => res.json({ success: true, audits: await qmsService.getAudits() }));
export default qmsRouter;
