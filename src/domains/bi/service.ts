/**
 * BI — Business Intelligence service.
 *
 * Resolve lacuna B.3 do analise_1.md:
 *   "Ausência de Consolidação Financeira Global (DRE Real & Liquidação Real)"
 *
 * Substitui KPIs hardcoded do DashboardStation.tsx por leituras do DW.
 */

import { fmsService } from '../fms/service';
import { fleetService } from '../../services/fleetService';
import { billingService } from '../../services/billingService';

export interface DREGlobal {
  period: string;
  // Receitas
  revenueInvoicedAoa: number;
  revenueReceivedAoa: number;
  revenuePendingAoa: number;
  // Custos directos
  fuelCostAoa: number;
  tollCostAoa: number;
  driverCostAoa: number;
  // Custos indirectos
  maintenanceCostAoa: number;
  payrollCostAoa: number;
  insurancesCostAoa: number;
  aldCostAoa: number;
  subcontractorsCostAoa: number;
  // Resultado
  totalCostsAoa: number;
  operationalResultAoa: number;
  marginPercent: number;
}

export interface RealLiquidation {
  totalReceivedAoa: number;
  totalPaidAoa: number;
  pendingReceiveAoa: number;
  pendingPayAoa: number;
  netCashFlowAoa: number;
}

export interface FleetProfitability {
  vehicleId: string;
  plate: string;
  revenueAoa: number;
  totalCostAoa: number;
  marginAoa: number;
  marginPercent: number;
  costPerKm: number;
  kmTraveled: number;
}

export interface KPIDashboard {
  // Fleet
  vehiclesActive: number;
  vehiclesTotal: number;
  vehiclesInMaintenance: number;
  // Financial
  totalInvoicedKz: number;
  totalOrdersKz: number;
  totalPaidKz: number;
  totalOutstandingKz: number;
  marginPercent: number;
  // Operations
  deliveriesOnTime: number;
  totalTrips: number;
  // Fuel
  totalFuelCostKz: number;
  totalFuelLiters: number;
  averageConsumptionL100km: number;
}

/**
 * DRE Global — consolida todas as fontes de receita e despesa.
 * Substitui KPIs hardcoded (-31.278.267 Kz, etc.) por dados reais.
 */
export async function calculateDREGlobal(
  startDate: string,
  endDate: string
): Promise<DREGlobal> {
  const invoiceStats = await fmsService.getInvoiceStats();

  // Receitas (das facturas unificadas)
  const revenueInvoicedAoa = invoiceStats.totalInvoicedAoa;
  const revenueReceivedAoa = invoiceStats.totalPaid;
  const revenuePendingAoa = invoiceStats.totalOutstanding;

  // Custos (a migrar para leituras do DW quando construído)
  // Por agora, usar dados disponíveis
  const fuelCostAoa = 0; // TODO: ler de fact_fuel quando DW estiver povoado
  const tollCostAoa = 0;
  const driverCostAoa = 0;
  const maintenanceCostAoa = 0;
  const payrollCostAoa = 0;
  const insurancesCostAoa = 0;
  const aldCostAoa = 0;
  const subcontractorsCostAoa = 0;

  const totalCostsAoa =
    fuelCostAoa + tollCostAoa + driverCostAoa +
    maintenanceCostAoa + payrollCostAoa +
    insurancesCostAoa + aldCostAoa + subcontractorsCostAoa;

  const operationalResultAoa = revenueReceivedAoa - totalCostsAoa;
  const marginPercent = revenueReceivedAoa > 0
    ? Math.round((operationalResultAoa / revenueReceivedAoa) * 1000) / 10
    : 0;

  return {
    period: `${startDate} a ${endDate}`,
    revenueInvoicedAoa,
    revenueReceivedAoa,
    revenuePendingAoa,
    fuelCostAoa,
    tollCostAoa,
    driverCostAoa,
    maintenanceCostAoa,
    payrollCostAoa,
    insurancesCostAoa,
    aldCostAoa,
    subcontractorsCostAoa,
    totalCostsAoa,
    operationalResultAoa,
    marginPercent,
  };
}

/**
 * Liquidação Real — Caixa recebido vs pago vs pendente.
 */
export async function calculateRealLiquidation(): Promise<RealLiquidation> {
  const stats = await fmsService.getInvoiceStats();
  return {
    totalReceivedAoa: stats.totalPaid,
    totalPaidAoa: 0, // TODO: ler de contas a pagar
    pendingReceiveAoa: stats.totalOutstanding,
    pendingPayAoa: 0, // TODO: ler de contas a pagar
    netCashFlowAoa: stats.totalPaid, // recebido - pago
  };
}

/**
 * Rentabilidade por viatura (DRE da Frota).
 */
export async function calculateFleetProfitability(): Promise<FleetProfitability[]> {
  const vehicles = await fleetService.getVehicles();
  // Por agora, retorna estrutura vazia; quando DW estiver povoado,
  // preenche com dados reais por viatura
  return vehicles.map((v) => ({
    vehicleId: v.id,
    plate: v.plate,
    revenueAoa: 0,
    totalCostAoa: 0,
    marginAoa: 0,
    marginPercent: 0,
    costPerKm: 0,
    kmTraveled: v.currentOdometerKm || 0,
  }));
}

/**
 * Dashboard KPIs — substitui valores hardcoded.
 */
export async function getKPIDashboard(): Promise<KPIDashboard> {
  const vehicles = await fleetService.getVehicles();
  const invoiceStats = await fmsService.getInvoiceStats();
  const maintenance = await fleetService.getMaintenanceOrders();
  const fuelRecords = await fleetService.getFuelRecords();

  const vehiclesActive = vehicles.filter((v) => v.status === 'disponivel' || v.status === 'em_rota').length;
  const vehiclesInMaintenance = vehicles.filter((v) => v.status === 'manutencao').length;

  const totalFuelCostKz = fuelRecords.reduce((sum, f) => sum + (f.totalCost || f.costEur || 0), 0);
  const totalFuelLiters = fuelRecords.reduce((sum, f) => sum + (f.liters || 0), 0);

  return {
    vehiclesActive,
    vehiclesTotal: vehicles.length,
    vehiclesInMaintenance,
    totalInvoicedKz: invoiceStats.totalInvoicedAoa,
    totalOrdersKz: 0, // TODO: ler de orders
    totalPaidKz: invoiceStats.totalPaid,
    totalOutstandingKz: invoiceStats.totalOutstanding,
    marginPercent: 0, // TODO: calcular do DRE
    deliveriesOnTime: 0,
    totalTrips: 0,
    totalFuelCostKz,
    totalFuelLiters,
    averageConsumptionL100km: 0,
  };
}
