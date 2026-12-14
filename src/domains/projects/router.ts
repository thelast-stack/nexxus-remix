/** PROJECTS — Router. */
import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import { auditMiddleware } from '../audit/middleware';
import { projectsService } from './service';
export const projectsRouter = Router(); projectsRouter.use(requireAuth);
const D = 'PROJECTS' as const;
projectsRouter.get('/', requirePermission(D, 'read'), async (req, res) => res.json({ success: true, projects: await projectsService.getProjects() }));
projectsRouter.get('/:id', requirePermission(D, 'read'), async (req, res) => { const p = await projectsService.getProjectById(req.params['id']); if (!p) return res.status(404).json({ error: 'Projecto não encontrado' }); res.json({ success: true, project: p }); });
projectsRouter.post('/', requirePermission(D, 'create'), auditMiddleware(D, 'projects', 'create'), async (req, res) => res.json({ success: true, project: await projectsService.createProject(req.body) }));
projectsRouter.post('/:id/progress', requirePermission(D, 'update'), auditMiddleware(D, 'projects', 'update'), async (req, res) => res.json({ success: true, project: await projectsService.updateProgress(req.params['id'], req.body.percent) }));
projectsRouter.get('/:id/tasks', requirePermission(D, 'read'), async (req, res) => res.json({ success: true, tasks: await projectsService.getTasks(req.params['id']) }));
projectsRouter.post('/:id/tasks', requirePermission(D, 'create'), auditMiddleware(D, 'tasks', 'create'), async (req, res) => res.json({ success: true, task: await projectsService.createTask({ ...req.body, projectId: req.params['id'] }) }));
export default projectsRouter;
