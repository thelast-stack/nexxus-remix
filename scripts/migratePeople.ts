/**
 * Script: migrar motoristas + empregados para unified.
 *
 * Resolve a lacuna A.2 do analise_1.md:
 *   "Duplicação de Pessoal e Motoristas (drivers vs employees)"
 *
 * Lê:
 *   - Firestore 'drivers' (driverService legado)
 *   - Firestore 'employees' (employeeService legado)
 *
 * Escreve:
 *   - Firestore 'people' (UnifiedPerson com role discriminador)
 *
 * Uso: bun run scripts/migratePeople.ts
 */

import { getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const appName = 'nexxus-people-migration';
const app = getApps().find((a) => a.name === appName) ?? initializeApp(
  { projectId: firebaseConfig.projectId },
  appName
);
const db = getFirestore(app);

const UNIFIED_COLLECTION = 'people';

async function readCollection(name: string): Promise<any[]> {
  const snap = await db.collection(name).get();
  if (snap.empty) return [];
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

function convertDriver(d: any) {
  return {
    id: d.id,
    employeeNumber: d.employeeNumber || d.id,
    name: d.name,
    role: 'driver',
    status: d.status || 'disponivel',
    iban: d.iban,
    bankName: d.bankName,
    baseSalary: d.baseSalaryEur || 0,
    currency: 'AOA',
    driver: {
      licenseNumber: d.licenseNumber || '',
      tachographCardNumber: d.tachographCardNumber || '',
      cardExpiryDate: d.cardExpiryDate || '',
      camExpiryDate: d.camExpiryDate || '',
      assignedVehicleId: d.assignedVehicleId,
      drivingHoursToday: d.drivingHoursToday || 0,
      drivingHoursWeekly: d.drivingHoursWeekly || 0,
      restTimeHoursToday: d.restTimeHoursToday || 11,
      safetyScore: d.safetyScore || 100,
    },
    createdAt: d.createdAt || new Date().toISOString(),
    sourceCollection: 'drivers',
    migratedAt: new Date().toISOString(),
  };
}

function convertEmployee(e: any) {
  const isDriver = e.roleKey === 'motorista' || !!e.driverDetails;
  return {
    id: e.id,
    employeeNumber: e.employeeNumber || e.id,
    name: e.name,
    role: isDriver ? 'both' : 'employee',
    status: 'disponivel',
    email: e.email,
    phone: e.phone,
    iban: e.iban,
    bankName: e.bankName,
    baseSalary: e.baseSalary || 0,
    currency: 'AOA',
    driver: isDriver && e.driverDetails ? {
      licenseNumber: e.driverDetails.licenseNumber || '',
      tachographCardNumber: e.driverDetails.tachographCardNumber || '',
      cardExpiryDate: '',
      camExpiryDate: e.driverDetails.camExpiryDate || '',
      assignedVehicleId: e.driverDetails.assignedVehicleId,
      drivingHoursToday: 0,
      drivingHoursWeekly: 0,
      restTimeHoursToday: 11,
      safetyScore: 100,
    } : undefined,
    employee: {
      roleKey: e.roleKey || 'employee',
      hasSystemAccess: e.hasSystemAccess ?? false,
      medicalExamExpiryDate: e.medicalExamExpiryDate,
    },
    createdAt: e.createdAt || new Date().toISOString(),
    sourceCollection: 'employees',
    migratedAt: new Date().toISOString(),
  };
}

async function main() {
  console.log('=== NEXXUS ERP — Migração de Pessoas (A.2) ===');
  console.log('Fonte: Firestore "drivers" + "employees"');
  console.log('Destino: Firestore "people"\n');

  const drivers = await readCollection('drivers');
  const employees = await readCollection('employees');

  console.log(`Lidos ${drivers.length} motoristas (drivers)`);
  console.log(`Lidos ${employees.length} empregados (employees)`);

  const peopleMap = new Map<string, any>();

  // Adicionar empregados
  for (const emp of employees) {
    peopleMap.set(emp.id, convertEmployee(emp));
  }

  // Adicionar/fundir motoristas
  let merged = 0;
  for (const drv of drivers) {
    const person = convertDriver(drv);
    const empId = drv.employeeId;

    if (empId && peopleMap.has(empId)) {
      const existing = peopleMap.get(empId)!;
      existing.role = 'both';
      existing.driver = person.driver;
      if (!existing.iban) existing.iban = person.iban;
      if (!existing.bankName) existing.bankName = person.bankName;
      if (!existing.baseSalary) existing.baseSalary = person.baseSalary;
      existing.status = person.status;
      merged++;
    } else {
      peopleMap.set(drv.id, person);
    }
  }

  console.log(`\nDesduplicação: ${merged} motoristas fundidos com empregados existentes`);
  console.log(`Total unificado: ${peopleMap.size} pessoas\n`);

  const batch = db.batch();
  for (const person of peopleMap.values()) {
    batch.set(db.collection(UNIFIED_COLLECTION).doc(person.id), person, { merge: true });
  }
  await batch.commit();

  console.log(`✅ Migração concluída: ${peopleMap.size} pessoas em "${UNIFIED_COLLECTION}"`);
}

main().catch((err) => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
