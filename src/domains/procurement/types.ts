/**
 * PROC — Tipos do domínio Procurement.
 * Extrai procurement do WMS como domínio autónomo conforme Mapa Mestre.
 */

export type SupplierStatus = 'ativo' | 'inativo' | 'bloqueado' | 'em_avaliacao';

export interface Supplier {
  id: string;
  code: string;
  name: string;
  taxId?: string;
  email?: string;
  phone?: string;
  address?: string;
  contactPerson?: string;
  category?: string;
  rating?: number;
  status: SupplierStatus;
  createdAt: string;
  updatedAt?: string;
}

export type PurchaseOrderStatus = 'rascunho' | 'submetida' | 'aprovada' | 'adjudicada' | 'em_transito' | 'recebida' | 'cancelada';

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierId: string;
  supplierName?: string;
  requesterDepartment?: string;
  lines: Array<{
    itemId: string;
    description: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }>;
  totalAoa: number;
  status: PurchaseOrderStatus;
  approvedBy?: string;
  approvedAt?: string;
  expectedDeliveryDate?: string;
  createdAt: string;
}

export interface ProcStats {
  totalSuppliers: number;
  activeSuppliers: number;
  totalOpenPOs: number;
  totalPendingApproval: number;
  totalCommittedAoa: number;
}
