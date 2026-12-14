/**
 * FLEET — Gestão de frota
 * Dono funcional: Gestão de Frota
 * Migração: Fase 1
 */
import type { DomainInterface } from '../../shared/types/domain';

export const FLEET_DOMAIN: DomainInterface = {
  code: 'FLEET',
  name: 'Gestão de frota',
  description: 'Cadastro, disponibilidade administrativa e ciclo de vida dos veículos e equipamentos móveis',
  owner: 'Gestão de Frota',
  ownerRole: 'fleet_director',
  responsibilities: [
    'Manter cadastro de viaturas, reboques, cisternas e equipamentos móveis',
    'Controlar matrícula, chassis, propriedade, regime de uso e documentação',
    'Gerir afectação, disponibilidade administrativa, utilização e ciclo de vida',
    'Controlar vencimentos, pneus, tacógrafos e requisitos documentais aplicáveis',
  ],
  owns: ['activos móveis', 'viaturas', 'reboques', 'cisternas', 'documentos', 'afectações', 'estado', 'histórico de utilização'],
  consumes: [
    { from: 'PROC', data: 'aquisição/locação', via: 'service' },
    { from: 'CMMS', data: 'condição técnica', via: 'service' },
    { from: 'TMS', data: 'utilização/km', via: 'event' },
    { from: 'INS', data: 'apólices/sinistros', via: 'service' },
  ],
  emits: [
    { to: 'TMS', data: 'disponibilidade + restrições', via: 'service' },
    { to: 'CMMS', data: 'activos técnicos', via: 'service' },
    { to: 'FMS', data: 'utilização/custos', via: 'event' },
    { to: 'BI', data: 'utilização/custos', via: 'event' },
  ],
  boundary: 'Não declara viatura tecnicamente apta sem CMMS; não cria viagens; não gere manutenção detalhada.',
  migrationPhase: 1,
  status: 'legacy',
  legacyService: 'src/services/fleetService.ts',
  legacyComponent: 'src/components/workbench/FrotaStation.tsx',
};
