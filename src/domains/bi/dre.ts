/**
 * BI — DRE Global (Demonstração do Resultado do Exercício).
 * Mapa Mestre §B.3 — motor consolidado de todas as fontes.
 *
 * Fontes consolidadas:
 *   Receitas: facturas AGT emitidas (FMS)
 *   Combustível: abastecimentos (FUEL + TMS)
 *   Circulação: despesas de estrada (cashAdvance + circulationExpense)
 *   Oficina: ordens de trabalho concluídas (CMMS)
 *   Fornecedores: contas a pagar (PROC + FMS)
 *   Subcontratados: pagamentos liberados (subcontractorService)
 *   Folha Salarial: processamento RH (HRMS)
 *   ALD/Seguros: frota (FLEET + INS)
 */
import { agtBillingService } from '../../services/agtBillingService';
import { circulationExpenseService } from '../../services/circulationExpenseService';
import { supplierPayablesService } from '../../services/supplierPayablesService';
import { subcontractorService } from '../../services/subcontractorService';
import { fleetService } from '../../services/fleetService';
import { db } from '../../services/storage';

export interface DRECategory {
  code: string;
  label: string;
  amountAoa: number;
  items?: Array<{ description: string; amountAoa: number; source: string }>;
}

export interface DREResult {
  period: { from: string; to: string };
  revenue: DRECategory[];
  totalRevenue: number;
  directCosts: DRECategory[];
  totalDirectCosts: number;
  grossProfit: number;
  grossMarginPercent: number;
  operatingExpenses: DRECategory[];
  totalOperatingExpenses: number;
  operatingResult: number;
  operatingMarginPercent: number;
}

/**
 * Calcula o DRE Global consolidando todas as fontes.
 */
export async function calculateDRE(from: Date, to: Date): Promise<DREResult> {
  // Receitas: facturas AGT pagas no período
  const agtInvoices = agtBillingService.getInvoices().filter((inv) => {
    const paidDate = inv.paidAt ? new Date(inv.paidAt) : null;
    return paidDate && paidDate >= from && paidDate <= to && inv.paymentStatus === 'PAGO';
  });
  const totalRevenueAoa = agtInvoices.reduce((sum, inv) => sum + (inv.finalPayableAoa || inv.netTotal || 0), 0);

  const revenue: DRECategory[] = [{
    code: 'REV_AGT', label: 'Receitas facturadas AGT', amountAoa: totalRevenueAoa,
    items: agtInvoices.map((inv) => ({ description: `${inv.documentNumber} — ${inv.customer.name}`, amountAoa: inv.finalPayableAoa || inv.netTotal || 0, source: 'agtInvoices' })),
  }];

  // Custos directos
  // Combustível
  const fuelRecords = await fleetService.getFuelRecords();
  const periodFuel = fuelRecords.filter((f) => { const d = new Date(f.date); return d >= from && d <= to; });
  const totalFuel = periodFuel.reduce((sum, f) => sum + (f.totalCost || f.costEur || 0), 0);

  // Despesas de circulação
  const circExpenses = circulationExpenseService.getAll().filter((e) => { const d = new Date(e.date); return d >= from && d <= to; });
  const totalCirc = circExpenses.reduce((sum, e) => sum + e.amountAoa, 0);

  // Oficina — ordens de trabalho concluídas
  const maintenanceOrders = await fleetService.getMaintenanceOrders();
  const periodMaint = maintenanceOrders.filter((o) => { const d = o.resolvedAt ? new Date(o.resolvedAt) : null; return d && d >= from && d <= to && o.status === 'CONCLUIDA'; });
  const totalMaint = periodMaint.reduce((sum, o) => sum + (o.realCost || o.actualCost || o.estimatedCost || 0), 0);

  // Subcontratados liberados
  const subcontractors = subcontractorService.getAll?.() || [];
  const totalSubcontractors = 0; // placeholder

  const directCosts: DRECategory[] = [
    { code: 'COST_FUEL', label: 'Combustível', amountAoa: totalFuel, source: 'fuelRecords' },
    { code: 'COST_CIRC', label: 'Despesas de circulação', amountAoa: totalCirc, items: circExpenses.map((e) => ({ description: `${e.description}`, amountAoa: e.amountAoa, source: 'circulationExpenses' })) },
    { code: 'COST_MAINT', label: 'Oficina/CMMS', amountAoa: totalMaint, items: periodMaint.map((o) => ({ description: `${o.orderNumber || o.id} — ${o.vehicleId}`, amountAoa: o.realCost || o.actualCost || 0, source: 'maintenanceOrders' })) },
    { code: 'COST_SUBCON', label: 'Subcontratados', amountAoa: totalSubcontractors },
  ];
  const totalDirectCosts = directCosts.reduce((sum, c) => sum + c.amountAoa, 0);

  // Despesas operacionais
  // Fornecedores pagos
  const payables = supplierPayablesService.getAll?.() || [];
  const totalPayables = 0; // placeholder

  // Folha salarial (placeholder)
  const totalPayroll = 0;

  // ALD/Seguros (placeholder)
  const totalInsurance = 0;

  const operatingExpenses: DRECategory[] = [
    { code: 'OP_PAYABLES', label: 'Contas a pagar (fornecedores)', amountAoa: totalPayables },
    { code: 'OP_PAYROLL', label: 'Folha salarial + INSS patronal 8%', amountAoa: totalPayroll },
    { code: 'OP_INSURANCE', label: 'ALD / Seguros da frota', amountAoa: totalInsurance },
  ];
  const totalOperatingExpenses = operatingExpenses.reduce((sum, c) => sum + c.amountAoa, 0);

  const grossProfit = totalRevenueAoa - totalDirectCosts;
  const grossMarginPercent = totalRevenueAoa > 0 ? (grossProfit / totalRevenueAoa) * 100 : 0;
  const operatingResult = grossProfit - totalOperatingExpenses;
  const operatingMarginPercent = totalRevenueAoa > 0 ? (operatingResult / totalRevenueAoa) * 100 : 0;

  return {
    period: { from: from.toISOString(), to: to.toISOString() },
    revenue, totalRevenue: totalRevenueAoa,
    directCosts, totalDirectCosts,
    grossProfit, grossMarginPercent,
    operatingExpenses, totalOperatingExpenses,
    operatingResult, operatingMarginPercent,
  };
}

/**
 * Liquidação Real — Caixa efectivamente recebido vs pago vs pendente.
 */
export async function calculateRealLiquidation(from: Date, to: Date) {
  const agtInvoices = agtBillingService.getInvoices();

  const received = agtInvoices
    .filter((inv) => { const d = inv.paidAt ? new Date(inv.paidAt) : null; return d && d >= from && d <= to; })
    .reduce((sum, inv) => sum + (inv.paidAmountAoa || 0), 0);

  const pending = agtInvoices
    .filter((inv) => inv.paymentStatus !== 'PAGO')
    .reduce((sum, inv) => sum + ((inv.finalPayableAoa || 0) - (inv.paidAmountAoa || 0)), 0);

  const paid = 0; // pagamentos a fornecedores (placeholder)
  const payablesPending = 0;

  return {
    period: { from: from.toISOString(), to: to.toISOString() },
    cashReceived: received,
    cashPaid: paid,
    receivablesPending: pending,
    payablesPending,
    netCashFlow: received - paid,
  };
}
