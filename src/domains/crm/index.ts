/**
 * CRM — Comercial e clientes
 * Dono funcional: Direcção Comercial
 * Migração: Fase 1
 */
import type { DomainInterface } from '../../shared/types/domain';

export const CRM_DOMAIN: DomainInterface = {
  code: 'CRM',
  name: 'Comercial e clientes',
  description: 'Gestão da relação comercial e compromisso de serviço',
  owner: 'Direcção Comercial',
  ownerRole: 'commercial_director',
  responsibilities: [
    'Gerir prospecção, oportunidades, contactos, clientes e histórico comercial',
    'Preparar propostas, tarifas, condições de serviço e previsões de procura',
    'Gerir contratos, adendas, renovações, reclamações comerciais e retenção',
    'Obter validação de capacidade operacional, crédito e condições contratuais',
  ],
  owns: ['leads', 'oportunidades', 'clientes', 'contactos', 'propostas', 'tarifas', 'contratos', 'adendas', 'reclamações'],
  consumes: [
    { from: 'TMS', data: 'custos indicativos', via: 'service' },
    { from: 'FLEET', data: 'capacidade', via: 'service' },
    { from: 'FMS', data: 'crédito do cliente', via: 'service' },
    { from: 'LEGAL', data: 'validação contratual', via: 'service' },
  ],
  emits: [
    { to: 'TMS', data: 'ordens/pedidos confirmados', via: 'service' },
    { to: 'FMS', data: 'condições de facturação', via: 'service' },
    { to: 'CTRL', data: 'previsões de procura', via: 'event' },
  ],
  boundary: 'Não planeia nem despacha viagens, não emite lançamentos contabilísticos, não aprova crédito fora da alçada definida.',
  migrationPhase: 1,
  status: 'legacy',
  legacyService: 'src/services/clientService.ts, src/services/clientAccountService.ts',
  legacyComponent: 'src/components/workbench/ComercialStation.tsx, src/components/workbench/ClientesManager.tsx, src/components/workbench/PortalClienteStation.tsx',
};
