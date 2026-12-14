/**
 * CORE — Core empresarial
 * Dono funcional: Administração / TI
 * Migração: Fase 0 (RBAC + estrutura org)
 */
import type { DomainInterface } from '../../shared/types/domain';

export const CORE_DOMAIN: DomainInterface = {
  code: 'CORE',
  name: 'Core empresarial',
  description: 'Governação e serviços nucleares da plataforma',
  owner: 'Administração / TI',
  ownerRole: 'it_director',
  responsibilities: [
    'Manter estrutura organizacional, unidades, centros de custo e calendários',
    'Gerir identidades, perfis, funções, equipas e parâmetros globais',
    'Aplicar políticas transversais, auditoria técnica e configuração',
  ],
  owns: ['organização', 'utilizadores', 'funções', 'perfis', 'centros de custo', 'parâmetros', 'audit logs'],
  consumes: [],
  emits: [
    { to: 'CRM', data: 'identidades + permissões', via: 'service' },
    { to: 'TMS', data: 'identidades + permissões', via: 'service' },
    { to: 'FMS', data: 'identidades + permissões', via: 'service' },
    { to: 'HRMS', data: 'identidades + permissões', via: 'service' },
  ],
  boundary: 'Não executa processos comerciais, operacionais, contabilísticos ou de RH.',
  migrationPhase: 0,
  status: 'legacy',
  legacyService: 'src/services/firebase.ts',
  legacyComponent: 'src/components/LoginScreen.tsx',
};
