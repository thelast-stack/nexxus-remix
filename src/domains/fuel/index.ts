/**
 * FUEL — Combustível e energia
 * Dono funcional: Gestão de Combustível / Frota
 * Migração: Fase 2 (reconciliação)
 */
import type { DomainInterface } from '../../shared/types/domain';

export const FUEL_DOMAIN: DomainInterface = {
  code: 'FUEL',
  name: 'Combustível e energia',
  description: 'Controlo de combustível, lubrificantes, energia, abastecimentos e reconciliação',
  owner: 'Gestão de Combustível / Frota',
  ownerRole: 'fleet_director',
  responsibilities: [
    'Gerir produtos, tanques, depósitos, pontos de abastecimento e equipamentos de medição',
    'Registar recepção, medição, abastecimento, transferência e consumo',
    'Associar consumos a viatura, viagem, equipamento e centro de custo',
    'Investigar diferenças, perdas, desvios, qualidade e calibração dos equipamentos',
  ],
  owns: ['produtos', 'tanques', 'medições', 'recepções', 'abastecimentos', 'cartões/vales', 'consumos', 'reconciliações'],
  consumes: [
    { from: 'TMS', data: 'necessidades/viagens', via: 'event' },
    { from: 'FLEET', data: 'cadastro de viaturas', via: 'service' },
    { from: 'PROC', data: 'recepções', via: 'service' },
    { from: 'WMS', data: 'recepções', via: 'service' },
  ],
  emits: [
    { to: 'TMS', data: 'abastecimentos/consumo', via: 'service' },
    { to: 'FLEET', data: 'consumo por viatura', via: 'service' },
    { to: 'FMS', data: 'movimentos/valorização', via: 'event' },
    { to: 'HSE', data: 'desvios/incidentes', via: 'event' },
    { to: 'CTRL', data: 'desvios/incidentes', via: 'event' },
  ],
  boundary: 'Não substitui WMS no stock geral nem FMS na contabilização. Medições e reconciliação devem ser segregados.',
  migrationPhase: 2,
  status: 'legacy',
  legacyService: '(espalhado em fuel_transactions Firestore)',
  legacyComponent: 'src/components/workbench/CombustivelStation.tsx',
};
