/**
 * FMS — Schema Drizzle para facturação unificada.
 *
 * Esta tabela Postgres será a fonte oficial definitiva para facturas.
 * Durante a Fase 1, as facturas vivem ainda em Firestore (duas colecções
 * legadas). O script scripts/migrateInvoices.ts copia-as para uma
 * colecção Firestore 'invoices_unified' e, quando pronto, para esta
 * tabela Postgres via Drizzle migration.
 */

import {
  pgTable,
  uuid,
  varchar,
  text,
  numeric,
  timestamp,
  jsonb,
  boolean,
  index,
} from 'drizzle-orm/pg-core';

export const invoices = pgTable(
  'invoices',
  {
    id: uuid('id').primaryKey().defaultRandom(),

    // Classificação
    type: varchar('type', { length: 32 }).notNull(), // PROFORMA | INVOICE_AGT | CREDIT_NOTE | ...
    documentType: varchar('document_type', { length: 8 }), // FT | FR | NC | ND | AF
    status: varchar('status', { length: 32 }).notNull(), // PENDENTE | EM_ABERTO | PARCIAL | PAGO | ...

    // Numeração
    invoiceNumber: varchar('invoice_number', { length: 128 }).notNull(),
    documentNumber: varchar('document_number', { length: 128 }),
    series: varchar('series', { length: 32 }),

    // Cliente
    orderId: varchar('order_id', { length: 128 }),
    clientName: varchar('client_name', { length: 256 }).notNull(),
    clientTaxId: varchar('client_tax_id', { length: 32 }).notNull(),
    customer: jsonb('customer'), // AgtCustomer completo

    // Valores (simples)
    subtotal: numeric('subtotal', { precision: 14, scale: 2 }).notNull(),
    taxVatRate: numeric('tax_vat_rate', { precision: 5, scale: 2 }).notNull(),
    taxVatAmount: numeric('tax_vat_amount', { precision: 14, scale: 2 }).notNull(),
    total: numeric('total', { precision: 14, scale: 2 }).notNull(),

    // Valores (AGT detalhado)
    grossTotal: numeric('gross_total', { precision: 14, scale: 2 }),
    discountTotal: numeric('discount_total', { precision: 14, scale: 2 }),
    taxTotal: numeric('tax_total', { precision: 14, scale: 2 }),
    netTotal: numeric('net_total', { precision: 14, scale: 2 }),
    withholdingTaxRate: numeric('withholding_tax_rate', { precision: 5, scale: 2 }),
    withholdingTaxAmount: numeric('withholding_tax_amount', { precision: 14, scale: 2 }),
    vatWithholdingRate: numeric('vat_withholding_rate', { precision: 5, scale: 2 }),
    vatWithholdingAmount: numeric('vat_withholding_amount', { precision: 14, scale: 2 }),
    finalPayableAmount: numeric('final_payable_amount', { precision: 14, scale: 2 }),

    // Multi-moeda
    currency: varchar('currency', { length: 8 }).notNull().default('AOA'),
    exchangeRateBna: numeric('exchange_rate_bna', { precision: 10, scale: 4 }),
    totalGrossAoa: numeric('total_gross_aoa', { precision: 14, scale: 2 }),
    totalVatAoa: numeric('total_vat_aoa', { precision: 14, scale: 2 }),
    totalNetAoa: numeric('total_net_aoa', { precision: 14, scale: 2 }),
    finalPayableAoa: numeric('final_payable_aoa', { precision: 14, scale: 2 }),

    // Conformidade AGT
    hash: text('hash'),
    previousDocumentHash: text('previous_document_hash'),
    hashControl: varchar('hash_control', { length: 8 }),
    agtValidationCode: varchar('agt_validation_code', { length: 64 }),
    agtSubmissionDate: timestamp('agt_submission_date', { withTimezone: true }),
    submissionStatus: varchar('submission_status', { length: 32 }),
    isContingency: boolean('is_contingency'),
    contingencyReason: text('contingency_reason'),
    agtQrCodeString: text('agt_qr_code_string'),

    // Linhas e impostos
    lines: jsonb('lines'), // AgtInvoiceLine[]
    taxSummary: jsonb('tax_summary'), // AgtTaxSummary[]

    // Pagamento
    paymentStatus: varchar('payment_status', { length: 32 }),
    paidAmountAoa: numeric('paid_amount_aoa', { precision: 14, scale: 2 }),
    paidAt: timestamp('paid_at', { withTimezone: true }),
    paymentBankRef: varchar('payment_bank_ref', { length: 128 }),
    dueDate: varchar('due_date', { length: 16 }),

    // Reconciliação GPS
    fuelCostDetectedGps: numeric('fuel_cost_detected_gps', { precision: 14, scale: 2 }),
    realizedMarginPercent: numeric('realized_margin_percent', { precision: 6, scale: 2 }),

    // Merge
    mergeRole: varchar('merge_role', { length: 32 }),
    parentInvoiceId: uuid('parent_invoice_id'),
    childInvoiceIds: jsonb('child_invoice_ids'), // string[]

    // Metadados
    issuedAt: timestamp('issued_at', { withTimezone: true }).notNull(),
    systemEntryDate: timestamp('system_entry_date', { withTimezone: true }),
    invoiceDate: varchar('invoice_date', { length: 16 }),
    linkedOrderIds: jsonb('linked_order_ids'), // string[]

    // Migração
    sourceCollection: varchar('source_collection', { length: 32 }),
    migratedAt: timestamp('migrated_at', { withTimezone: true }),
  },
  (table) => ({
    typeIdx: index('invoices_type_idx').on(table.type),
    statusIdx: index('invoices_status_idx').on(table.status),
    clientIdx: index('invoices_client_tax_id_idx').on(table.clientTaxId),
    docNumberIdx: index('invoices_document_number_idx').on(table.documentNumber),
    issuedIdx: index('invoices_issued_at_idx').on(table.issuedAt),
    orderIdx: index('invoices_order_id_idx').on(table.orderId),
  })
);

export type InvoiceRecord = typeof invoices.$inferSelect;
export type NewInvoiceRecord = typeof invoices.$inferInsert;
