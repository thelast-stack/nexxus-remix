/**
 * FLEET — Serviço de frota.
 *
 * Migra fleetService.ts para o domínio FLEET.
 * Fonte: db.getVehicles() / db.getMaintenance() / db.getTires() / db.getFuelRecords().
 */

import { fleetService } from '../../services/fleetService';
import type { Vehicle, MaintenanceOrder, TireRecord, PreTripChecklist } from '../../types';

export { type Vehicle, type MaintenanceOrder, type TireRecord, type PreTripChecklist } from '../../types';

export async function getVehicles(): Promise<Vehicle[]> {
  return fleetService.getVehicles();
}

export async function getVehicleById(id: string): Promise<Vehicle | undefined> {
  return fleetService.getVehicleById(id);
}

export async function addVehicle(data: Partial<Vehicle>): Promise<Vehicle> {
  return fleetService.addVehicle(data);
}

export async function updateVehicle(id: string, patch: Partial<Vehicle>): Promise<Vehicle> {
  return fleetService.updateVehicle(id, patch);
}

export async function getMaintenanceOrders(): Promise<MaintenanceOrder[]> {
  return fleetService.getMaintenanceOrders();
}

export async function createCmmsWorkOrder(data: Parameters<typeof fleetService.createCmmsWorkOrder>[0]): Promise<MaintenanceOrder> {
  return fleetService.createCmmsWorkOrder(data);
}

export async function completeMaintenance(orderId: string, finalCost: number): Promise<MaintenanceOrder> {
  return fleetService.completeMaintenance(orderId, finalCost);
}

export async function submitPreTripChecklist(
  driverId: string,
  vehicleId: string,
  data: { tiresOk: boolean; brakesOk: boolean; lightsOk: boolean; fluidsOk: boolean; documentsOk: boolean; notes?: string }
) {
  return fleetService.submitPreTripChecklist(driverId, vehicleId, data);
}

export async function getTires(): Promise<TireRecord[]> {
  return fleetService.getTires();
}

export async function getFuelRecords() {
  return fleetService.getFuelRecords();
}

export async function addFuelRecord(data: Parameters<typeof fleetService.addFuelRecord>[0]) {
  return fleetService.addFuelRecord(data);
}
