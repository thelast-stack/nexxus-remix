/**
 * PROC — Procurement e fornecedores.
 *
 * Extrai o módulo de procurement do WMS como domínio autónomo.
 * O router actual (wmsProcurementRouter.ts) já existe e é usado pelo WMS.
 * Este serviço fornece uma camada de domínio que pode ser usada independentemente.
 *
 * Dono funcional: Direcção de Procurement
 * Migração: Fase 1 (extrair de WMS como domínio autónomo)
 */

export interface Supplier {
  id: string;
  name: string;
  taxId: string;
  email?: string;
  phone?: string;
  address?: string;
  category: string;
  status: 'ativo' | 'inativo' | 'bloqueado';
  rating?: number;
  createdAt: string;
}

export interface PurchaseOrder {
  id: string;
  orderNumber: string;
  supplierId: string;
  supplierName: string;
  items: Array<{
    itemId: string;
    description: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    totalPrice: number;
  }>;
  totalAmount: number;
  currency: 'AOA' | 'EUR' | 'USD';
  status: 'rascunho' | 'enviada' | 'confirmada' | 'recebida' | 'cancelada';
  requestedBy: string;
  approvedBy?: string;
  createdAt: string;
  expectedDate?: string;
  receivedDate?: string;
}

export interface PurchaseRequisition {
  id: string;
  requisitionNumber: string;
  requestedBy: string;
  department: string;
  items: Array<{
    description: string;
    quantity: number;
    unit: string;
    estimatedPrice?: number;
    notes?: string;
  }>;
  status: 'pendente' | 'aprovada' | 'rejeitada' | 'convertida';
  budgetCode?: string;
  createdAt: string;
  approvedBy?: string;
  approvedAt?: string;
  linkedPurchaseOrderId?: string;
}

/**
 * O procurement actual está integrado no wmsProcurementRouter.
 * Este serviço delega para o WMS durante a transição.
 * Na Fase 2, será extraído completamente.
 */
export const procurementService = {
  // Placeholder — na Fase 2, mover lógica de wmsProcurementRouter para aqui
  async getSuppliers(): Promise<Supplier[]> {
    // Delega para Firestore 'suppliers' (a ser criado se não existir)
    return [];
  },

  async getPurchaseOrders(): Promise<PurchaseOrder[]> {
    // Delega para Firestore 'purchase_orders' (a ser criado se não existir)
    return [];
  },
};

export default procurementService;
