/**
 * CMMS — Manutenção e oficina
 * Dono funcional: Gestão de Manutenção
 * Migração: Fase 2 (workflow PR-09)
 */
import type { DomainInterface } from '../../shared/types/domain';

export const CMMS_DOMAIN: DomainInterface = {
  code: 'CMMS',
  name: 'Manutenção e oficina',
  description: 'Gestão técnica de manutenção e intervenções em activos',
  owner: 'Gestão de Manutenção',
  ownerRole: 'fleet_director',
  responsibilities: [
    'Manter planos preventivos por calendário, quilómetros, horas ou condição',
    'Abrir, diagnosticar, planear, executar e fechar ordens de trabalho',
    'Registar mão-de-obra, tempos, operações, materiais, garantias e avarias',
    'Executar inspecções, testes e validação técnica para libertação do activo',
  ],
  owns: ['planos preventivos', 'ordens de trabalho', 'avarias', 'diagnósticos', 'checklists', 'intervenções', 'garantias'],
  consumes: [
    { from: 'FLEET', data: 'avarias/utilização', via: 'event' },
    { from: 'TMS', data: 'km/tempos', via: 'event' },
    { from: 'WMS', data: 'peças', via: 'service' },
    { from: 'PROC', data: 'serviços externos', via: 'service' },
  ],
  emits: [
    { to: 'FLEET', data: 'condição técnica', via: 'service' },
    { to: 'TMS', data: 'condição técnica', via: 'service' },
    { to: 'WMS', data: 'reservas/consumos', via: 'service' },
    { to: 'FMS', data: 'custos de manutenção', via: 'event' },
    { to: 'HSE', data: 'riscos técnicos', via: 'event' },
  ],
  boundary: 'Não gere o planeamento comercial de viagens, não altera o cadastro patrimonial mestre, não efectua pagamentos.',
  migrationPhase: 2,
  status: 'legacy',
  legacyService: '(espalhado em Fleet + work_orders Firestore)',
  legacyComponent: 'src/components/workbench/ManutencaoStation.tsx, src/components/workbench/PneusStation.tsx',
};
