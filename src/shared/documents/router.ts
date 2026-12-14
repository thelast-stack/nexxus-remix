/**
 * DMS — Express router para documentos.
 */
import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import { auditMiddleware } from '../audit/middleware';
import { documentService } from './service';
import type { DomainCode } from '../auth/permissions';

export const documentsRouter = Router();
documentsRouter.use(requireAuth);
const DOMAIN: DomainCode = 'DMS';

documentsRouter.get('/', requirePermission(DOMAIN, 'read'), (req, res) => {
  const { type, entityType, entityId } = req.query;
  let docs = documentService.getAll();
  if (type) docs = docs.filter((d) => d.type === type);
  if (entityType && entityId) docs = docs.filter((d) => d.linkedEntityType === entityType && d.linkedEntityId === entityId);
  res.json({ success: true, count: docs.length, documents: docs });
});

documentsRouter.get('/:id', requirePermission(DOMAIN, 'read'), (req, res) => {
  const d = documentService.getById(req.params['id']);
  if (!d) return res.status(404).json({ error: 'Documento não encontrado' });
  res.json({ success: true, document: d });
});

documentsRouter.post('/', requirePermission(DOMAIN, 'create'), auditMiddleware(DOMAIN, 'documents', 'create'), async (req, res) => {
  const doc = await documentService.create({ ...req.body, createdBy: req.user?.uid || 'unknown' });
  res.json({ success: true, document: doc });
});

documentsRouter.put('/:id', requirePermission(DOMAIN, 'update'), auditMiddleware(DOMAIN, 'documents', 'update'), async (req, res) => {
  const doc = await documentService.update(req.params['id'], req.body, req.user?.uid || 'unknown');
  if (!doc) return res.status(404).json({ error: 'Documento não encontrado' });
  res.json({ success: true, document: doc });
});

documentsRouter.delete('/:id', requirePermission(DOMAIN, 'delete'), auditMiddleware(DOMAIN, 'documents', 'delete'), async (req, res) => {
  await documentService.delete(req.params['id']);
  res.json({ success: true });
});

documentsRouter.post('/:id/sign', requirePermission(DOMAIN, 'update'), auditMiddleware(DOMAIN, 'documents', 'update'), async (req, res) => {
  const doc = await documentService.addSignature(req.params['id'], {
    userId: req.user?.uid || 'unknown',
    userName: req.user?.name || 'Utilizador',
    role: req.user?.role || 'viewer',
  });
  res.json({ success: true, document: doc });
});

export default documentsRouter;
