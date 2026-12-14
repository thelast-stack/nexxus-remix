/**
 * EAM — Gestão de activos (NOVO)
 * Dono funcional: Património / Financeiro
 * Migração: Fase 3 (criar do zero)
 */
import type { DomainInterface } from '../../shared/types/domain';

export const EAM_DOMAIN: DomainInterface = {
  code: 'EAM',
  name: 'Gestão de activos',
  description: 'Governação do património e ciclo de vida dos activos empresariais',
  owner: 'Património / Financeiro',
  ownerRole: 'finance_director',
  responsibilities: [
    'Manter registo patrimonial, classificação, localização, responsável e estado do activo',
    'Controlar aquisição, capitalização, transferência, inventário, reavaliação e abate',
    'Acompanhar ciclo de vida, garantias, seguros e custo total do activo',
    'Reconciliar cadastro patrimonial com contabilidade e activos operacionais',
  ],
  owns: ['activos patrimoniais', 'classes', 'localizações', 'responsáveis', 'movimentos', 'depreciações de referência', 'inventários'],
  consumes: [
    { from: 'PROC', data: 'aquisições', via: 'service' },
    { from: 'CMMS', data: 'cadastro técnico', via: 'service' },
    { from: 'FLEET', data: 'cadastro técnico', via: 'service' },
    { from: 'FMS', data: 'valores/depreciação', via: 'service' },
  ],
  emits: [
    { to: 'FMS', data: 'inventário + movimentos patrimoniais', via: 'service' },
    { to: 'BI', data: 'valor líquido dos activos', via: 'event' },
  ],
  boundary: 'Não substitui FLEET no detalhe de viaturas nem CMMS no histórico técnico. FMS mantém o livro e os lançamentos contabilísticos oficiais.',
  migrationPhase: 3,
  status: 'new',
};
