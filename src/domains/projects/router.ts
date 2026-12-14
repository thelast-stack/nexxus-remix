/** PROJECTS — Express router. */
import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import { auditMiddleware } from '../audit/middleware';
import { projectsService } from './service';
import type { DomainCode } from '../auth/permissions';

export const projectsRouter = Router();
projectsRouter.use(requireAuth);
const DOMAIN: DomainCode = 'PROJECTS';

projectsRouter.get('/', requirePermission(DOMAIN, 'read'), (req, res) => res.json({ success: true, count: projectsService.getAll().length, projects: projectsService.getAll() }));
projectsRouter.get('/stats', requirePermission(DOMAIN, 'read'), (req, res) => res.json({ success: true, stats: projectsService.getStats() }));
projectsRouter.get('/:id', requirePermission(DOMAIN, 'read'), (req, res) => { const p = projectsService.getById(req.params['id']); if (!p) return res.status(404).json({ error: 'Projecto não encontrado' }); res.json({ success: true, project: p }); });
projectsRouter.post('/', requirePermission(DOMAIN, 'create'), auditMiddleware(DOMAIN, 'projects', 'create'), async (req, res) => { const p = await projectsService.create(req.body); res.json({ success: true, project: p }); });
projectsRouter.put('/:id', requirePermission(DOMAIN, 'update'), auditMiddleware(DOMAIN, 'projects', 'update'), async (req, res) => { await projectsService.update(req.params['id'], req.body); res.json({ success: true }); });
export default projectsRouter;
