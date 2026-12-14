/**
 * FLEET — Express router para frota.
 */
import { Router } from 'express';
import { requireAuth, requirePermission } from '../auth/middleware';
import { auditMiddleware } from '../audit/middleware';
import * as fleetSvc from './service';
import type { DomainCode } from '../auth/permissions';

export const fleetRouter = Router();
fleetRouter.use(requireAuth);
const DOMAIN: DomainCode = 'FLEET';

fleetRouter.get('/', requirePermission(DOMAIN, 'read'), async (req, res) => {
  const vehicles = await fleetSvc.getVehicles();
  res.json({ success: true, count: vehicles.length, vehicles });
});

fleetRouter.get('/stats', requirePermission(DOMAIN, 'read'), async (req, res) => {
  const stats = await fleetSvc.getFleetStats();
  res.json({ success: true, stats });
});

fleetRouter.get('/:id', requirePermission(DOMAIN, 'read'), async (req, res) => {
  const v = await fleetSvc.getVehicleById(req.params['id']);
  if (!v) return res.status(404).json({ error: 'Viatura não encontrada' });
  res.json({ success: true, vehicle: v });
});

fleetRouter.post('/', requirePermission(DOMAIN, 'create'), auditMiddleware(DOMAIN, 'vehicles', 'create'), async (req, res) => {
  const v = await fleetSvc.addVehicle(req.body);
  res.json({ success: true, vehicle: v });
});

fleetRouter.put('/:id', requirePermission(DOMAIN, 'update'), auditMiddleware(DOMAIN, 'vehicles', 'update'), async (req, res) => {
  const v = await fleetSvc.updateVehicle(req.params['id'], req.body);
  res.json({ success: true, vehicle: v });
});

fleetRouter.get('/maintenance/orders', requirePermission(DOMAIN, 'read'), async (req, res) => {
  const orders = await fleetSvc.getMaintenanceOrders();
  res.json({ success: true, count: orders.length, orders });
});

fleetRouter.post('/maintenance/work-order', requirePermission(DOMAIN, 'create'), auditMiddleware(DOMAIN, 'work_orders', 'create'), async (req, res) => {
  const order = await fleetSvc.createCmmsWorkOrder(req.body);
  res.json({ success: true, order });
});

fleetRouter.post('/maintenance/:id/resolve', requirePermission(DOMAIN, 'approve'), auditMiddleware(DOMAIN, 'work_orders', 'update'), async (req, res) => {
  const order = await fleetSvc.resolveMaintenanceOrder(req.params['id'], req.body.finalCost);
  res.json({ success: true, order });
});

fleetRouter.post('/checklist', requirePermission(DOMAIN, 'update'), auditMiddleware(DOMAIN, 'checklists', 'create'), async (req, res) => {
  const { driverId, vehicleId, ...data } = req.body;
  const result = await fleetSvc.submitPreTripChecklist(driverId, vehicleId, data);
  res.json({ success: true, ...result });
});

fleetRouter.post('/fuel', requirePermission(DOMAIN, 'create'), auditMiddleware(DOMAIN, 'fuel_records', 'create'), async (req, res) => {
  const record = await fleetSvc.addFuelRecord(req.body);
  res.json({ success: true, record });
});

export default fleetRouter;
