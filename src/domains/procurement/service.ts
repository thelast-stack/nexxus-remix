/**
 * PROC — Serviço de Procurement.
 *
 * Extrai procurement do WMS como domínio autónomo.
 * Durante a transição, delega para o wmsProcurementRouter legado onde aplicável.
 */
import type { Supplier, PurchaseOrder, ProcStats } from './types';

// Placeholder — durante a transição, os dados vivem no WMS Postgres.
// Este serviço será ligado ao wmsProcurementRouter legado na Fase 2.

const suppliers: Supplier[] = [];
const purchaseOrders: PurchaseOrder[] = [];

export function getAllSuppliers(): Supplier[] {
  return [...suppliers];
}

export function getSupplierById(id: string): Supplier | undefined {
  return suppliers.find((s) => s.id === id);
}

export function getAllPurchaseOrders(): PurchaseOrder[] {
  return [...purchaseOrders];
}

export function getProcStats(): ProcStats {
  return {
    totalSuppliers: suppliers.length,
    activeSuppliers: suppliers.filter((s) => s.status === 'ativo').length,
    totalOpenPOs: purchaseOrders.filter((p) => p.status !== 'recebida' && p.status !== 'cancelada').length,
    totalPendingApproval: purchaseOrders.filter((p) => p.status === 'submetida').length,
    totalCommittedAoa: purchaseOrders
      .filter((p) => p.status === 'aprovada' || p.status === 'adjudicada' || p.status === 'em_transito')
      .reduce((sum, p) => sum + p.totalAoa, 0),
  };
}

export function createSupplier(data: Omit<Supplier, 'id' | 'code' | 'createdAt'>): Supplier {
  const supplier: Supplier = {
    ...data,
    id: `sup-${Date.now()}`,
    code: `FOR-${String(suppliers.length + 1).padStart(3, '0')}`,
    createdAt: new Date().toISOString(),
  };
  suppliers.push(supplier);
  return supplier;
}

export function createPurchaseOrder(data: Omit<PurchaseOrder, 'id' | 'poNumber' | 'createdAt' | 'status'>): PurchaseOrder {
  const po: PurchaseOrder = {
    ...data,
    id: `po-${Date.now()}`,
    poNumber: `PO-2026-${String(purchaseOrders.length + 1).padStart(4, '0')}`,
    status: 'rascunho',
    createdAt: new Date().toISOString(),
  };
  purchaseOrders.push(po);
  return po;
}
