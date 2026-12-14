/**
 * QMS — Qualidade (NOVO)
 * Dono funcional: Gestão da Qualidade
 * Migração: Fase 3 (criar do zero)
 */
import type { DomainInterface } from '../../shared/types/domain';

export const QMS_DOMAIN: DomainInterface = {
  code: 'QMS',
  name: 'Qualidade',
  description: 'Sistema de gestão da qualidade e melhoria contínua',
  owner: 'Gestão da Qualidade',
  ownerRole: 'quality_manager',
  responsibilities: [
    'Definir e controlar políticas, procedimentos, instruções e registos da qualidade',
    'Planear auditorias, inspecções, controlo de serviço e avaliação de conformidade',
    'Registar não conformidades, causas, acções correctivas/preventivas e eficácia',
    'Monitorizar satisfação do cliente, desempenho de processos e melhoria contínua',
  ],
  owns: ['políticas', 'procedimentos', 'auditorias', 'não conformidades', 'reclamações', 'acções correctivas', 'avaliações'],
  consumes: [
    { from: 'CRM', data: 'reclamações', via: 'event' },
    { from: 'TMS', data: 'falhas operacionais', via: 'event' },
    { from: 'WMS', data: 'falhas operacionais', via: 'event' },
    { from: 'CMMS', data: 'falhas operacionais', via: 'event' },
    { from: 'HSE', data: 'incidentes', via: 'event' },
  ],
  emits: [
    { to: 'CTRL', data: 'não conformidades + acções', via: 'event' },
    { to: 'BI', data: 'indicadores de qualidade', via: 'event' },
  ],
  boundary: 'Não executa em nome dos departamentos os processos auditados; o dono do processo mantém a responsabilidade pela correcção.',
  migrationPhase: 3,
  status: 'new',
};
