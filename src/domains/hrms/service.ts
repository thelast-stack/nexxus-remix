/**
 * HRMS — Serviço unificado de pessoas.
 *
 * Facade que apresenta uma fonte única para motoristas e empregados,
 * lendo de ambas as colecções legadas (drivers + employees) durante
 * a transição A.2.
 */

import { driverService } from '../../services/driverService';
import { employeeService } from '../../services/employeeService';
import { db } from '../../services/storage';
import { type UnifiedPerson, fromLegacyDriver, fromLegacyEmployee } from './types';

/**
 * Lê todas as pessoas de ambas as fontes e devolve unificadas.
 * Desduplicação: se um driver tem employeeId correspondente, funde-os.
 */
export async function getAllPeople(): Promise<UnifiedPerson[]> {
  const drivers = await driverService.getDrivers();
  const employees = employeeService.getAll();

  const peopleMap = new Map<string, UnifiedPerson>();

  // Adicionar empregados primeiro
  for (const emp of employees) {
    const person = fromLegacyEmployee(emp);
    peopleMap.set(emp.id, person);
  }

  // Adicionar/fundir motoristas
  for (const drv of drivers) {
    const person = fromLegacyDriver(drv);
    const empId = drv.employeeId;

    if (empId && peopleMap.has(empId)) {
      // Fundir: o empregado já existe, adicionar dados de motorista
      const existing = peopleMap.get(empId)!;
      existing.role = 'both';
      existing.driver = person.driver;
      if (!existing.iban) existing.iban = person.iban;
      if (!existing.bankName) existing.bankName = person.bankName;
      if (!existing.baseSalary) existing.baseSalary = person.baseSalary;
      existing.status = person.status;
    } else {
      // Motorista sem empregado correspondente
      peopleMap.set(drv.id, person);
    }
  }

  return Array.from(peopleMap.values());
}

export async function getPersonById(id: string): Promise<UnifiedPerson | null> {
  const all = await getAllPeople();
  return all.find((p) => p.id === id || p.employeeNumber === id) || null;
}

export async function getDrivers(): Promise<UnifiedPerson[]> {
  const all = await getAllPeople();
  return all.filter((p) => p.role === 'driver' || p.role === 'both');
}

export async function getEmployees(): Promise<UnifiedPerson[]> {
  const all = await getAllPeople();
  return all.filter((p) => p.role === 'employee' || p.role === 'both');
}

// Escritas — delegam para legado
export async function registerDriver(data: Partial<import('../../types').Driver>) {
  return driverService.registerDriver(data);
}

export async function checkCompliance(driverId: string) {
  const driver = await driverService.getDriverById(driverId);
  if (!driver) throw new Error('Motorista não encontrado');
  return driverService.checkCompliance(driver);
}

export async function recordRestPeriod(driverId: string, restHours: number) {
  return driverService.recordRestPeriod(driverId, restHours);
}

export async function unblockDriver(driverId: string, reason?: string) {
  return driverService.unblockDriver(driverId, reason);
}
