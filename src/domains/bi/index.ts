/**
 * BI — Business Intelligence
 * Dono funcional: Controlo de Gestão / Direcção
 * Migração: Fase 4 (DW + KPIs reais)
 */
import type { DomainInterface } from '../../shared/types/domain';

export const BI_DOMAIN: DomainInterface = {
  code: 'BI',
  name: 'Business Intelligence',
  description: 'Informação analítica, indicadores e apoio à decisão',
  owner: 'Controlo de Gestão / Direcção',
  ownerRole: 'finance_director',
  responsibilities: [
    'Consolidar dados autorizados de domínios operacionais e corporativos',
    'Definir catálogo de indicadores, fórmulas, dimensões e periodicidade',
    'Produzir painéis, análises, tendências, previsões e relatórios de gestão',
    'Monitorizar qualidade, linhagem, actualização e consistência dos dados analíticos',
  ],
  owns: ['modelos analíticos', 'métricas', 'dimensões', 'snapshots', 'relatórios', 'painéis', 'previsões'],
  consumes: [
    { from: 'TMS', data: 'dados validados', via: 'event' },
    { from: 'WMS', data: 'dados validados', via: 'event' },
    { from: 'FMS', data: 'custos/receitas', via: 'event' },
    { from: 'HRMS', data: 'custos laborais', via: 'event' },
    { from: 'FLEET', data: 'utilização/custos', via: 'event' },
    { from: 'HSE', data: 'incidentes', via: 'event' },
  ],
  emits: [
    { to: 'CTRL', data: 'alertas de desvios/tendências', via: 'event' },
  ],
  boundary: 'Não corrige fonte operacional nem substitui sistemas de registo. Cada KPI deve ter fórmula, dono, fonte, periodicidade e meta aprovada.',
  migrationPhase: 4,
  status: 'legacy',
  legacyService: 'src/services/managementReportService.ts, src/services/financialConsolidationService.ts, src/services/correlatedDataService.ts',
  legacyComponent: 'src/components/workbench/RelatoriosStation.tsx, src/components/workbench/DashboardStation.tsx',
};
