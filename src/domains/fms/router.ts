/**
 * FMS — Express router para facturas unificadas.
 *
 * Endpoints com requireAuth + auditMiddleware.
 * Montar em server.ts via mountAuthedRouters (actualizar platform/serverIntegration.ts).
 *
 *   GET    /api/invoices           — listar todas (unificadas)
 *   GET    /api/invoices/stats     — estatísticas para Dashboard
 *   GET    /api/invoices/:id       — obter por ID
 *   GET    /api/invoices/type/:t   — filtrar por tipo
 *   GET    /api/invoices/status/:s — filtrar por estado
 *   POST   /api/invoices/proforma  — gerar proforma
 *   POST   /api/invoices/convert   — converter proforma em final AGT
 *   POST   /api/invoices/issue-grouped — emitir factura AGT agrupada
 *   POST   /api/invoices/payment   — registar pagamento
 *   POST   /api/invoices/reconcile — reconciliar com GPS
 *   GET    /api/invoices/saft-aot/xml — exportar SAF-T AO
 */

import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import { auditMiddleware } from '../audit/middleware';
import * as fmsService from './service';
import type { DomainCode } from '../auth/permissions';

export const fmsRouter = Router();
fmsRouter.use(requireAuth);

const DOMAIN: DomainCode = 'FMS';

// GET /api/invoices — listar todas
fmsRouter.get('/', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const invoices = await fmsService.getAllInvoices();
    res.json({ success: true, count: invoices.length, invoices });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Falha ao listar facturas' });
  }
});

// GET /api/invoices/stats — estatísticas para Dashboard
fmsRouter.get('/stats', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const stats = await fmsService.getInvoiceStats();
    res.json({ success: true, stats });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Falha ao obter estatísticas' });
  }
});

// GET /api/invoices/:id — obter por ID
fmsRouter.get('/:id', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const invoice = await fmsService.getInvoiceById(req.params['id']);
    if (!invoice) {
      return res.status(404).json({ error: 'Factura não encontrada' });
    }
    res.json({ success: true, invoice });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Falha ao obter factura' });
  }
});

// GET /api/invoices/type/:type — filtrar por tipo
fmsRouter.get('/type/:type', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const invoices = await fmsService.getInvoicesByType(req.params['type'] as any);
    res.json({ success: true, count: invoices.length, invoices });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Falha ao filtrar' });
  }
});

// GET /api/invoices/status/:status — filtrar por estado
fmsRouter.get('/status/:status', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const invoices = await fmsService.getInvoicesByStatus(req.params['status'] as any);
    res.json({ success: true, count: invoices.length, invoices });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/invoices/proforma — gerar proforma
fmsRouter.post(
  '/proforma',
  requirePermission(DOMAIN, 'create'),
  auditMiddleware(DOMAIN, 'invoices', 'create'),
  async (req, res) => {
    try {
      const { order } = req.body || {};
      if (!order) return res.status(400).json({ error: 'Order é obrigatório' });
      const invoice = await fmsService.generateProforma(order);
      res.json({ success: true, invoice });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
);

// POST /api/invoices/convert — converter proforma em final AGT
fmsRouter.post(
  '/convert',
  requirePermission(DOMAIN, 'approve'),
  auditMiddleware(DOMAIN, 'invoices', 'update'),
  async (req, res) => {
    try {
      const { invoiceId } = req.body || {};
      if (!invoiceId) return res.status(400).json({ error: 'invoiceId é obrigatório' });
      const result = await fmsService.convertToFinalTaxInvoice(invoiceId);
      res.json({ success: true, ...result });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
);

// POST /api/invoices/issue-grouped — emitir factura AGT agrupada
fmsRouter.post(
  '/issue-grouped',
  requirePermission(DOMAIN, 'create'),
  auditMiddleware(DOMAIN, 'invoices', 'create'),
  async (req, res) => {
    try {
      const { orders, customer, documentType, vatCategory, customManualNumber } = req.body || {};
      if (!orders || !customer) return res.status(400).json({ error: 'orders e customer são obrigatórios' });
      const invoice = await fmsService.issueGroupedInvoice({
        orders, customer, documentType, vatCategory, customManualNumber,
      });
      res.json({ success: true, invoice });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
);

// POST /api/invoices/payment — registar pagamento
fmsRouter.post(
  '/payment',
  requirePermission(DOMAIN, 'approve'),
  auditMiddleware(DOMAIN, 'invoices', 'update'),
  async (req, res) => {
    try {
      const { invoiceId, amountAoa, bankRef } = req.body || {};
      if (!invoiceId || !amountAoa) return res.status(400).json({ error: 'invoiceId e amountAoa são obrigatórios' });
      const result = await fmsService.registerInvoicePayment(invoiceId, amountAoa, bankRef || '');
      res.json({ success: true, ...result });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
);

// POST /api/invoices/reconcile — reconciliar com GPS
fmsRouter.post(
  '/reconcile',
  requirePermission(DOMAIN, 'update'),
  auditMiddleware(DOMAIN, 'invoices', 'update'),
  async (req, res) => {
    try {
      const { invoiceId, realFuelLitersBurned, fuelPricePerLiter } = req.body || {};
      if (!invoiceId || realFuelLitersBurned === undefined) {
        return res.status(400).json({ error: 'invoiceId e realFuelLitersBurned são obrigatórios' });
      }
      const invoice = await fmsService.reconcileInvoiceWithGps(invoiceId, realFuelLitersBurned, fuelPricePerLiter);
      res.json({ success: true, invoice });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
);

// GET /api/invoices/saft-ao/xml — exportar SAF-T AO
fmsRouter.get('/saft-ao/xml', requirePermission(DOMAIN, 'read'), (req, res) => {
  try {
    const xml = fmsService.generateSaftAoXml();
    res.setHeader('Content-Type', 'application/xml');
    res.setHeader('Content-Disposition', 'attachment; filename="saft-ao.xml"');
    res.send(xml);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default fmsRouter;
