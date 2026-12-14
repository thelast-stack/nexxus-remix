/**
 * CTRL — Centro de controlo
 * Dono funcional: Direcção de Operações / Centro de Controlo
 * Migração: Fase 2 (expandir)
 */
import type { DomainInterface } from '../../shared/types/domain';

export const CTRL_DOMAIN: DomainInterface = {
  code: 'CTRL',
  name: 'Centro de controlo',
  description: 'Supervisão transversal de eventos, desvios e excepções operacionais',
  owner: 'Direcção de Operações / Centro de Controlo',
  ownerRole: 'operations_director',
  responsibilities: [
    'Monitorizar estados e eventos de operações, viagens, frota, cargas e entregas',
    'Detectar atrasos, desvios, indisponibilidades, riscos e eventos sem tratamento',
    'Encaminhar alertas, escalar ocorrências e acompanhar tempos de resposta',
    'Manter visão operacional consolidada e registo de decisões de coordenação',
  ],
  owns: ['eventos', 'alertas', 'excepções', 'escalamentos', 'tempos de resposta', 'estado operacional consolidado'],
  consumes: [
    { from: 'TMS', data: 'eventos', via: 'event' },
    { from: 'FLEET', data: 'eventos', via: 'event' },
    { from: 'CMMS', data: 'eventos', via: 'event' },
    { from: 'WMS', data: 'eventos', via: 'event' },
    { from: 'FUEL', data: 'desvios', via: 'event' },
    { from: 'HSE', data: 'incidentes', via: 'event' },
    { from: 'FMS', data: 'alertas financeiros', via: 'event' },
  ],
  emits: [
    { to: 'TMS', data: 'alertas/escalamentos', via: 'event' },
    { to: 'FLEET', data: 'alertas/escalamentos', via: 'event' },
  ],
  boundary: 'Não cria nem altera fonte oficial de ordens, stock, manutenção, pagamentos ou dados de pessoas. Coordena e acompanha.',
  migrationPhase: 2,
  status: 'legacy',
  legacyComponent: 'src/components/workbench/ShiftActionCenter.tsx, src/components/workbench/DirectorAiStation.tsx',
};
