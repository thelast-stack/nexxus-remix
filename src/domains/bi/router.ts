/**
 * BI — Express router para Business Intelligence.
 */

import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import * as biService from './service';

export const biRouter = Router();
biRouter.use(requireAuth);

const DOMAIN = 'BI' as const;

biRouter.get('/kpis', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const kpis = await biService.getKPIDashboard();
    res.json({ success: true, kpis });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

biRouter.get('/dre', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const startDate = (req.query.start as string) || new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
    const endDate = (req.query.end as string) || new Date().toISOString().slice(0, 10);
    const dre = await biService.calculateDREGlobal(startDate, endDate);
    res.json({ success: true, dre });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

biRouter.get('/liquidation', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const liquidation = await biService.calculateRealLiquidation();
    res.json({ success: true, liquidation });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

biRouter.get('/fleet-profitability', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const profitability = await biService.calculateFleetProfitability();
    res.json({ success: true, profitability });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default biRouter;
