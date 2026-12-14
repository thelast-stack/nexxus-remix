/**
 * HRMS — Recursos Humanos
 * Dono funcional: Direcção de RH
 * Migração: Fase 1 (consolidar drivers + employees em `people`)
 */
import type { DomainInterface } from '../../shared/types/domain';

export const HRMS_DOMAIN: DomainInterface = {
  code: 'HRMS',
  name: 'Recursos Humanos',
  description: 'Gestão do ciclo de vida laboral e disponibilidade de pessoas',
  owner: 'Direcção de RH',
  ownerRole: 'hr_director',
  responsibilities: [
    'Gerir recrutamento, selecção, admissão, contratos e processos individuais',
    'Controlar assiduidade, turnos, férias, ausências e escalas laborais',
    'Gerir remunerações, benefícios, descontos e processamento salarial',
    'Disponibilizar aptidão administrativa e competências necessárias às operações',
  ],
  owns: ['trabalhadores', 'contratos', 'funções', 'competências', 'formação', 'assiduidade', 'férias', 'remunerações'],
  consumes: [
    { from: 'TMS', data: 'necessidades de efectivos', via: 'event' },
  ],
  emits: [
    { to: 'TMS', data: 'motoristas habilitados/disponíveis', via: 'service' },
    { to: 'HSE', data: 'competências/formação', via: 'service' },
    { to: 'FMS', data: 'folha salarial', via: 'service' },
    { to: 'BI', data: 'custos/indicadores', via: 'event' },
  ],
  boundary: 'Não decide aptidão médica/técnica; dados pessoais e remuneratórios restritos. Operações consulta apenas o necessário.',
  migrationPhase: 1,
  status: 'legacy',
  legacyService: 'src/services/employeeService.ts, src/services/driverService.ts, src/services/hrService.ts, src/services/hrManagementService.ts',
  legacyComponent: 'src/components/workbench/RHStation.tsx (168KB)',
};
