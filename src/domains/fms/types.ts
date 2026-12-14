/**
 * FMS — Tipos unificados de facturação.
 *
 * Resolve a lacuna A.1 do analise_1.md:
 *   "Facturação Paralela (invoices vs agtInvoices)"
 *
 * O UnifiedInvoice funde os campos do Invoice legado (billingService.ts,
 * colecção 'invoices') e do AgtInvoice (agtBillingService.ts, colecção
 * 'agtInvoices') numa única entidade com campo `type` discriminador.
 *
 * Durante a transição (Fase 1), o serviço unificado lê de ambas as
 * colecções legadas e apresenta-as como UnifiedInvoice. A migração
 * definitiva para uma única colecção 'invoices_unified' é feita pelo
 * script scripts/migrateInvoices.ts.
 */

// Re-export dos tipos AGT necessários (do types/index.ts legado)
import type {
  AgtCustomer,
  AgtDocumentType,
  AgtInvoiceLine,
  AgtTaxSummary,
  AgtVatRateCategory,
  CurrencyCode,
} from '../../types';

export {
  AgtCustomer,
  AgtDocumentType,
  AgtInvoiceLine,
  AgtTaxSummary,
  AgtVatRateCategory,
  CurrencyCode,
};

/**
 * Tipo discriminador do UnifiedInvoice.
 * Substitui os dois sistemas paralelos:
 *   - Legado: type = 'PROFORMA' | 'FATURA_FINAL'
 *   - AGT:    documentType = 'FT' | 'FR' | 'NC' | 'ND' | 'AF'
 */
export type UnifiedInvoiceType =
  | 'PROFORMA'           // Proforma (antes de pagamento)
  | 'INVOICE_AGT'        // Factura certificada AGT (FT)
  | 'CREDIT_NOTE'        // Nota de crédito (NC)
  | 'DEBIT_NOTE'         // Nota de débito (ND)
  | 'RECEIPT'            // Recibo (FR)
  | 'WAYBILL';           // Guia/Alvará (AF)

export type UnifiedInvoiceStatus =
  | 'PENDENTE'           // Proforma emitida, aguarda pagamento
  | 'EM_ABERTO'          // Factura AGT emitida, aguarda liquidação
  | 'PARCIAL'            // Pagamento parcial
  | 'PAGO'               // Liquidado
  | 'CONCILIADO'         // Reconciliado com GPS/custos reais
  | 'CANCELADO';         // Anulado

export type UnifiedPaymentStatus = 'EM_ABERTO' | 'PARCIAL' | 'PAGO';

export type MergeRole = 'INDEPENDENTE' | 'PAI' | 'FILHA';

/**
 * Factura unificada — fonte única de verdade para o domínio FMS.
 *
 * Campos marcados com "(AGT)" vêm do AgtInvoice legado.
 * Campos marcados com "(legado)" vêm do Invoice legado.
 * Campos marcados com "(novo)" são adicionados pela unificação.
 */
export interface UnifiedInvoice {
  id: string;

  // ========== Classificação ==========
  /** Tipo discriminador unificado. */
  type: UnifiedInvoiceType;
  /** Tipo de documento AGT (FT/FR/NC/ND/AF). Null para proforma. */
  documentType: AgtDocumentType | null;
  /** Estado do ciclo de vida. */
  status: UnifiedInvoiceStatus;

  // ========== Numeração ==========
  /** Número legado (ex.: "PRF NX2026/123"). */
  invoiceNumber: string;
  /** Número de documento AGT (ex.: "FT AGT26/45"). Null para proforma. */
  documentNumber: string | null;
  /** Série AGT (ex.: "AGT26"). */
  series: string | null;

  // ========== Cliente ==========
  /** ID da ordem associada (legado). */
  orderId?: string;
  /** IDs das ordens associadas (AGT — factura agrupada). */
  linkedOrderIds?: string[];
  clientName: string;
  clientTaxId: string;
  /** Cliente completo AGT (com endereço, regime IVA, etc.). */
  customer?: AgtCustomer;

  // ========== Valores (simples — legado) ==========
  subtotal: number;           // base tributável
  taxVatRate: number;         // taxa IVA %
  taxVatAmount: number;       // montante IVA
  total: number;              // total com IVA

  // ========== Valores (AGT — detalhado) ==========
  grossTotal?: number;           // bruto antes de descontos
  discountTotal?: number;        // descontos
  taxTotal?: number;             // total de impostos
  netTotal?: number;              // líquido a pagar
  withholdingTaxRate?: number;   // retenção na fonte % (6.5% serviços)
  withholdingTaxAmount?: number; // valor retido
  vatWithholdingRate?: number;   // cativação IVA % (50%/100%)
  vatWithholdingAmount?: number; // IVA cativado
  finalPayableAmount?: number;   // final a receber

  // ========== Multi-moeda ==========
  currency: CurrencyCode;
  exchangeRateBna?: number;
  totalGrossAoa?: number;
  totalVatAoa?: number;
  totalNetAoa?: number;
  finalPayableAoa?: number;

  // ========== Conformidade AGT ==========
  hash?: string;                  // hash completo
  previousDocumentHash?: string;  // hash do documento anterior (encadeamento)
  hashControl?: string;           // 4 chars de controlo
  hashAgt?: string;               // (legado) hashControl guardado no Invoice
  agtValidationCode?: string;     // código de validação AGT
  agtSubmissionDate?: string;    // data de submissão
  submissionStatus?: string;      // COMUNICADO_AGT | EM_CONTINGENCIA
  isContingency?: boolean;
  contingencyReason?: string;
  agtQrCodeString?: string;
  agtInvoiceId?: string;          // (legado) cross-ref para AgtInvoice
  agtDocumentNumber?: string;     // (legado) cross-ref

  // ========== Linhas e impostos (AGT) ==========
  lines?: AgtInvoiceLine[];
  taxSummary?: AgtTaxSummary[];

  // ========== Pagamento ==========
  paymentStatus?: UnifiedPaymentStatus;
  paidAmountAoa?: number;
  paidAt?: string;
  paymentBankRef?: string;
  dueDate?: string;

  // ========== Reconciliação GPS ==========
  fuelCostDetectedGps?: number;
  realizedMarginPercent?: number;

  // ========== Merge (PAI/FILHAS) ==========
  mergeRole?: MergeRole;
  parentInvoiceId?: string;
  childInvoiceIds?: string[];

  // ========== Metadados ==========
  issuedAt: string;
  systemEntryDate?: string;
  invoiceDate?: string;
  referencedDocumentNumber?: string;
  company?: unknown; // AgtCompanyProfile — omitido aqui para reduzir acoplamento

  // ========== Migração (novo) ==========
  /** Colecção de origem antes da unificação. */
  sourceCollection?: 'invoices' | 'agtInvoices' | 'unified';
  /** Data da migração para o formato unificado. */
  migratedAt?: string;
}

/**
 * Converte um Invoice legado (billingService) em UnifiedInvoice.
 */
export function fromLegacyInvoice(inv: {
  id: string;
  orderId?: string;
  invoiceNumber: string;
  clientName: string;
  clientTaxId: string;
  type: string;
  subtotal: number;
  taxVatRate: number;
  taxVatAmount: number;
  total: number;
  issuedAt: string;
  status: string;
  agtInvoiceId?: string;
  agtDocumentNumber?: string;
  hashAgt?: string;
  fuelCostDetectedGps?: number;
  realizedMarginPercent?: number;
}): UnifiedInvoice {
  const isFinal = inv.type === 'FATURA_FINAL' || inv.status === 'PAGO';
  return {
    id: inv.id,
    type: isFinal ? 'INVOICE_AGT' : 'PROFORMA',
    documentType: isFinal ? 'FT' : null,
    status: inv.status as UnifiedInvoiceStatus,
    invoiceNumber: inv.invoiceNumber,
    documentNumber: inv.agtDocumentNumber || null,
    series: null,
    orderId: inv.orderId,
    clientName: inv.clientName,
    clientTaxId: inv.clientTaxId,
    subtotal: inv.subtotal,
    taxVatRate: inv.taxVatRate,
    taxVatAmount: inv.taxVatAmount,
    total: inv.total,
    currency: 'AOA',
    hashAgt: inv.hashAgt,
    agtInvoiceId: inv.agtInvoiceId,
    agtDocumentNumber: inv.agtDocumentNumber,
    fuelCostDetectedGps: inv.fuelCostDetectedGps,
    realizedMarginPercent: inv.realizedMarginPercent,
    issuedAt: inv.issuedAt,
    paymentStatus: inv.status === 'PAGO' ? 'PAGO' : 'EM_ABERTO',
    sourceCollection: 'invoices',
  };
}

/**
 * Converte um AgtInvoice legado (agtBillingService) em UnifiedInvoice.
 */
export function fromAgtInvoice(agt: {
  id: string;
  documentType: AgtDocumentType;
  series: string;
  documentNumber: string;
  systemEntryDate: string;
  invoiceDate: string;
  currency: CurrencyCode;
  customer: AgtCustomer;
  lines: AgtInvoiceLine[];
  taxSummary: AgtTaxSummary[];
  grossTotal: number;
  discountTotal: number;
  taxTotal: number;
  netTotal: number;
  withholdingTaxRate: number;
  withholdingTaxAmount: number;
  vatWithholdingRate: number;
  vatWithholdingAmount: number;
  finalPayableAmount: number;
  totalGrossAoa?: number;
  totalVatAoa?: number;
  totalNetAoa?: number;
  finalPayableAoa?: number;
  hash: string;
  previousDocumentHash?: string;
  hashControl: string;
  submissionStatus?: string;
  agtValidationCode?: string;
  agtSubmissionDate?: string;
  isContingency?: boolean;
  contingencyReason?: string;
  agtQrCodeString?: string;
  paymentStatus?: string;
  paidAmountAoa?: number;
  paidAt?: string;
  paymentBankRef?: string;
  dueDate?: string;
  linkedOrderIds?: string[];
  mergeRole?: MergeRole;
  parentInvoiceId?: string;
  childInvoiceIds?: string[];
  referencedDocumentNumber?: string;
}): UnifiedInvoice {
  const typeMap: Record<AgtDocumentType, UnifiedInvoiceType> = {
    FT: 'INVOICE_AGT',
    FR: 'RECEIPT',
    NC: 'CREDIT_NOTE',
    ND: 'DEBIT_NOTE',
    AF: 'WAYBILL',
  };

  const statusMap: Record<string, UnifiedInvoiceStatus> = {
    PAGO: 'PAGO',
    PARCIAL: 'PARCIAL',
    EM_ABERTO: 'EM_ABERTO',
  };

  return {
    id: agt.id,
    type: typeMap[agt.documentType] || 'INVOICE_AGT',
    documentType: agt.documentType,
    status: statusMap[agt.paymentStatus || 'EM_ABERTO'] || 'EM_ABERTO',
    invoiceNumber: agt.documentNumber, // AGT não tem número legado separado
    documentNumber: agt.documentNumber,
    series: agt.series,
    linkedOrderIds: agt.linkedOrderIds,
    clientName: agt.customer.name,
    clientTaxId: agt.customer.taxRegistrationNumber,
    customer: agt.customer,
    subtotal: agt.grossTotal,
    taxVatRate: agt.taxTotal > 0 && agt.grossTotal > 0 ? (agt.taxTotal / agt.grossTotal) * 100 : 0,
    taxVatAmount: agt.taxTotal,
    total: agt.netTotal,
    grossTotal: agt.grossTotal,
    discountTotal: agt.discountTotal,
    taxTotal: agt.taxTotal,
    netTotal: agt.netTotal,
    withholdingTaxRate: agt.withholdingTaxRate,
    withholdingTaxAmount: agt.withholdingTaxAmount,
    vatWithholdingRate: agt.vatWithholdingRate,
    vatWithholdingAmount: agt.vatWithholdingAmount,
    finalPayableAmount: agt.finalPayableAmount,
    currency: agt.currency,
    totalGrossAoa: agt.totalGrossAoa,
    totalVatAoa: agt.totalVatAoa,
    totalNetAoa: agt.totalNetAoa,
    finalPayableAoa: agt.finalPayableAoa,
    hash: agt.hash,
    previousDocumentHash: agt.previousDocumentHash,
    hashControl: agt.hashControl,
    submissionStatus: agt.submissionStatus,
    agtValidationCode: agt.agtValidationCode,
    agtSubmissionDate: agt.agtSubmissionDate,
    isContingency: agt.isContingency,
    contingencyReason: agt.contingencyReason,
    agtQrCodeString: agt.agtQrCodeString,
    lines: agt.lines,
    taxSummary: agt.taxSummary,
    paymentStatus: (agt.paymentStatus as UnifiedPaymentStatus) || 'EM_ABERTO',
    paidAmountAoa: agt.paidAmountAoa,
    paidAt: agt.paidAt,
    paymentBankRef: agt.paymentBankRef,
    dueDate: agt.dueDate,
    mergeRole: agt.mergeRole,
    parentInvoiceId: agt.parentInvoiceId,
    childInvoiceIds: agt.childInvoiceIds,
    referencedDocumentNumber: agt.referencedDocumentNumber,
    issuedAt: agt.systemEntryDate,
    systemEntryDate: agt.systemEntryDate,
    invoiceDate: agt.invoiceDate,
    sourceCollection: 'agtInvoices',
  };
}
