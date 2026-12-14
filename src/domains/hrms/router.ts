/**
 * HRMS — Express router para pessoas unificadas.
 */

import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import { auditMiddleware } from '../audit/middleware';
import * as hrmsService from './service';
import type { DomainCode } from '../auth/permissions';

export const hrmsRouter = Router();
hrmsRouter.use(requireAuth);

const DOMAIN: DomainCode = 'HRMS';

hrmsRouter.get('/', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const people = await hrmsService.getAllPeople();
    res.json({ success: true, count: people.length, people });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

hrmsRouter.get('/stats', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const stats = await hrmsService.getPeopleStats();
    res.json({ success: true, stats });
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

hrmsRouter.get('/role/:role', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const people = await hrmsService.getPeopleByRole(req.params['role'] as any);
    res.json({ success: true, count: people.length, people });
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

hrmsRouter.post(
  '/register-driver',
  requirePermission(DOMAIN, 'create'),
  auditMiddleware(DOMAIN, 'people', 'create'),
  async (req, res) => {
    try {
      const driver = await hrmsService.registerDriver(req.body);
      res.json({ success: true, driver });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
);

hrmsRouter.post(
  '/register-employee',
  requirePermission(DOMAIN, 'create'),
  auditMiddleware(DOMAIN, 'people', 'create'),
  async (req, res) => {
    try {
      const emp = await hrmsService.registerEmployee(req.body);
      res.json({ success: true, employee: emp });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
);

export default hrmsRouter;
