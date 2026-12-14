/**
 * FMS — Serviço unificado de facturação.
 *
 * Facade que apresenta uma fonte única de verdade para facturas, lendo
 * de ambas as colecções legadas (invoices + agtInvoices) durante a
 * transição da Fase 1. Quando a migração estiver completa, lê apenas
 * da colecção unificada / tabela Postgres.
 *
 * Escritas continuam a delegar para os serviços legados (billingService
 * e agtBillingService) para não quebrar a UI existente. A unificação
 * de escrita será feita na Fase 2.
 */

import { billingService } from '../../services/billingService';
import { agtBillingService } from '../../services/agtBillingService';
import { db } from '../../services/storage';
import {
  type UnifiedInvoice,
  type UnifiedInvoiceType,
  fromLegacyInvoice,
  fromAgtInvoice,
} from './types';
import type { TransportOrder, AgtCustomer, AgtDocumentType, CurrencyCode, AgtInvoiceLine, AgtVatRateCategory } from '../../types';

/**
 * Lê todas as facturas de ambas as fontes legadas e devuelve-as unificadas.
 *
 * Desduplicação: se um Invoice legado tem `agtInvoiceId` que corresponde
 * a um AgtInvoice, apenas o AgtInvoice (mais rico) é devolvido.
 */
export async function getAllInvoices(): Promise<UnifiedInvoice[]> {
  // 1. Ler facturas legadas (Firestore 'invoices')
  const legacyInvoices = await db.getInvoices();
  const legacySet = new Map<string, UnifiedInvoice>();
  for (const inv of legacyInvoices) {
    const unified = fromLegacyInvoice(inv);
    legacySet.set(inv.id, unified);
  }

  // 2. Ler facturas AGT (memória + Firestore 'agtInvoices')
  const agtInvoices = agtBillingService.getInvoices();
  const agtSet = new Map<string, UnifiedInvoice>();
  for (const agt of agtInvoices) {
    const unified = fromAgtInvoice(agt);
    agtSet.set(agt.id, unified);
  }

  // 3. Desduplicação: remover legacy invoices que já têm AGT correspondente
  const result: UnifiedInvoice[] = [];
  const linkedAgtIds = new Set<string>();

  for (const legacy of legacySet.values()) {
    if (legacy.agtInvoiceId && agtSet.has(legacy.agtInvoiceId)) {
      // Já tem AGT correspondente — o AGT é mais rico, saltar o legacy
      linkedAgtIds.add(legacy.agtInvoiceId);
    } else {
      result.push(legacy);
    }
  }

  for (const agt of agtSet.values()) {
    result.push(agt);
  }

  // Ordenar por data de emissão (desc)
  result.sort(
    (a, b) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime()
  );

  return result;
}

/**
 * Devolve uma factura por ID (procura em ambas as fontes).
 */
export async function getInvoiceById(id: string): Promise<UnifiedInvoice | null> {
  // Tentar AGT primeiro (mais rico)
  const agt = agtBillingService.getInvoices().find((i) => i.id === id);
  if (agt) return fromAgtInvoice(agt);

  // Tentar legacy
  const legacyInvoices = await db.getInvoices();
  const legacy = legacyInvoices.find((i) => i.id === id);
  if (legacy) return fromLegacyInvoice(legacy);

  return null;
}

/**
 * Filtra por tipo.
 */
export async function getInvoicesByType(type: UnifiedInvoiceType): Promise<UnifiedInvoice[]> {
  const all = await getAllInvoices();
  return all.filter((i) => i.type === type);
}

/**
 * Filtra por estado de pagamento.
 */
export async function getInvoicesByStatus(status: UnifiedInvoice['status']): Promise<UnifiedInvoice[]> {
  const all = await getAllInvoices();
  return all.filter((i) => i.status === status);
}

/**
 * Estatísticas para Dashboard (substitui leitura directa de 'invoices').
 */
export async function getInvoiceStats(): Promise<{
  total: number;
  byType: Record<string, number>;
  byStatus: Record<string, number>;
  totalPaid: number;
  totalOutstanding: number;
  totalInvoicedAoa: number;
}> {
  const all = await getAllInvoices();
  const byType: Record<string, number> = {};
  const byStatus: Record<string, number> = {};
  let totalPaid = 0;
  let totalOutstanding = 0;
  let totalInvoicedAoa = 0;

  for (const inv of all) {
    byType[inv.type] = (byType[inv.type] || 0) + 1;
    byStatus[inv.status] = (byStatus[inv.status] || 0) + 1;

    const amount = inv.finalPayableAoa || inv.total || 0;
    totalInvoicedAoa += amount;

    if (inv.status === 'PAGO') {
      totalPaid += amount;
    } else if (inv.status === 'EM_ABERTO' || inv.status === 'PARCIAL' || inv.status === 'PENDENTE') {
      const paid = inv.paidAmountAoa || 0;
      totalOutstanding += amount - paid;
    }
  }

  return {
    total: all.length,
    byType,
    byStatus,
    totalPaid: Math.round(totalPaid),
    totalOutstanding: Math.round(totalOutstanding),
    totalInvoicedAoa: Math.round(totalInvoicedAoa),
  };
}

// ===================================================================
// Escritas — delegam para serviços legados (não quebrar UI existente)
// ===================================================================

/**
 * Gera uma Proforma (delega para billingService legado).
 */
export async function generateProforma(order: TransportOrder) {
  return billingService.generateProforma(order);
}

/**
 * Converte Proforma em Factura Final AGT (delega para billingService legado,
 * que por sua vez chama agtBillingService).
 */
export async function convertToFinalTaxInvoice(invoiceId: string) {
  return billingService.convertToFinalTaxInvoice(invoiceId);
}

/**
 * Emite factura AGT agrupada (delega para agtBillingService legado).
 */
export async function issueGroupedInvoice(params: {
  orders: TransportOrder[];
  customer: AgtCustomer;
  documentType?: AgtDocumentType;
  vatCategory?: AgtVatRateCategory;
  customManualNumber?: string;
}) {
  return agtBillingService.issueGroupedInvoice(params);
}

/**
 * Regista pagamento (delega para agtBillingService legado).
 */
export async function registerInvoicePayment(
  invoiceId: string,
  amountAoa: number,
  bankRef: string
) {
  return agtBillingService.registerInvoicePayment(invoiceId, amountAoa, bankRef);
}

/**
 * Reconcilia com GPS (delega para billingService legado).
 */
export async function reconcileInvoiceWithGps(
  invoiceId: string,
  realFuelLitersBurned: number,
  fuelPricePerLiter?: number
) {
  return billingService.reconcileInvoiceWithGps(invoiceId, realFuelLitersBurned, fuelPricePerLiter);
}

/**
 * Exporta SAF-T AO XML (delega para agtBillingService legado).
 */
export function generateSaftAoXml(): string {
  return agtBillingService.generateSaftAoXml();
}
