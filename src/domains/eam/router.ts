/** EAM — Express router. */
import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import { auditMiddleware } from '../audit/middleware';
import { eamService } from './service';
import type { DomainCode } from '../auth/permissions';

export const eamRouter = Router();
eamRouter.use(requireAuth);
const DOMAIN: DomainCode = 'EAM';

eamRouter.get('/', requirePermission(DOMAIN, 'read'), (req, res) => res.json({ success: true, count: eamService.getAll().length, assets: eamService.getAll() }));
eamRouter.get('/stats', requirePermission(DOMAIN, 'read'), (req, res) => res.json({ success: true, stats: eamService.getStats() }));
eamRouter.get('/:id', requirePermission(DOMAIN, 'read'), (req, res) => { const a = eamService.getById(req.params['id']); if (!a) return res.status(404).json({ error: 'Activo não encontrado' }); res.json({ success: true, asset: a }); });
eamRouter.post('/', requirePermission(DOMAIN, 'create'), auditMiddleware(DOMAIN, 'assets', 'create'), async (req, res) => { const a = await eamService.create(req.body); res.json({ success: true, asset: a }); });
eamRouter.put('/:id', requirePermission(DOMAIN, 'update'), auditMiddleware(DOMAIN, 'assets', 'update'), async (req, res) => { await eamService.update(req.params['id'], req.body); res.json({ success: true }); });
export default eamRouter;
