/**
 * Script: corrigir field names EUR → AOA (B.2).
 *
 * O analise_1.md identificava resíduos de moeda europeia:
 *   "fuelPricePerLiter = 1.55 e custo operacional 0.55/km"
 *
 * Verificação: os valores já estão em AOA (350 Kz/L, 550 Kz/km) mas
 * alguns field names ainda referem EUR:
 *   - Employee.baseSalaryEur → baseSalaryAoa
 *   - FuelRecord.costEur → costAoa
 *   - MaintenanceOrder.estimatedCost (verificar)
 *   - CmmsTechnician.hourlyRateEur → hourlyRateAoa
 *   - CmmsSparePart.unitCostEur → unitCostAoa
 *
 * Este script renomeia os field names em documentos Firestore existentes.
 * Idempotente: se já renomeado, não faz nada.
 *
 * Uso: bun run scripts/fixEurFieldNames.ts
 */

import { getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = getApps().find((a) => a.name === 'nexxus-eur-fix') ?? initializeApp(
  { projectId: firebaseConfig.projectId },
  'nexxus-eur-fix'
);
const db = getFirestore(app);

const RENAMES: Array<{ collection: string; oldField: string; newField: string }> = [
  { collection: 'employees', oldField: 'baseSalaryEur', newField: 'baseSalaryAoa' },
  { collection: 'drivers', oldField: 'baseSalaryEur', newField: 'baseSalaryAoa' },
  { collection: 'fuelRecords', oldField: 'costEur', newField: 'costAoa' },
  { collection: 'maintenanceOrders', oldField: 'estimatedCostEur', newField: 'estimatedCostAoa' },
  { collection: 'workOrders', oldField: 'hourlyRateEur', newField: 'hourlyRateAoa' },
  { collection: 'spareParts', oldField: 'unitCostEur', newField: 'unitCostAoa' },
];

async function main() {
  console.log('=== NEXXUS ERP — Fix EUR → AOA field names (B.2) ===\n');

  let totalRenamed = 0;

  for (const { collection, oldField, newField } of RENAMES) {
    console.log(`A processar colecção "${collection}": ${oldField} → ${newField}`);
    
    try {
      const snap = await db.collection(collection).get();
      let renamed = 0;
      const batch = db.batch();
      
      for (const doc of snap.docs) {
        const data = doc.data();
        if (oldField in data && !(newField in data)) {
          batch.update(doc.ref, {
            [newField]: data[oldField],
            [oldField]: null, // remover campo antigo
          });
          renamed++;
        }
      }
      
      if (renamed > 0) {
        await batch.commit();
        console.log(`  ✓ ${renamed} documentos renomeados`);
        totalRenamed += renamed;
      } else {
        console.log(`  - nenhum documento precisa renomear`);
      }
    } catch (err: any) {
      console.log(`  ! Aviso: ${err.message}`);
    }
  }

  console.log(`\n✅ Total: ${totalRenamed} documentos corrigidos`);
}

main().catch((err) => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
