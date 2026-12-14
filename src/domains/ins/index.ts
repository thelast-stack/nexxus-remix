/**
 * INS — Seguros e sinistros (NOVO)
 * Dono funcional: Gestão de Seguros / Financeiro
 * Migração: Fase 3 (criar do zero)
 */
import type { DomainInterface } from '../../shared/types/domain';

export const INS_DOMAIN: DomainInterface = {
  code: 'INS',
  name: 'Seguros e sinistros',
  description: 'Administração de apólices, coberturas, participações e processos de sinistro',
  owner: 'Gestão de Seguros / Financeiro',
  ownerRole: 'insurance_manager',
  responsibilities: [
    'Manter apólices, coberturas, capitais, franquias, prémios e períodos de validade',
    'Controlar activos/pessoas/mercadorias cobertos e respectivas exclusões',
    'Registar participações, evidências, peritagens, reservas e indemnizações',
    'Acompanhar renovações, reclamações e recuperação de valores',
  ],
  owns: ['apólices', 'coberturas', 'bens segurados', 'prémios', 'participações', 'peritagens', 'indemnizações'],
  consumes: [
    { from: 'FLEET', data: 'cadastro de activos', via: 'service' },
    { from: 'EAM', data: 'cadastro de activos', via: 'service' },
    { from: 'TMS', data: 'ocorrências', via: 'event' },
    { from: 'HSE', data: 'acidentes', via: 'event' },
    { from: 'FMS', data: 'pagamentos', via: 'service' },
  ],
  emits: [
    { to: 'FLEET', data: 'cobertura + restrições', via: 'service' },
    { to: 'TMS', data: 'cobertura + restrições', via: 'service' },
    { to: 'FMS', data: 'prémios/reembolsos', via: 'service' },
    { to: 'LEGAL', data: 'processos de sinistro', via: 'service' },
  ],
  boundary: 'Não decide causa operacional do incidente nem substitui investigação HSE. Validação de cobertura depende da apólice e seguradora.',
  migrationPhase: 3,
  status: 'new',
};
