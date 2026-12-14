/**
 * PROJECTS — Projectos e contratos operacionais (NOVO)
 * Dono funcional: Gestor de Projecto
 * Migração: Fase 3 (criar do zero)
 */
import type { DomainInterface } from '../../shared/types/domain';

export const PROJECTS_DOMAIN: DomainInterface = {
  code: 'PROJECTS',
  name: 'Projectos e contratos operacionais',
  description: 'Planeamento e controlo de serviços complexos ou projectos com âmbito e prazo definidos',
  owner: 'Gestor de Projecto',
  ownerRole: 'project_manager',
  responsibilities: [
    'Estruturar âmbito, entregáveis, actividades, cronograma e marcos',
    'Afectar recursos, responsabilidades, riscos e dependências',
    'Acompanhar execução, alterações de âmbito, medição e aceitação de entregáveis',
    'Controlar custos, progresso, documentação e encerramento do projecto/contrato',
  ],
  owns: ['projectos', 'fases', 'tarefas', 'marcos', 'recursos', 'riscos', 'alterações', 'medições', 'entregáveis'],
  consumes: [
    { from: 'CRM', data: 'contrato/âmbito', via: 'service' },
    { from: 'LEGAL', data: 'contrato', via: 'service' },
    { from: 'FMS', data: 'orçamento/custos', via: 'service' },
    { from: 'PROC', data: 'compras', via: 'service' },
  ],
  emits: [
    { to: 'CRM', data: 'progresso/aceitação', via: 'service' },
    { to: 'FMS', data: 'medições para facturação', via: 'service' },
    { to: 'CTRL', data: 'progresso/desvios', via: 'event' },
  ],
  boundary: 'Não substitui TMS para despacho de viagens, WMS para stock nem FMS para contabilidade. Só gere trabalho estruturado por projecto.',
  migrationPhase: 3,
  status: 'new',
};
