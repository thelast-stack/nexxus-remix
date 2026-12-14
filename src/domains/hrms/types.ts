/**
 * HRMS — Tipos unificados de pessoas.
 *
 * Resolve a lacuna A.2 do analise_1.md:
 *   "Duplicação de Pessoal e Motoristas (drivers vs employees)"
 *
 * O UnifiedPerson funde os campos do Driver legado (driverService.ts,
 * colecção 'drivers') e do Employee legado (employeeService.ts, colecção
 * 'employees') numa única entidade com campo `role` discriminador.
 */

export type PersonRole = 'driver' | 'employee' | 'both';
export type PersonStatus = 'disponivel' | 'em_rota' | 'bloqueado_horas' | 'ferias' | 'inativo' | 'manutencao';

export interface DriverSpecifics {
  licenseNumber: string;
  tachographCardNumber: string;
  cardExpiryDate: string;
  camExpiryDate: string;
  assignedVehicleId?: string;
  drivingHoursToday: number;
  drivingHoursWeekly: number;
  restTimeHoursToday: number;
  safetyScore: number;
}

export interface EmployeeSpecifics {
  roleKey: string;
  hasSystemAccess: boolean;
  medicalExamExpiryDate?: string;
  department?: string;
  position?: string;
}

export interface UnifiedPerson {
  id: string;
  employeeNumber: string;
  name: string;

  /** Papel discriminador. */
  role: PersonRole;
  /** Estado operacional. */
  status: PersonStatus;

  // Contacto e financeiro
  email?: string;
  phone?: string;
  iban?: string;
  bankName?: string;
  baseSalary: number;
  currency: 'AOA' | 'EUR' | 'USD';

  // Específico de motorista (presente se role === 'driver' | 'both')
  driver?: DriverSpecifics;

  // Específico de empregado (presente se role === 'employee' | 'both')
  employee?: EmployeeSpecifics;

  // Metadados
  createdAt: string;
  updatedAt?: string;

  // Migração
  sourceCollection?: 'drivers' | 'employees' | 'unified';
  migratedAt?: string;
}

/**
 * Converte um Driver legado em UnifiedPerson.
 */
export function fromLegacyDriver(d: {
  id: string;
  employeeId?: string;
  employeeNumber?: string;
  name: string;
  licenseNumber: string;
  tachographCardNumber: string;
  cardExpiryDate: string;
  camExpiryDate?: string;
  iban?: string;
  bankName?: string;
  baseSalaryEur?: number;
  status: string;
  drivingHoursToday: number;
  drivingHoursWeekly: number;
  restTimeHoursToday: number;
  safetyScore: number;
  assignedVehicleId?: string;
}): UnifiedPerson {
  return {
    id: d.id,
    employeeNumber: d.employeeNumber || d.id,
    name: d.name,
    role: 'driver',
    status: d.status as PersonStatus,
    iban: d.iban,
    bankName: d.bankName,
    baseSalary: d.baseSalaryEur || 0,
    currency: 'AOA',
    driver: {
      licenseNumber: d.licenseNumber,
      tachographCardNumber: d.tachographCardNumber,
      cardExpiryDate: d.cardExpiryDate,
      camExpiryDate: d.camExpiryDate || '',
      assignedVehicleId: d.assignedVehicleId,
      drivingHoursToday: d.drivingHoursToday,
      drivingHoursWeekly: d.drivingHoursWeekly,
      restTimeHoursToday: d.restTimeHoursToday,
      safetyScore: d.safetyScore,
    },
    createdAt: new Date().toISOString(),
    sourceCollection: 'drivers',
  };
}

/**
 * Converte um Employee legado em UnifiedPerson.
 */
export function fromLegacyEmployee(e: {
  id: string;
  employeeNumber?: string;
  name: string;
  iban?: string;
  bankName?: string;
  baseSalary?: number;
  email?: string;
  phone?: string;
  medicalExamExpiryDate?: string;
  roleKey?: string;
  hasSystemAccess?: boolean;
  driverDetails?: {
    licenseNumber?: string;
    tachographCardNumber?: string;
    camExpiryDate?: string;
    assignedVehicleId?: string;
  };
}): UnifiedPerson {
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
    createdAt: new Date().toISOString(),
    sourceCollection: 'employees',
  };
}
