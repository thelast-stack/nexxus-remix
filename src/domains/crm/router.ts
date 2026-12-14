/**
 * CRM — Express router para clientes.
 */

import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import { auditMiddleware } from '../audit/middleware';
import * as crmService from './service';

export const crmRouter = Router();
crmRouter.use(requireAuth);

const DOMAIN = 'CRM' as const;

crmRouter.get('/', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const clients = await crmService.getAllClients();
    res.json({ success: true, count: clients.length, clients });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

crmRouter.get('/:id', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const client = await crmService.getClientById(req.params['id']);
    if (!client) return res.status(404).json({ error: 'Cliente não encontrado' });
    res.json({ success: true, client });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

crmRouter.post('/', requirePermission(DOMAIN, 'create'), auditMiddleware(DOMAIN, 'clients', 'create'), async (req, res) => {
  try {
    const client = await crmService.createClient(req.body);
    res.json({ success: true, client });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

crmRouter.put('/:id', requirePermission(DOMAIN, 'update'), auditMiddleware(DOMAIN, 'clients', 'update'), async (req, res) => {
  try {
    const client = await crmService.updateClient(req.params['id'], req.body);
    res.json({ success: true, client });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

crmRouter.delete('/:id', requirePermission(DOMAIN, 'delete'), auditMiddleware(DOMAIN, 'clients', 'delete'), async (req, res) => {
  try {
    const ok = await crmService.deleteClient(req.params['id']);
    res.json({ success: ok });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

crmRouter.post('/:id/toggle-status', requirePermission(DOMAIN, 'update'), auditMiddleware(DOMAIN, 'clients', 'update'), async (req, res) => {
  try {
    const client = await crmService.toggleClientStatus(req.params['id']);
    res.json({ success: true, client });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default crmRouter;
