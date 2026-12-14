/**
 * PROC — Express router para procurement.
 *
 * Durante a Fase 1, os endpoints reais de procurement continuam no
 * wmsProcurementRouter (montado em /api/wms/procurement).
 * Este router fornece endpoints de alto nível que serão activados
 * quando o procurement for completamente extraído na Fase 2.
 */

import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import { procurementService } from './service';

export const procurementRouter = Router();
procurementRouter.use(requireAuth);

const DOMAIN = 'PROC' as const;

procurementRouter.get('/suppliers', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const suppliers = await procurementService.getSuppliers();
    res.json({ success: true, count: suppliers.length, suppliers });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

procurementRouter.get('/purchase-orders', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const orders = await procurementService.getPurchaseOrders();
    res.json({ success: true, count: orders.length, orders });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default procurementRouter;
