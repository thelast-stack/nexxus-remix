/** INS — Express router. */
import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import { auditMiddleware } from '../audit/middleware';
import { insService } from './service';
import type { DomainCode } from '../auth/permissions';

export const insRouter = Router();
insRouter.use(requireAuth);
const DOMAIN: DomainCode = 'INS';

insRouter.get('/policies', requirePermission(DOMAIN, 'read'), (req, res) => res.json({ success: true, count: insService.getAllPolicies().length, policies: insService.getAllPolicies() }));
insRouter.get('/policies/active', requirePermission(DOMAIN, 'read'), (req, res) => res.json({ success: true, count: insService.getActivePolicies().length, policies: insService.getActivePolicies() }));
insRouter.get('/policies/expiring', requirePermission(DOMAIN, 'read'), (req, res) => res.json({ success: true, count: insService.getExpiringSoon().length, policies: insService.getExpiringSoon() }));
insRouter.get('/claims', requirePermission(DOMAIN, 'read'), (req, res) => res.json({ success: true, count: insService.getAllClaims().length, claims: insService.getAllClaims() }));
insRouter.get('/stats', requirePermission(DOMAIN, 'read'), (req, res) => res.json({ success: true, stats: insService.getStats() }));
insRouter.post('/policies', requirePermission(DOMAIN, 'create'), auditMiddleware(DOMAIN, 'insurance_policies', 'create'), async (req, res) => { const p = await insService.createPolicy(req.body); res.json({ success: true, policy: p }); });
insRouter.post('/claims', requirePermission(DOMAIN, 'create'), auditMiddleware(DOMAIN, 'insurance_claims', 'create'), async (req, res) => { const c = await insService.createClaim(req.body); res.json({ success: true, claim: c }); });
export default insRouter;
