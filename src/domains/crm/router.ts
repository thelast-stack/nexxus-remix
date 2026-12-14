/**
 * CRM — Express router para clientes.
 */
import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import { auditMiddleware } from '../audit/middleware';
import * as crmService from './service';
import type { DomainCode } from '../auth/permissions';

export const crmRouter = Router();
crmRouter.use(requireAuth);
const DOMAIN: DomainCode = 'CRM';

crmRouter.get('/', requirePermission(DOMAIN, 'read'), (req, res) => {
  const clients = req.query['q'] || req.query['segment'] || req.query['status']
    ? crmService.queryClients({
        search: req.query['q'] as string,
        segment: req.query['segment'] as string,
        status: req.query['status'] as string,
        province: req.query['province'] as string,
      })
    : crmService.getAllClients();
  res.json({ success: true, count: clients.length, clients });
});

crmRouter.get('/stats', requirePermission(DOMAIN, 'read'), (req, res) => {
  res.json({ success: true, stats: crmService.getClientStats() });
});

crmRouter.get('/:id', requirePermission(DOMAIN, 'read'), (req, res) => {
  const client = crmService.getClientById(req.params['id']);
  if (!client) return res.status(404).json({ error: 'Cliente não encontrado' });
  res.json({ success: true, client });
});

crmRouter.get('/tax/:taxId', requirePermission(DOMAIN, 'read'), (req, res) => {
  const client = crmService.getClientByTaxId(req.params['taxId']);
  if (!client) return res.status(404).json({ error: 'Cliente não encontrado' });
  res.json({ success: true, client });
});

crmRouter.post(
  '/',
  requirePermission(DOMAIN, 'create'),
  auditMiddleware(DOMAIN, 'clients', 'create'),
  async (req, res) => {
    try {
      const client = await crmService.createClient(req.body);
      res.json({ success: true, client });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
);

crmRouter.put(
  '/:id',
  requirePermission(DOMAIN, 'update'),
  auditMiddleware(DOMAIN, 'clients', 'update'),
  async (req, res) => {
    try {
      const client = await crmService.updateClient(req.params['id'], req.body);
      res.json({ success: true, client });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
);

crmRouter.delete(
  '/:id',
  requirePermission(DOMAIN, 'delete'),
  auditMiddleware(DOMAIN, 'clients', 'delete'),
  async (req, res) => {
    const ok = await crmService.deleteClient(req.params['id']);
    res.json({ success: ok });
  }
);

crmRouter.post(
  '/:id/toggle-status',
  requirePermission(DOMAIN, 'update'),
  auditMiddleware(DOMAIN, 'clients', 'update'),
  async (req, res) => {
    const client = await crmService.toggleClientStatus(req.params['id']);
    res.json({ success: true, client });
  }
);

export default crmRouter;
