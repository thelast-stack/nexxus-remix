/**
 * FLEET — Serviço de frota (facade).
 * Delega para fleetService legado.
 */
import { fleetService } from '../../services/fleetService';
import type { Vehicle, MaintenanceOrder } from '../../types';
import type { FleetStats } from './types';

export function getVehicles() { return fleetService.getVehicles(); }
export function getVehicleById(id: string) { return fleetService.getVehicleById(id); }
export function addVehicle(data: Partial<Vehicle>) { return fleetService.addVehicle(data); }
export function updateVehicle(id: string, patch: Partial<Vehicle>) { return fleetService.updateVehicle(id, patch); }
export function getMaintenanceOrders() { return fleetService.getMaintenanceOrders(); }
export function createCmmsWorkOrder(data: Parameters<typeof fleetService.createCmmsWorkOrder>[0]) {
  return fleetService.createCmmsWorkOrder(data);
}
export function resolveMaintenanceOrder(orderId: string, finalCost: number) {
  return fleetService.resolveMaintenanceOrder(orderId, finalCost);
}
export function submitPreTripChecklist(driverId: string, vehicleId: string, data: any) {
  return fleetService.submitPreTripChecklist(driverId, vehicleId, data);
}
export function getTires() { return fleetService.getTires(); }
export function getFuelRecords() { return fleetService.getFuelRecords(); }
export function addFuelRecord(data: Parameters<typeof fleetService.addFuelRecord>[0]) {
  return fleetService.addFuelRecord(data);
}

export async function getFleetStats(): Promise<FleetStats> {
  const vehicles = await getVehicles();
  const byType: Record<string, number> = {};
  let available = 0, inMaintenance = 0, onRoute = 0, totalOdometerKm = 0;

  for (const v of vehicles) {
    byType[v.type] = (byType[v.type] || 0) + 1;
    if (v.status === 'disponivel') available++;
    else if (v.status === 'manutencao') inMaintenance++;
    else if (v.status === 'em_rota') onRoute++;
    totalOdometerKm += v.currentOdometerKm || 0;
  }

  return { total: vehicles.length, available, inMaintenance, onRoute, byType, totalOdometerKm };
}
