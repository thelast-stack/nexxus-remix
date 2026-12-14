/**
 * RBAC — Papéis derivados do organograma do Mapa Mestre v2.4
 *
 * Fonte: Mapa Mestre §2 (Organograma de referência) e §4 (Matriz de autoridade e segregação)
 *
 * Os papéis são atribuídos via Firebase custom claims:
 *   adminAuth.setCustomUserClaims(uid, { role: 'finance_manager', department: 'FMS', costCenter: 'CC-001' })
 *
 * Hierarquia (nível → papel):
 *   0-1 Governação:    admin, director_general
 *   2 Direcções:        operations_director, fleet_director, commercial_director, finance_director,
 *                       hr_director, procurement_director, hse_director, it_director, legal_director
 *   3 Departamentos:   operations_manager, traffic_controller, warehouse_manager, maintenance_manager,
 *                       fleet_manager, fuel_manager, commercial_manager, finance_manager, billing_clerk,
 *                       treasury_clerk, accountant, hr_manager, hr_specialist, procurement_manager,
 *                       buyer, quality_manager, assets_manager, project_manager, insurance_manager,
 *                       auditor, it_admin
 *   4 Equipas/Postos:   driver, warehouse_operator, mechanic, dispatcher, viewer
 */

export type Role =
  // Nível 0-1: Governação / Direcção Geral
  | 'admin'
  | 'director_general'
  // Nível 2: Direcções
  | 'operations_director'
  | 'fleet_director'
  | 'commercial_director'
  | 'finance_director'
  | 'hr_director'
  | 'procurement_director'
  | 'hse_director'
  | 'it_director'
  | 'legal_director'
  // Nível 3: Departamentos / Gestores
  | 'operations_manager'
  | 'traffic_controller'
  | 'warehouse_manager'
  | 'maintenance_manager'
  | 'fleet_manager'
  | 'fuel_manager'
  | 'commercial_manager'
  | 'commercial_agent'
  | 'finance_manager'
  | 'billing_clerk'
  | 'treasury_clerk'
  | 'accountant'
  | 'hr_manager'
  | 'hr_specialist'
  | 'procurement_manager'
  | 'buyer'
  | 'quality_manager'
  | 'assets_manager'
  | 'project_manager'
  | 'insurance_manager'
  | 'auditor'
  | 'it_admin'
  // Nível 4: Equipas / Postos
  | 'driver'
  | 'warehouse_operator'
  | 'mechanic'
  | 'dispatcher'
  | 'viewer';

export const ALL_ROLES: Role[] = [
  'admin', 'director_general',
  'operations_director', 'fleet_director', 'commercial_director', 'finance_director',
  'hr_director', 'procurement_director', 'hse_director', 'it_director', 'legal_director',
  'operations_manager', 'traffic_controller', 'warehouse_manager', 'maintenance_manager',
  'fleet_manager', 'fuel_manager', 'commercial_manager', 'commercial_agent',
  'finance_manager', 'billing_clerk', 'treasury_clerk', 'accountant',
  'hr_manager', 'hr_specialist', 'procurement_manager', 'buyer',
  'quality_manager', 'assets_manager', 'project_manager', 'insurance_manager',
  'auditor', 'it_admin',
  'driver', 'warehouse_operator', 'mechanic', 'dispatcher', 'viewer',
];

/**
 * Hierarquia de herança: um director herda as permissões dos seus subordinados.
 * Usado por `permissions.ts` para expandir papéis antes de verificar.
 */
export const ROLE_INHERITANCE: Partial<Record<Role, Role[]>> = {
  admin: ['admin'], // admin herda tudo (verificado explicitamente em isAdmin)
  director_general: ['director_general'],
  operations_director: ['operations_director', 'operations_manager', 'traffic_controller', 'dispatcher', 'driver'],
  fleet_director: ['fleet_director', 'fleet_manager', 'maintenance_manager', 'mechanic', 'fuel_manager'],
  commercial_director: ['commercial_director', 'commercial_manager', 'commercial_agent'],
  finance_director: ['finance_director', 'finance_manager', 'billing_clerk', 'treasury_clerk', 'accountant', 'assets_manager', 'insurance_manager'],
  hr_director: ['hr_director', 'hr_manager', 'hr_specialist'],
  procurement_director: ['procurement_director', 'procurement_manager', 'buyer'],
  hse_director: ['hse_director', 'quality_manager'],
  it_director: ['it_director', 'it_admin'],
  legal_director: ['legal_director'],
};

/**
 * Dono funcional de cada domínio (Mapa Mestre §4).
 * Usado para auditoria e validação de propriedade.
 */
export const DOMAIN_OWNERS: Record<string, Role> = {
  CORE: 'it_director',
  CRM: 'commercial_director',
  TMS: 'operations_director',
  WMS: 'operations_director',
  CMMS: 'fleet_director',
  FLEET: 'fleet_director',
  FUEL: 'fleet_director',
  PROC: 'procurement_director',
  FMS: 'finance_director',
  HRMS: 'hr_director',
  HSE: 'hse_director',
  QMS: 'hse_director',
  EAM: 'finance_director',
  PROJECTS: 'operations_director',
  LEGAL: 'legal_director',
  INS: 'finance_director',
  DMS: 'it_director',
  BI: 'finance_director',
  CTRL: 'operations_director',
};

/**
 * Expande um papel para incluir todos os papéis herdados (incluindo ele próprio).
 * Exemplo: expandRole('finance_director') → ['finance_director', 'finance_manager', 'billing_clerk', ...]
 */
export function expandRole(role: Role): Role[] {
  const inherited = ROLE_INHERITANCE[role] ?? [role];
  return inherited.includes(role) ? inherited : [role, ...inherited];
}

/**
 * Verifica se um papel herda outro (direcção herda permissões de subordinados).
 */
export function roleHas(role: Role, required: Role): boolean {
  if (role === 'admin') return true;
  return expandRole(role).includes(required);
}
