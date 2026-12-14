/**
 * FLEET — Express router para frota.
 */

import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import { auditMiddleware } from '../audit/middleware';
import * as fleetDomainService from './service';

export const fleetRouter = Router();
fleetRouter.use(requireAuth);

const DOMAIN = 'FLEET' as const;

fleetRouter.get('/vehicles', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const vehicles = await fleetDomainService.getVehicles();
    res.json({ success: true, count: vehicles.length, vehicles });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

fleetRouter.get('/vehicles/:id', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const vehicle = await fleetDomainService.getVehicleById(req.params['id']);
    if (!vehicle) return res.status(404).json({ error: 'Viatura não encontrada' });
    res.json({ success: true, vehicle });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

fleetRouter.post('/vehicles', requirePermission(DOMAIN, 'create'), auditMiddleware(DOMAIN, 'vehicles', 'create'), async (req, res) => {
  try {
    const vehicle = await fleetDomainService.addVehicle(req.body);
    res.json({ success: true, vehicle });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

fleetRouter.put('/vehicles/:id', requirePermission(DOMAIN, 'update'), auditMiddleware(DOMAIN, 'vehicles', 'update'), async (req, res) => {
  try {
    const vehicle = await fleetDomainService.updateVehicle(req.params['id'], req.body);
    res.json({ success: true, vehicle });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

fleetRouter.get('/maintenance', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const orders = await fleetDomainService.getMaintenanceOrders();
    res.json({ success: true, count: orders.length, orders });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

fleetRouter.post('/maintenance', requirePermission(DOMAIN, 'create'), auditMiddleware(DOMAIN, 'work_orders', 'create'), async (req, res) => {
  try {
    const order = await fleetDomainService.createCmmsWorkOrder(req.body);
    res.json({ success: true, order });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

fleetRouter.post('/maintenance/:id/complete', requirePermission(DOMAIN, 'approve'), auditMiddleware(DOMAIN, 'work_orders', 'update'), async (req, res) => {
  try {
    const { finalCost } = req.body || {};
    const order = await fleetDomainService.completeMaintenance(req.params['id'], finalCost);
    res.json({ success: true, order });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

fleetRouter.post('/checklist', requirePermission('TMS', 'create'), auditMiddleware(DOMAIN, 'checklists', 'create'), async (req, res) => {
  try {
    const { driverId, vehicleId, ...checklistData } = req.body || {};
    const result = await fleetDomainService.submitPreTripChecklist(driverId, vehicleId, checklistData);
    res.json({ success: true, ...result });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

fleetRouter.get('/tires', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const tires = await fleetDomainService.getTires();
    res.json({ success: true, count: tires.length, tires });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

fleetRouter.get('/fuel', requirePermission(DOMAIN, 'read'), async (req, res) => {
  try {
    const records = await fleetDomainService.getFuelRecords();
    res.json({ success: true, count: records.length, records });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

fleetRouter.post('/fuel', requirePermission(DOMAIN, 'create'), auditMiddleware(DOMAIN, 'fuel_records', 'create'), async (req, res) => {
  try {
    const record = await fleetDomainService.addFuelRecord(req.body);
    res.json({ success: true, record });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default fleetRouter;
