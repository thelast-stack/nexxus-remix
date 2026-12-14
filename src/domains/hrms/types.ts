/**
 * HRMS — Tipos unificados de pessoas.
 *
 * Resolve a lacuna A.2 do analise_1.md:
 *   "Duplicação de Pessoal e Motoristas (drivers vs employees)"
 *
 * O UnifiedPerson funde os campos do Driver legado (driverService.ts,
 * colecção 'drivers') e do Employee legado (employeeService.ts,
 * colecção 'employees') numa única entidade com campo `roles`.
 */

export type PersonRole = 'driver' | 'mechanic' | 'dispatcher' | 'warehouse_operator' | 'commercial_agent' | 'manager' | 'director' | 'other';

export type PersonStatus = 'ativo' | 'inativo' | 'ferias' | 'licenca' | 'bloqueado';

export type DriverStatus = 'disponivel' | 'em_rota' | 'descanso' | 'bloqueado_horas' | 'inativo';

/**
 * Pessoa unificada — fonte única de verdade para RH + Motoristas.
 *
 * Campos marcados "(Driver)" vêm do Driver legado.
 * Campos marcados "(Employee)" vêm do Employee legado.
 * Campos marcados "(novo)" são adicionados pela unificação.
 */
export interface UnifiedPerson {
  id: string;

  // ========== Identificação ==========
  employeeNumber?: string;        // (Employee) ex: MOT-001
  name: string;
  taxId?: string;                 // NIF Angola
  email?: string;
  phone?: string;
  avatarInitials?: string;

  // ========== Papéis ==========
  /** Papéis que esta pessoa desempenha (pode ter múltiplos). */
  roles: PersonRole[];
  /** Papel principal (para UI). */
  primaryRole: PersonRole;
  /** Título human-readable do papel principal. */
  roleTitle?: string;
  department?: string;
  status: PersonStatus;

  // ========== Dados de RH (Employee) ==========
  contractType?: string;          // INDETERMINADO | DETERMINADO | ESTAGIO
  hireDate?: string;
  baseSalaryAoa?: number;         // (renomeado de baseSalaryEur — B.2)
  iban?: string;
  bankName?: string;
  bankAccountType?: string;
  hasSystemAccess?: boolean;
  medicalExamExpiryDate?: string;

  // ========== Dados de Motorista (Driver) ==========
  licenseNumber?: string;
  licenseExpiryDate?: string;
  tachographCardNumber?: string;
  cardExpiryDate?: string;
  camExpiryDate?: string;         // Certificado de Aptidão Médica
  assignedVehicleId?: string;
  driverStatus?: DriverStatus;
  drivingHoursToday?: number;
  drivingHoursWeekly?: number;
  restTimeHoursToday?: number;
  safetyScore?: number;

  // ========== Competências e formação ==========
  skills?: string[];
  certifications?: Array<{
    name: string;
    issuedAt?: string;
    expiresAt?: string;
    issuer?: string;
  }>;

  // ========== Migração (novo) ==========
  sourceCollection?: 'drivers' | 'employees' | 'unified';
  /** ID original na colecção legada (se diferente do id unificado). */
  legacyDriverId?: string;
  legacyEmployeeId?: string;
  migratedAt?: string;
}

/**
 * Converte um Driver legado em UnifiedPerson.
 */
export function fromLegacyDriver(drv: {
  id: string;
  employeeId?: string;
  employeeNumber?: string;
  name: string;
  licenseNumber?: string;
  tachographCardNumber?: string;
  cardExpiryDate?: string;
  camExpiryDate?: string;
  iban?: string;
  bankName?: string;
  baseSalaryEur?: number;
  status?: string;
  drivingHoursToday?: number;
  drivingHoursWeekly?: number;
  restTimeHoursToday?: number;
  safetyScore?: number;
  assignedVehicleId?: string;
}): UnifiedPerson {
  return {
    id: drv.id,
    employeeNumber: drv.employeeNumber,
    name: drv.name,
    roles: ['driver'],
    primaryRole: 'driver',
    roleTitle: 'Motorista',
    status: drv.status === 'disponivel' ? 'ativo' : 'ativo',
    licenseNumber: drv.licenseNumber,
    tachographCardNumber: drv.tachographCardNumber,
    cardExpiryDate: drv.cardExpiryDate,
    camExpiryDate: drv.camExpiryDate,
    iban: drv.iban,
    bankName: drv.bankName,
    baseSalaryAoa: drv.baseSalaryEur, // B.2: rename EUR → AOA
    driverStatus: drv.status as DriverStatus,
    drivingHoursToday: drv.drivingHoursToday,
    drivingHoursWeekly: drv.drivingHoursWeekly,
    restTimeHoursToday: drv.restTimeHoursToday,
    safetyScore: drv.safetyScore,
    assignedVehicleId: drv.assignedVehicleId,
    legacyEmployeeId: drv.employeeId,
    sourceCollection: 'drivers',
  };
}

/**
 * Converte um Employee legado em UnifiedPerson.
 */
export function fromLegacyEmployee(emp: {
  id: string;
  employeeNumber?: string;
  name: string;
  taxId?: string;
  email?: string;
  phone?: string;
  roleKey?: string;
  roleTitle?: string;
  department?: string;
  baseSalary?: number;
  iban?: string;
  bankName?: string;
  contractType?: string;
  hireDate?: string;
  hasSystemAccess?: boolean;
  medicalExamExpiryDate?: string;
  status?: string;
  driverDetails?: {
    licenseNumber?: string;
    tachographCardNumber?: string;
    camExpiryDate?: string;
    assignedVehicleId?: string;
  };
}): UnifiedPerson {
  const isDriver = emp.roleKey === 'motorista' || !!emp.driverDetails;
  const roles: PersonRole[] = isDriver ? ['driver'] : ['other'];
  if (emp.roleKey === 'mecanico') roles.push('mechanic');
  if (emp.roleKey === 'despachante') roles.push('dispatcher');
  if (emp.roleKey === 'comercial') roles.push('commercial_agent');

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
    status: (emp.status as PersonStatus) || 'ativo',
    baseSalaryAoa: emp.baseSalary, // B.2: já em AOA, rename field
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
  };
}
