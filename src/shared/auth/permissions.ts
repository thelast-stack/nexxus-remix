/**
 * Matriz de permissões CRUD por domínio × papel.
 *
 * Fonte: Mapa Mestre §7 (Permissões, segregação e aprovações).
 *
 * Princípios:
 * - Quem solicita não aprova sozinho (segregação de funções).
 * - Documentos confirmados são corrigidos por estorno, não por apagamento (delete restrito).
 * - Dados sensíveis (salarial, bancário, clínico) têm acesso muito restrito.
 */

import type { Role } from './roles';
import { expandRole } from './roles';

export type CrudAction = 'create' | 'read' | 'update' | 'delete' | 'approve';

export type DomainCode =
  | 'CORE' | 'CRM' | 'TMS' | 'WMS' | 'CMMS' | 'FLEET' | 'FUEL' | 'PROC'
  | 'FMS' | 'HRMS' | 'HSE' | 'QMS' | 'EAM' | 'PROJECTS' | 'LEGAL' | 'INS'
  | 'DMS' | 'BI' | 'CTRL';

/**
 * Matriz: domínio → acção → papéis permitidos.
 *
 * 'read' é concedido a qualquer utilizador autenticado por defeito (ver canRead).
 * Apenas 'create', 'update', 'delete', 'approve' são restritos aqui.
 */
export const PERMISSIONS: Record<DomainCode, Partial<Record<Exclude<CrudAction, 'read'>, Role[]>>> = {
  CORE: {
    create: ['admin', 'it_admin', 'director_general'],
    update: ['admin', 'it_admin', 'director_general'],
    delete: ['admin'],
    approve: ['admin', 'director_general'],
  },
  CRM: {
    create: ['admin', 'commercial_director', 'commercial_manager', 'commercial_agent'],
    update: ['admin', 'commercial_director', 'commercial_manager', 'commercial_agent'],
    delete: ['admin', 'commercial_director'], // soft-delete apenas (inactivate)
    approve: ['admin', 'commercial_director', 'commercial_manager'], // condições/tarifas
  },
  TMS: {
    create: ['admin', 'operations_director', 'operations_manager', 'traffic_controller', 'dispatcher'],
    update: ['admin', 'operations_director', 'operations_manager', 'traffic_controller', 'dispatcher', 'driver'],
    delete: ['admin', 'operations_director', 'operations_manager'], // cancelar com motivo
    approve: ['admin', 'operations_director', 'operations_manager'], // fechar ordem
  },
  WMS: {
    create: ['admin', 'operations_director', 'warehouse_manager', 'warehouse_operator'],
    update: ['admin', 'operations_director', 'warehouse_manager', 'warehouse_operator'],
    delete: ['admin', 'warehouse_manager'], // estorno, não apagamento
    approve: ['admin', 'warehouse_manager'], // ajustes/inventário
  },
  CMMS: {
    create: ['admin', 'fleet_director', 'maintenance_manager', 'mechanic'],
    update: ['admin', 'fleet_director', 'maintenance_manager', 'mechanic'],
    delete: ['admin', 'maintenance_manager'], // cancelar com motivo; OT fechada não se apaga
    approve: ['admin', 'fleet_director', 'maintenance_manager'], // libertação técnica
  },
  FLEET: {
    create: ['admin', 'fleet_director', 'fleet_manager'],
    update: ['admin', 'fleet_director', 'fleet_manager'],
    delete: ['admin', 'fleet_director'], // abate com aprovação
    approve: ['admin', 'fleet_director'], // afectação/abate
  },
  FUEL: {
    create: ['admin', 'fleet_director', 'fuel_manager', 'driver'],
    update: ['admin', 'fleet_director', 'fuel_manager'],
    delete: ['admin', 'fuel_manager'], // estorno rastreável
    approve: ['admin', 'fleet_director', 'fuel_manager'], // ajustes/perdas
  },
  PROC: {
    create: ['admin', 'procurement_director', 'procurement_manager', 'buyer'],
    update: ['admin', 'procurement_director', 'procurement_manager', 'buyer'],
    delete: ['admin', 'procurement_director', 'procurement_manager'], // anulação controlada
    approve: ['admin', 'procurement_director', 'procurement_manager'], // adjudicação conforme alçada
  },
  FMS: {
    create: ['admin', 'finance_director', 'finance_manager', 'billing_clerk', 'accountant'],
    update: ['admin', 'finance_director', 'finance_manager', 'billing_clerk', 'accountant'],
    delete: ['admin', 'finance_director', 'finance_manager'], // estorno contabilístico
    approve: ['admin', 'finance_director', 'finance_manager'], // pagamentos/aprovações
  },
  HRMS: {
    create: ['admin', 'hr_director', 'hr_manager', 'hr_specialist'],
    update: ['admin', 'hr_director', 'hr_manager', 'hr_specialist'],
    delete: ['admin', 'hr_director'], // conservação conforme obrigação legal
    approve: ['admin', 'hr_director', 'hr_manager'], // admissões/alterações contratuais
  },
  HSE: {
    create: ['admin', 'hse_director', 'operations_director', 'operations_manager'],
    update: ['admin', 'hse_director', 'operations_manager'],
    delete: ['admin', 'hse_director'], // restrito — preservação de evidência
    approve: ['admin', 'hse_director'],
  },
  QMS: {
    create: ['admin', 'hse_director', 'quality_manager'],
    update: ['admin', 'hse_director', 'quality_manager'],
    delete: ['admin', 'quality_manager'],
    approve: ['admin', 'hse_director', 'quality_manager'], // validar eficácia
  },
  EAM: {
    create: ['admin', 'finance_director', 'assets_manager'],
    update: ['admin', 'finance_director', 'assets_manager'],
    delete: ['admin', 'finance_director'], // abate com aprovação
    approve: ['admin', 'finance_director', 'assets_manager'],
  },
  PROJECTS: {
    create: ['admin', 'operations_director', 'project_manager'],
    update: ['admin', 'operations_director', 'project_manager'],
    delete: ['admin', 'operations_director'], // encerramento formal
    approve: ['admin', 'operations_director', 'project_manager'], // âmbito/orçamento
  },
  LEGAL: {
    create: ['admin', 'legal_director'],
    update: ['admin', 'legal_director'],
    delete: ['admin', 'legal_director'], // restrito
    approve: ['admin', 'legal_director'], // contratos
  },
  INS: {
    create: ['admin', 'finance_director', 'insurance_manager'],
    update: ['admin', 'finance_director', 'insurance_manager'],
    delete: ['admin', 'finance_director'],
    approve: ['admin', 'finance_director', 'insurance_manager'],
  },
  DMS: {
    create: ['admin', 'it_admin'], // qualquer utilizador pode submeter via serviço
    update: ['admin', 'it_admin'], // versionamento
    delete: ['admin', 'it_admin'], // retenção controlada
    approve: ['admin', 'it_admin'], // publicação de versão
  },
  BI: {
    create: ['admin', 'finance_director', 'it_admin'],
    update: ['admin', 'finance_director', 'it_admin'],
    delete: ['admin', 'finance_director'],
    approve: ['admin', 'finance_director'], // KPI/meta aprovada
  },
  CTRL: {
    create: ['admin', 'operations_director', 'operations_manager'],
    update: ['admin', 'operations_director', 'operations_manager'],
    delete: ['admin', 'operations_director'],
    approve: ['admin', 'operations_director'],
  },
};

/**
 * Verifica se um papel pode executar uma acção num domínio.
 * Leitura é concedida por defeito a utilizadores autenticados (canRead).
 */
export function can(role: Role | undefined | null, action: CrudAction, domain: DomainCode): boolean {
  if (!role) return false;
  if (role === 'admin') return true;

  if (action === 'read') {
    // Qualquer utilizador autenticado pode ler (o middleware requireAuth já garantiu autenticação)
    return true;
  }

  const domainPerms = PERMISSIONS[domain];
  if (!domainPerms) return false;

  const allowedRoles = domainPerms[action];
  if (!allowedRoles || allowedRoles.length === 0) return false;

  // Expandir herança: se role é 'finance_director', herda permissões de 'finance_manager', etc.
  const expandedRoles = new Set<Role>([...expandRole(role), role]);

  return allowedRoles.some((allowed) => expandedRoles.has(allowed));
}

export function canRead(role: Role | undefined | null, _domain: DomainCode): boolean {
  return can(role, 'read', _domain);
}

export function canCreate(role: Role | undefined | null, domain: DomainCode): boolean {
  return can(role, 'create', domain);
}

export function canUpdate(role: Role | undefined | null, domain: DomainCode): boolean {
  return can(role, 'update', domain);
}

export function canDelete(role: Role | undefined | null, domain: DomainCode): boolean {
  return can(role, 'delete', domain);
}

export function canApprove(role: Role | undefined | null, domain: DomainCode): boolean {
  return can(role, 'approve', domain);
}
