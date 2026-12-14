/**
 * HRMS — Express router para pessoas unificadas.
 */

import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import { auditMiddleware } from '../audit/middleware';
import * as hrmsService from './service';

export const hrmsRouter = Router();
hrmsRouter.use(requireAuth);

const DOMAIN = 'HRMS' as const;

hrmsRouter.get('/', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const people = await hrmsService.getAllPeople();
    res.json({ success: true, count: people.length, people });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

hrmsRouter.get('/drivers', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const drivers = await hrmsService.getDrivers();
    res.json({ success: true, count: drivers.length, drivers });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

hrmsRouter.get('/employees', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const employees = await hrmsService.getEmployees();
    res.json({ success: true, count: employees.length, employees });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

hrmsRouter.get('/:id', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const person = await hrmsService.getPersonById(req.params['id']);
    if (!person) return res.status(404).json({ error: 'Pessoa não encontrada' });
    res.json({ success: true, person });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

hrmsRouter.post('/drivers', requirePermission(DOMAIN, 'create'), auditMiddleware(DOMAIN, 'people', 'create'), async (req, res) => {
  try {
    const driver = await hrmsService.registerDriver(req.body);
    res.json({ success: true, driver });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

hrmsRouter.get('/:id/compliance', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const compliance = await hrmsService.checkCompliance(req.params['id']);
    res.json({ success: true, compliance });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

hrmsRouter.post('/:id/rest', requirePermission(DOMAIN, 'update'), auditMiddleware(DOMAIN, 'people', 'update'), async (req, res) => {
  try {
    const { restHours } = req.body || {};
    const driver = await hrmsService.recordRestPeriod(req.params['id'], restHours);
    res.json({ success: true, driver });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default hrmsRouter;
