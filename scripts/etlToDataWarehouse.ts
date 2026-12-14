/**
 * Script: ETL para Data Warehouse.
 *
 * Copia dados validados das fontes operacionais (Firestore + Postgres OLTP)
 * para as tabelas analíticas do Data Warehouse (Postgres OLAP).
 *
 * Deve ser executado nocturnamente (cron) ou sob demanda.
 *
 * Uso: bun run scripts/etlToDataWarehouse.ts
 */

import { getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { db } from '../src/db';
import {
  dimDate,
  dimClient,
  dimVehicle,
  dimDriver,
  factInvoices,
  factTrips,
  factFuel,
  factMaintenance,
  factPayroll,
} from '../src/platform/dw/schema';
import { eq, and, gte, lte } from 'drizzle-orm';

import firebaseConfig from '../firebase-applet-config.json';

const appName = 'nexxus-etl';
const app = getApps().find((a) => a.name === appName) ?? initializeApp(
  { projectId: firebaseConfig.projectId },
  appName
);
const firestore = getFirestore(app);

function dateKey(dateStr: string): number {
  return parseInt(dateStr.replace(/-/g, '').slice(0, 8));
}

function ensureDateDim(dateStr: string) {
  const d = new Date(dateStr);
  const key = dateKey(dateStr);
  return db.insert(dimDate).values({
    dateKey: key,
    date: dateStr.slice(0, 10),
    day: d.getDate(),
    month: d.getMonth() + 1,
    monthName: ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'][d.getMonth()],
    quarter: Math.floor(d.getMonth() / 3) + 1,
    year: d.getFullYear(),
    dayOfWeek: d.getDay(),
    isWeekend: d.getDay() === 0 || d.getDay() === 6 ? 'sim' : 'nao',
  }).onConflictDoNothing().returning();
}

async function etlClients() {
  console.log('[ETL] Clientes...');
  const snap = await firestore.collection('clients').get();
  for (const doc of snap.docs) {
    const c = doc.data() as any;
    await db.insert(dimClient).values({
      clientKey: c.id,
      name: c.name,
      taxId: c.taxId,
      segment: c.segment,
      province: c.province,
      paymentTermsDays: c.paymentTermsDays,
      validFrom: c.createdAt?.slice(0, 10),
    }).onConflictDoNothing();
  }
  console.log(`  ${snap.size} clientes`);
}

async function etlInvoices() {
  console.log('[ETL] Facturas unificadas...');
  const snap = await firestore.collection('invoices_unified').get();
  let count = 0;
  for (const doc of snap.docs) {
    const inv = doc.data() as any;
    const dKey = dateKey(inv.issuedAt || inv.systemEntryDate || new Date().toISOString());
    await ensureDateDim(inv.issuedAt || inv.systemEntryDate);

    await db.insert(factInvoices).values({
      dateKey: dKey,
      documentNumber: inv.documentNumber || inv.invoiceNumber,
      documentType: inv.documentType,
      grossTotalAoa: inv.grossTotal || inv.subtotal,
      taxTotalAoa: inv.taxTotal || inv.taxVatAmount,
      netTotalAoa: inv.netTotal || inv.total,
      withholdingAoa: inv.withholdingTaxAmount,
      payableAoa: inv.finalPayableAmount || inv.total,
      paidAmountAoa: inv.paidAmountAoa || (inv.status === 'PAGO' ? inv.finalPayableAmount : 0),
      paymentStatus: inv.paymentStatus || inv.status,
      paidDateKey: inv.paidAt ? dateKey(inv.paidAt) : null,
    }).onConflictDoNothing();
    count++;
  }
  console.log(`  ${count} facturas`);
}

async function etlFuel() {
  console.log('[ETL] Abastecimentos...');
  const snap = await firestore.collection('fuel_transactions').get();
  let count = 0;
  for (const doc of snap.docs) {
    const f = doc.data() as any;
    const dKey = dateKey(f.date || f.timestamp || new Date().toISOString());
    await ensureDateDim(f.date || f.timestamp);

    await db.insert(factFuel).values({
      dateKey: dKey,
      liters: f.liters,
      costAoa: f.costEur || f.totalCost,
      pricePerLiter: f.costPerLiter,
      odometerKm: f.odometerKm,
      station: f.station || f.stationName,
    }).onConflictDoNothing();
    count++;
  }
  console.log(`  ${count} abastecimentos`);
}

async function main() {
  console.log('=== NEXXUS ERP — ETL para Data Warehouse ===');
  console.log(`Início: ${new Date().toISOString()}\n`);

  try {
    await etlClients();
    await etlInvoices();
    await etlFuel();
    // TODO: etlTrips, etlMaintenance, etlPayroll quando dados disponíveis
  } catch (err) {
    console.error('Erro ETL:', err);
    process.exit(1);
  }

  console.log(`\n✅ ETL concluído: ${new Date().toISOString()}`);
  console.log('Próximos passos: configurar cron nocturno para este script');
}

main().catch((err) => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
