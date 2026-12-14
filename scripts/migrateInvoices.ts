/**
 * Script: migrar facturas de ambas as colecções legadas para unified.
 *
 * Resolve a lacuna A.1 do analise_1.md:
 *   "Facturação Paralela (invoices vs agtInvoices)"
 *
 * Lê:
 *   - Firestore 'invoices' (billingService legado)
 *   - Firestore 'agtInvoices' (agtBillingService legado)
 *
 * Escreve:
 *   - Firestore 'invoices_unified' (UnifiedInvoice com type discriminador)
 *
 * Desduplicação: se um Invoice legado tem agtInvoiceId que corresponde
 * a um AgtInvoice, apenas o AgtInvoice (mais rico) é migrado.
 *
 * Uso:
 *   bun run scripts/migrateInvoices.ts
 *
 * O script é idempotente: pode ser executado múltiplas vezes.
 */

import { getApps, initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const appName = 'nexxus-invoice-migration';
const app = getApps().find((a) => a.name === appName) ?? initializeApp(
  { projectId: firebaseConfig.projectId },
  appName
);
const db = getFirestore(app);

const UNIFIED_COLLECTION = 'invoices_unified';

interface LegacyInvoice {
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
}

interface AgtInvoice {
  id: string;
  documentType: string;
  series: string;
  documentNumber: string;
  systemEntryDate: string;
  invoiceDate: string;
  currency: string;
  customer: { name: string; taxRegistrationNumber: string; };
  grossTotal: number;
  taxTotal: number;
  netTotal: number;
  finalPayableAoa?: number;
  hash: string;
  hashControl: string;
  paymentStatus?: string;
}

async function readLegacyInvoices(): Promise<LegacyInvoice[]> {
  const snap = await db.collection('invoices').get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as LegacyInvoice);
}

async function readAgtInvoices(): Promise<AgtInvoice[]> {
  const snap = await db.collection('agtInvoices').get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as AgtInvoice);
}

function convertLegacy(inv: LegacyInvoice) {
  const isFinal = inv.type === 'FATURA_FINAL' || inv.status === 'PAGO';
  return {
    id: inv.id,
    type: isFinal ? 'INVOICE_AGT' : 'PROFORMA',
    documentType: isFinal ? 'FT' : null,
    status: inv.status,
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
    issuedAt: inv.issuedAt,
    paymentStatus: inv.status === 'PAGO' ? 'PAGO' : 'EM_ABERTO',
    sourceCollection: 'invoices',
    migratedAt: new Date().toISOString(),
  };
}

function convertAgt(agt: AgtInvoice) {
  const typeMap: Record<string, string> = {
    FT: 'INVOICE_AGT', FR: 'RECEIPT', NC: 'CREDIT_NOTE', ND: 'DEBIT_NOTE', AF: 'WAYBILL',
  };
  return {
    id: agt.id,
    type: typeMap[agt.documentType] || 'INVOICE_AGT',
    documentType: agt.documentType,
    status: agt.paymentStatus || 'EM_ABERTO',
    invoiceNumber: agt.documentNumber,
    documentNumber: agt.documentNumber,
    series: agt.series,
    clientName: agt.customer?.name || 'Desconhecido',
    clientTaxId: agt.customer?.taxRegistrationNumber || '999999999',
    subtotal: agt.grossTotal,
    taxVatRate: agt.grossTotal > 0 ? (agt.taxTotal / agt.grossTotal) * 100 : 0,
    taxVatAmount: agt.taxTotal,
    total: agt.netTotal,
    currency: agt.currency || 'AOA',
    finalPayableAoa: agt.finalPayableAoa,
    hash: agt.hash,
    hashControl: agt.hashControl,
    issuedAt: agt.systemEntryDate,
    systemEntryDate: agt.systemEntryDate,
    invoiceDate: agt.invoiceDate,
    paymentStatus: agt.paymentStatus || 'EM_ABERTO',
    sourceCollection: 'agtInvoices',
    migratedAt: new Date().toISOString(),
  };
}

async function main() {
  console.log('=== NEXXUS ERP — Migração de Facturas (A.1) ===');
  console.log('Fonte: Firestore "invoices" + "agtInvoices"');
  console.log('Destino: Firestore "invoices_unified"\n');

  const legacy = await readLegacyInvoices();
  const agt = await readAgtInvoices();

  console.log(`Lidas ${legacy.length} facturas legadas (invoices)`);
  console.log(`Lidas ${agt.length} facturas AGT (agtInvoices)`);

  // Desduplicação: legados com agtInvoiceId correspondente são saltados
  const agtIds = new Set(agt.map((a) => a.id));
  const legacyToMigrate = legacy.filter(
    (l) => !l.agtInvoiceId || !agtIds.has(l.agtInvoiceId)
  );
  const skipped = legacy.length - legacyToMigrate.length;

  console.log(`\nDesduplicação: ${skipped} facturas legadas já têm AGT correspondente (saltadas)`);
  console.log(`A migrar: ${legacyToMigrate.length} legadas + ${agt.length} AGT = ${legacyToMigrate.length + agt.length} total\n`);

  const batch = db.batch();
  let count = 0;

  for (const inv of legacyToMigrate) {
    const unified = convertLegacy(inv);
    batch.set(db.collection(UNIFIED_COLLECTION).doc(inv.id), unified, { merge: true });
    count++;
  }

  for (const inv of agt) {
    const unified = convertAgt(inv);
    batch.set(db.collection(UNIFIED_COLLECTION).doc(inv.id), unified, { merge: true });
    count++;
  }

  await batch.commit();

  console.log(`\n✅ Migração concluída: ${count} facturas escritas em "${UNIFIED_COLLECTION}"`);
  console.log(`\nPróximos passos:`);
  console.log(`  1. Verificar: db.collection('${UNIFIED_COLLECTION}').get()`);
  console.log(`  2. Actualizar Dashboard para ler de ${UNIFIED_COLLECTION}`);
  console.log(`  3. Após validação, arquivar colecões 'invoices' e 'agtInvoices'`);
}

main().catch((err) => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
