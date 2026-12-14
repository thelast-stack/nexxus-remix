/** INS — Router. */
import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import { auditMiddleware } from '../audit/middleware';
import { insService } from './service';
export const insRouter = Router(); insRouter.use(requireAuth);
const D = 'INS' as const;
insRouter.get('/policies', requirePermission(D, 'read'), async (req, res) => res.json({ success: true, policies: await insService.getPolicies() }));
insRouter.get('/policies/:id', requirePermission(D, 'read'), async (req, res) => { const p = await insService.getPolicyById(req.params['id']); if (!p) return res.status(404).json({ error: 'Apólice não encontrada' }); res.json({ success: true, policy: p }); });
insRouter.post('/policies', requirePermission(D, 'create'), auditMiddleware(D, 'policies', 'create'), async (req, res) => res.json({ success: true, policy: await insService.createPolicy(req.body) }));
insRouter.get('/claims', requirePermission(D, 'read'), async (req, res) => res.json({ success: true, claims: await insService.getClaims() }));
insRouter.post('/claims', requirePermission(D, 'create'), auditMiddleware(D, 'claims', 'create'), async (req, res) => res.json({ success: true, claim: await insService.createClaim(req.body) }));
insRouter.post('/claims/:id/resolve', requirePermission(D, 'approve'), auditMiddleware(D, 'claims', 'update'), async (req, res) => res.json({ success: true, claim: await insService.resolveClaim(req.params['id'], req.body.amountApproved) }));
export default insRouter;
