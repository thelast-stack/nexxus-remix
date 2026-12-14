/**
 * PROC — Express router para Procurement.
 */
import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import { auditMiddleware } from '../audit/middleware';
import * as procService from './service';
import type { DomainCode } from '../auth/permissions';

export const procurementRouter = Router();
procurementRouter.use(requireAuth);
const DOMAIN: DomainCode = 'PROC';

procurementRouter.get('/suppliers', requirePermission(DOMAIN, 'read'), (req, res) => {
  res.json({ success: true, count: 0, suppliers: procService.getAllSuppliers() });
});

procurementRouter.get('/suppliers/:id', requirePermission(DOMAIN, 'read'), (req, res) => {
  const s = procService.getSupplierById(req.params['id']);
  if (!s) return res.status(404).json({ error: 'Fornecedor não encontrado' });
  res.json({ success: true, supplier: s });
});

procurementRouter.post('/suppliers', requirePermission(DOMAIN, 'create'), auditMiddleware(DOMAIN, 'suppliers', 'create'), (req, res) => {
  const s = procService.createSupplier(req.body);
  res.json({ success: true, supplier: s });
});

procurementRouter.get('/orders', requirePermission(DOMAIN, 'read'), (req, res) => {
  res.json({ success: true, count: 0, orders: procService.getAllPurchaseOrders() });
});

procurementRouter.post('/orders', requirePermission(DOMAIN, 'create'), auditMiddleware(DOMAIN, 'purchase_orders', 'create'), (req, res) => {
  const po = procService.createPurchaseOrder(req.body);
  res.json({ success: true, order: po });
});

procurementRouter.get('/stats', requirePermission(DOMAIN, 'read'), (req, res) => {
  res.json({ success: true, stats: procService.getProcStats() });
});

export default procurementRouter;
