/**
 * TMS — Transportes e operações
 * Dono funcional: Direcção de Operações
 * Migração: Fase 1 (inclui workflow PR-01)
 */
import type { DomainInterface } from '../../shared/types/domain';

export const TMS_DOMAIN: DomainInterface = {
  code: 'TMS',
  name: 'Transportes e operações',
  description: 'Planeamento, despacho, execução e encerramento do serviço de transporte',
  owner: 'Direcção de Operações',
  ownerRole: 'operations_director',
  responsibilities: [
    'Converter pedidos confirmados em ordens de serviço e planos operacionais',
    'Planear rotas, viagens, escalas, janelas, cargas, paragens e recursos',
    'Acompanhar despacho, trânsito, ocorrências, recolha, entrega e devolução',
    'Registar quilometragem, tempos, documentos operacionais e prova de entrega',
    'Encerrar serviços após validação de evidências e excepções',
  ],
  owns: ['pedidos', 'ordens de transporte', 'viagens', 'rotas', 'escalas', 'cargas', 'manifestos', 'eventos', 'POD', 'ocorrências'],
  consumes: [
    { from: 'CRM', data: 'contrato/pedido', via: 'service' },
    { from: 'FLEET', data: 'disponibilidade de viaturas', via: 'service' },
    { from: 'HRMS', data: 'aptidão de motoristas', via: 'service' },
    { from: 'CMMS', data: 'estado técnico', via: 'service' },
    { from: 'WMS', data: 'reservas/janelas', via: 'service' },
  ],
  emits: [
    { to: 'FMS', data: 'execução + evidências', via: 'service' },
    { to: 'CRM', data: 'POD', via: 'service' },
    { to: 'FLEET', data: 'km/utilização', via: 'event' },
    { to: 'CMMS', data: 'km/avarias', via: 'event' },
    { to: 'HSE', data: 'ocorrências', via: 'event' },
    { to: 'LEGAL', data: 'ocorrências graves', via: 'event' },
  ],
  boundary: 'Não mantém cadastro mestre de viaturas, motoristas, stock ou contabilidade.',
  migrationPhase: 1,
  status: 'legacy',
  legacyService: 'src/services/orderService.ts',
  legacyComponent: 'src/components/OperationalWorkbench.tsx, src/components/workbench/PlaneamentoStation.tsx, src/components/workbench/ShiftActionCenter.tsx, src/components/workbench/AppMotoristaStation.tsx',
};
