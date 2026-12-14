/**
 * WMS — Armazéns e stocks
 * Dono funcional: Gestão de Armazém
 * Migração: Manter (padrão de referência) — extrair PROC em Fase 1
 */
import type { DomainInterface } from '../../shared/types/domain';

export const WMS_DOMAIN: DomainInterface = {
  code: 'WMS',
  name: 'Armazéns e stocks',
  description: 'Controlo físico e rastreável de artigos, mercadorias e movimentos de armazém',
  owner: 'Gestão de Armazém',
  ownerRole: 'operations_director',
  responsibilities: [
    'Gerir artigos, unidades, embalagens, armazéns, zonas e posições',
    'Executar recepção, conferência, inspecção, quarentena e devolução',
    'Controlar lotes, séries, validade, reservas, picking, transferência e expedição',
    'Executar inventários, investigar diferenças e propor ajustes autorizados',
  ],
  owns: ['artigos', 'localizações', 'lotes', 'séries', 'unidades', 'reservas', 'recepções', 'movimentos', 'inventários'],
  consumes: [
    { from: 'PROC', data: 'ordens de compra', via: 'service' },
    { from: 'TMS', data: 'previsões de expedição', via: 'event' },
    { from: 'CMMS', data: 'requisições de peças', via: 'service' },
  ],
  emits: [
    { to: 'PROC', data: 'confirmações de recepção', via: 'service' },
    { to: 'TMS', data: 'disponibilidade + reservas', via: 'service' },
    { to: 'CMMS', data: 'saídas e consumos', via: 'service' },
    { to: 'FMS', data: 'diferenças de inventário', via: 'event' },
  ],
  boundary: 'Não escolhe fornecedores, não aprova compras, não altera directamente saldos contabilísticos.',
  migrationPhase: 0,
  status: 'migrated',
  legacyService: 'src/services/warehouseService.ts, src/services/wms/*',
  legacyComponent: 'src/components/workbench/ArmazemStation.tsx',
};
