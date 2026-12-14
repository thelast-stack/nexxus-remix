/** EAM — Router. */
import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import { auditMiddleware } from '../audit/middleware';
import { eamService } from './service';
export const eamRouter = Router(); eamRouter.use(requireAuth);
const D = 'EAM' as const;
eamRouter.get('/', requirePermission(D, 'read'), async (req, res) => res.json({ success: true, assets: await eamService.getAssets() }));
eamRouter.get('/:id', requirePermission(D, 'read'), async (req, res) => { const a = await eamService.getAssetById(req.params['id']); if (!a) return res.status(404).json({ error: 'Activo não encontrado' }); res.json({ success: true, asset: a }); });
eamRouter.post('/', requirePermission(D, 'create'), auditMiddleware(D, 'assets', 'create'), async (req, res) => res.json({ success: true, asset: await eamService.createAsset(req.body) }));
eamRouter.put('/:id', requirePermission(D, 'update'), auditMiddleware(D, 'assets', 'update'), async (req, res) => res.json({ success: true, asset: await eamService.updateAsset(req.params['id'], req.body) }));
eamRouter.post('/:id/depreciate', requirePermission(D, 'update'), auditMiddleware(D, 'assets', 'update'), async (req, res) => res.json({ success: true, asset: await eamService.depreciate(req.params['id'], req.body.amount) }));
export default eamRouter;
