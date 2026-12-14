/**
 * Script: migrar motoristas + empregados para people unificado.
 *
 * Resolve a lacuna A.2 do analise_1.md:
 *   "Duplicação de Pessoal e Motoristas (drivers vs employees)"
 *
 * Lê:
 *   - Firestore 'drivers' (driverService legado)
 *   - Firestore 'employees' (employeeService legado)
 *
 * Escreve:
 *   - Firestore 'people_unified' (UnifiedPerson com roles[])
 *
 * Desduplicação: se um Driver tem employeeId correspondente a um Employee,
 * funde-os numa única pessoa com roles=['driver'].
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

const UNIFIED_COLLECTION = 'people_unified';

async function readCollection(name: string): Promise<any[]> {
  const snap = await db.collection(name).get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

function convertDriver(drv: any) {
  return {
    id: drv.id,
    employeeNumber: drv.employeeNumber,
    name: drv.name,
    roles: ['driver'],
    primaryRole: 'driver',
    roleTitle: 'Motorista',
    status: 'ativo',
    licenseNumber: drv.licenseNumber,
    tachographCardNumber: drv.tachographCardNumber,
    cardExpiryDate: drv.cardExpiryDate,
    camExpiryDate: drv.camExpiryDate,
    iban: drv.iban,
    bankName: drv.bankName,
    baseSalaryAoa: drv.baseSalaryEur,
    driverStatus: drv.status,
    drivingHoursToday: drv.drivingHoursToday,
    drivingHoursWeekly: drv.drivingHoursWeekly,
    restTimeHoursToday: drv.restTimeHoursToday,
    safetyScore: drv.safetyScore,
    assignedVehicleId: drv.assignedVehicleId,
    legacyEmployeeId: drv.employeeId,
    sourceCollection: 'drivers',
    migratedAt: new Date().toISOString(),
  };
}

function convertEmployee(emp: any) {
  const isDriver = emp.roleKey === 'motorista' || !!emp.driverDetails;
  const roles = isDriver ? ['driver'] : ['other'];
  if (emp.roleKey === 'mecanico') roles.push('mechanic');

  return {
    id: emp.id,
    employeeNumber: emp.employeeNumber,
    name: emp.name,
    taxId: emp.taxId,
    email: emp.email,
    phone: emp.phone,
    roles: roles.length > 0 ? roles : ['other'],
    primaryRole: roles[0] || 'other',
    roleTitle: emp.roleTitle,
    department: emp.department,
    status: emp.status || 'ativo',
    baseSalaryAoa: emp.baseSalary,
    iban: emp.iban,
    bankName: emp.bankName,
    contractType: emp.contractType,
    hireDate: emp.hireDate,
    hasSystemAccess: emp.hasSystemAccess,
    medicalExamExpiryDate: emp.medicalExamExpiryDate,
    licenseNumber: emp.driverDetails?.licenseNumber,
    tachographCardNumber: emp.driverDetails?.tachographCardNumber,
    camExpiryDate: emp.driverDetails?.camExpiryDate,
    assignedVehicleId: emp.driverDetails?.assignedVehicleId,
    sourceCollection: 'employees',
    migratedAt: new Date().toISOString(),
  };
}

async function main() {
  console.log('=== NEXXUS ERP — Migração de Pessoas (A.2) ===');
  console.log('Fonte: Firestore "drivers" + "employees"');
  console.log('Destino: Firestore "people_unified"\n');

  const drivers = await readCollection('drivers');
  const employees = await readCollection('employees');

  console.log(`Lidos ${drivers.length} motoristas (drivers)`);
  console.log(`Lidos ${employees.length} empregados (employees)`);

  const peopleMap = new Map<string, any>();

  for (const emp of employees) {
    peopleMap.set(emp.id, convertEmployee(emp));
  }

  let merged = 0;
  for (const drv of drivers) {
    const linkedEmpId = drv.employeeId;
    if (linkedEmpId && peopleMap.has(linkedEmpId)) {
      const existing = peopleMap.get(linkedEmpId);
      const roles = new Set([...existing.roles, 'driver']);
      peopleMap.set(linkedEmpId, {
        ...existing,
        roles: Array.from(roles),
        licenseNumber: drv.licenseNumber || existing.licenseNumber,
        tachographCardNumber: drv.tachographCardNumber || existing.tachographCardNumber,
        iban: drv.iban || existing.iban,
        bankName: drv.bankName || existing.bankName,
        baseSalaryAoa: drv.baseSalaryEur || existing.baseSalaryAoa,
        driverStatus: drv.status || existing.driverStatus,
        drivingHoursToday: drv.drivingHoursToday ?? existing.drivingHoursToday,
        drivingHoursWeekly: drv.drivingHoursWeekly ?? existing.drivingHoursWeekly,
        safetyScore: drv.safetyScore ?? existing.safetyScore,
        assignedVehicleId: drv.assignedVehicleId || existing.assignedVehicleId,
        legacyDriverId: drv.id,
        primaryRole: existing.primaryRole === 'other' ? 'driver' : existing.primaryRole,
      });
      merged++;
    } else {
      peopleMap.set(drv.id, convertDriver(drv));
    }
  }

  console.log(`\nFundidos: ${merged} motoristas com empregados existentes`);
  console.log(`Total unificado: ${peopleMap.size} pessoas\n`);

  const batch = db.batch();
  let count = 0;
  for (const person of peopleMap.values()) {
    batch.set(db.collection(UNIFIED_COLLECTION).doc(person.id), person, { merge: true });
    count++;
  }
  await batch.commit();

  console.log(`✅ Migração concluída: ${count} pessoas em "${UNIFIED_COLLECTION}"`);
}

main().catch((err) => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
