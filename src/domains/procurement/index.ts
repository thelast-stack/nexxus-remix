/**
 * PROC — Procurement e fornecedores
 * Dono funcional: Direcção de Procurement
 * Migração: Fase 1 (extrair de WMS como domínio autónomo)
 */
import type { DomainInterface } from '../../shared/types/domain';

export const PROC_DOMAIN: DomainInterface = {
  code: 'PROC',
  name: 'Procurement e fornecedores',
  description: 'Aquisição de bens e serviços e gestão do ciclo de fornecimento',
  owner: 'Direcção de Procurement',
  ownerRole: 'procurement_director',
  responsibilities: [
    'Homologar, classificar e avaliar fornecedores',
    'Receber requisições, consolidar necessidades e verificar especificações',
    'Conduzir cotações, mapas comparativos, adjudicação e ordens de compra',
    'Acompanhar contratos, prazos, entregas, desempenho e risco de fornecedor',
  ],
  owns: ['fornecedores', 'requisições', 'cotações', 'mapas comparativos', 'adjudicações', 'contratos de fornecimento', 'ordens de compra'],
  consumes: [
    { from: 'WMS', data: 'consulta de stock', via: 'service' },
    { from: 'FMS', data: 'orçamento/cabimento', via: 'service' },
  ],
  emits: [
    { to: 'WMS', data: 'ordens/compromissos', via: 'service' },
    { to: 'FMS', data: 'compromissos', via: 'service' },
    { to: 'LEGAL', data: 'contratos', via: 'service' },
  ],
  boundary: 'Não confirma recepção física (WMS); não aprova sozinho a própria compra; não executa pagamentos.',
  migrationPhase: 1,
  status: 'legacy',
  legacyService: 'src/server/wmsProcurementRouter.ts (dentro do WMS)',
  legacyComponent: '(dentro de ArmazemStation)',
};
