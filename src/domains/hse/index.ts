/**
 * HSE — Segurança, saúde e ambiente
 * Dono funcional: Direcção HSE
 * Migração: Fase 3 (expandir)
 */
import type { DomainInterface } from '../../shared/types/domain';

export const HSE_DOMAIN: DomainInterface = {
  code: 'HSE',
  name: 'Segurança, saúde e ambiente',
  description: 'Prevenção e controlo de riscos ocupacionais, ambientais e operacionais',
  owner: 'Direcção HSE',
  ownerRole: 'hse_director',
  responsibilities: [
    'Identificar perigos, avaliar riscos e definir medidas preventivas',
    'Gerir incidentes, acidentes, investigação, acções correctivas e emergências',
    'Controlar requisitos HSE de pessoas, instalações, cargas, veículos e operações',
    'Acompanhar saúde ocupacional, ambiente, resíduos, formação e inspecções',
  ],
  owns: ['avaliações de risco', 'incidentes', 'inspecções', 'acções correctivas', 'formações', 'resíduos', 'planos de emergência'],
  consumes: [
    { from: 'TMS', data: 'planos/operacões', via: 'event' },
    { from: 'FLEET', data: 'activos/avarias', via: 'event' },
    { from: 'CMMS', data: 'activos/avarias', via: 'event' },
    { from: 'HRMS', data: 'dados de pessoas (acesso restrito)', via: 'service' },
  ],
  emits: [
    { to: 'TMS', data: 'autorizações/restrições operacionais', via: 'service' },
    { to: 'LEGAL', data: 'registos legais', via: 'service' },
    { to: 'BI', data: 'indicadores', via: 'event' },
  ],
  boundary: 'Não substitui chefia operacional nem RH; informação clínica segregada e limitada a pessoal autorizado.',
  migrationPhase: 3,
  status: 'legacy',
  legacyService: 'src/services/incidentService.ts',
  legacyComponent: 'src/components/workbench/OcorrenciasStation.tsx',
};
