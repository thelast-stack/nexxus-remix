/**
 * FLEET — Tipos do domínio de Frota.
 * Re-exporta tipos do types/index.ts legado.
 */
export type { Vehicle, MaintenanceOrder, TireRecord, PreTripChecklist } from '../../types';

export interface FleetStats {
  total: number;
  available: number;
  inMaintenance: number;
  onRoute: number;
  byType: Record<string, number>;
  totalOdometerKm: number;
}
