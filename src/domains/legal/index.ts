/**
 * LEGAL — Jurídico e compliance
 * Dono funcional: Direcção Jurídica / Compliance
 * Migração: Fase 3 (expandir)
 */
import type { DomainInterface } from '../../shared/types/domain';

export const LEGAL_DOMAIN: DomainInterface = {
  code: 'LEGAL',
  name: 'Jurídico e compliance',
  description: 'Gestão jurídica, contratual e acompanhamento de conformidade',
  owner: 'Direcção Jurídica / Compliance',
  ownerRole: 'legal_director',
  responsibilities: [
    'Rever, negociar juridicamente, aprovar formalmente e arquivar contratos conforme alçada',
    'Controlar licenças, autorizações, procurações, prazos e obrigações regulatórias',
    'Gerir litígios, notificações, reclamações legais e risco de terceiros',
    'Acompanhar alterações legais e comunicar requisitos aos donos dos processos',
  ],
  owns: ['contratos', 'adendas', 'pareceres', 'licenças', 'procurações', 'processos', 'obrigações', 'notificações'],
  consumes: [
    { from: 'CRM', data: 'minutas/pedidos', via: 'service' },
    { from: 'PROC', data: 'pedidos', via: 'service' },
    { from: 'HRMS', data: 'pedidos', via: 'service' },
    { from: 'TMS', data: 'ocorrências', via: 'event' },
  ],
  emits: [
    { to: 'CRM', data: 'pareceres/cláusulas', via: 'service' },
    { to: 'CTRL', data: 'alertas de obrigações', via: 'event' },
  ],
  boundary: 'Não assume execução diária dos controlos operacionais nem garante conformidade apenas por registar uma obrigação.',
  migrationPhase: 3,
  status: 'legacy',
  legacyComponent: 'src/components/workbench/CoreGovernancaStation.tsx',
};
