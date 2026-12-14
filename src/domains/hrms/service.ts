/**
 * HRMS — Serviço unificado de pessoas.
 *
 * Facade que apresenta uma fonte única para motoristas + empregados,
 * lendo de ambas as colecções legadas durante a transição.
 */

import { driverService } from '../../services/driverService';
import { employeeService } from '../../services/employeeService';
import {
  type UnifiedPerson,
  type PersonRole,
  fromLegacyDriver,
  fromLegacyEmployee,
} from './types';

/**
 * Lê todas as pessoas de ambas as fontes legadas e devuelve-as unificadas.
 * Desduplicação: se um Driver tem employeeId correspondente a um Employee,
 * funde-os num único UnifiedPerson com roles=['driver'].
 */
export async function getAllPeople(): Promise<UnifiedPerson[]> {
  const drivers = await driverService.getDrivers();
  const employees = employeeService.getAll();

  const peopleMap = new Map<string, UnifiedPerson>();

  // 1. Carregar employees primeiro
  for (const emp of employees) {
    const person = fromLegacyEmployee(emp);
    peopleMap.set(emp.id, person);
  }

  // 2. Carregar drivers, fundindo com employees existentes
  for (const drv of drivers) {
    const linkedEmpId = drv.employeeId;

    if (linkedEmpId && peopleMap.has(linkedEmpId)) {
      // Fundir: o employee já existe, adicionar role de driver
      const existing = peopleMap.get(linkedEmpId)!;
      const roles = new Set<PersonRole>([...existing.roles, 'driver']);
      const merged: UnifiedPerson = {
        ...existing,
        roles: Array.from(roles),
        // Manter campos do driver que são mais específicos
        licenseNumber: drv.licenseNumber || existing.licenseNumber,
        tachographCardNumber: drv.tachographCardNumber || existing.tachographCardNumber,
        cardExpiryDate: drv.cardExpiryDate || existing.cardExpiryDate,
        camExpiryDate: drv.camExpiryDate || existing.camExpiryDate,
        assignedVehicleId: drv.assignedVehicleId || existing.assignedVehicleId,
        driverStatus: drv.status as any || existing.driverStatus,
        drivingHoursToday: drv.drivingHoursToday ?? existing.drivingHoursToday,
        drivingHoursWeekly: drv.drivingHoursWeekly ?? existing.drivingHoursWeekly,
        restTimeHoursToday: drv.restTimeHoursToday ?? existing.restTimeHoursToday,
        safetyScore: drv.safetyScore ?? existing.safetyScore,
        iban: drv.iban || existing.iban,
        bankName: drv.bankName || existing.bankName,
        baseSalaryAoa: drv.baseSalaryEur || existing.baseSalaryAoa,
        legacyDriverId: drv.id,
      };
      // Se tem role de driver e não tem primaryRole específica, usar driver
      if (merged.primaryRole === 'other' || !merged.primaryRole) {
        merged.primaryRole = 'driver';
        merged.roleTitle = merged.roleTitle || 'Motorista';
      }
      peopleMap.set(linkedEmpId, merged);
    } else {
      // Driver sem employee correspondente — criar pessoa standalone
      const person = fromLegacyDriver(drv);
      peopleMap.set(drv.id, person);
    }
  }

  return Array.from(peopleMap.values());
}

/**
 * Devolve pessoas por papel.
 */
export async function getPeopleByRole(role: PersonRole): Promise<UnifiedPerson[]> {
  const all = await getAllPeople();
  return all.filter((p) => p.roles.includes(role));
}

/**
 * Devolve apenas motoristas (atalho comum).
 */
export async function getDrivers(): Promise<UnifiedPerson[]> {
  return getPeopleByRole('driver');
}

/**
 * Devolve uma pessoa por ID.
 */
export async function getPersonById(id: string): Promise<UnifiedPerson | null> {
  const all = await getAllPeople();
  return all.find((p) => p.id === id || p.legacyDriverId === id || p.legacyEmployeeId === id) || null;
}

/**
 * Devolve uma pessoa por número de funcionário.
 */
export async function getPersonByEmployeeNumber(empNum: string): Promise<UnifiedPerson | null> {
  const all = await getAllPeople();
  const clean = empNum.trim().toUpperCase();
  return all.find((p) => p.employeeNumber?.toUpperCase() === clean) || null;
}

/**
 * Estatísticas para Dashboard RH.
 */
export async function getPeopleStats(): Promise<{
  total: number;
  byRole: Record<string, number>;
  byStatus: Record<string, number>;
  driversAvailable: number;
  driversOnRoute: number;
  driversBlocked: number;
}> {
  const all = await getAllPeople();
  const byRole: Record<string, number> = {};
  const byStatus: Record<string, number> = {};
  let driversAvailable = 0;
  let driversOnRoute = 0;
  let driversBlocked = 0;

  for (const person of all) {
    for (const role of person.roles) {
      byRole[role] = (byRole[role] || 0) + 1;
    }
    byStatus[person.status] = (byStatus[person.status] || 0) + 1;

    if (person.roles.includes('driver')) {
      if (person.driverStatus === 'disponivel') driversAvailable++;
      else if (person.driverStatus === 'em_rota') driversOnRoute++;
      else if (person.driverStatus === 'bloqueado_horas') driversBlocked++;
    }
  }

  return {
    total: all.length,
    byRole,
    byStatus,
    driversAvailable,
    driversOnRoute,
    driversBlocked,
  };
}

// Escritas delegam para serviços legados
export async function registerDriver(data: Parameters<typeof driverService.registerDriver>[0]) {
  return driverService.registerDriver(data);
}

export function registerEmployee(data: Parameters<typeof employeeService.registerEmployee>[0]) {
  return employeeService.registerEmployee(data);
}

export function suggestNextEmployeeNumber(roleKey: string): string {
  return employeeService.suggestNextEmployeeNumber(roleKey);
}
