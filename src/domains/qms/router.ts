/** QMS — Express router. */
import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import { auditMiddleware } from '../audit/middleware';
import { qmsService } from './service';
import type { DomainCode } from '../auth/permissions';

export const qmsRouter = Router();
qmsRouter.use(requireAuth);
const DOMAIN: DomainCode = 'QMS';

qmsRouter.get('/', requirePermission(DOMAIN, 'read'), (req, res) => res.json({ success: true, count: qmsService.getAllNCs().length, ncs: qmsService.getAllNCs() }));
qmsRouter.get('/stats', requirePermission(DOMAIN, 'read'), (req, res) => res.json({ success: true, stats: qmsService.getStats() }));
qmsRouter.get('/open', requirePermission(DOMAIN, 'read'), (req, res) => res.json({ success: true, count: qmsService.getOpenNCs().length, ncs: qmsService.getOpenNCs() }));
qmsRouter.get('/:id', requirePermission(DOMAIN, 'read'), (req, res) => { const nc = qmsService.getById(req.params['id']); if (!nc) return res.status(404).json({ error: 'NC não encontrada' }); res.json({ success: true, nc }); });
qmsRouter.post('/', requirePermission(DOMAIN, 'create'), auditMiddleware(DOMAIN, 'non_conformities', 'create'), async (req, res) => { const nc = await qmsService.createNC({ ...req.body, createdBy: req.user?.uid }); res.json({ success: true, nc }); });
qmsRouter.put('/:id', requirePermission(DOMAIN, 'update'), auditMiddleware(DOMAIN, 'non_conformities', 'update'), async (req, res) => { await qmsService.updateNC(req.params['id'], req.body); res.json({ success: true }); });
export default qmsRouter;
