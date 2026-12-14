/**
 * FMS — Financeiro e contabilidade
 * Dono funcional: Direcção Financeira
 * Migração: Fase 1 (consolidar invoices + decompor AgtFinanceStation 235KB)
 */
import type { DomainInterface } from '../../shared/types/domain';

export const FMS_DOMAIN: DomainInterface = {
  code: 'FMS',
  name: 'Financeiro e contabilidade',
  description: 'Registo financeiro, tesouraria, fiscalidade, orçamento e prestação de contas',
  owner: 'Direcção Financeira',
  ownerRole: 'finance_director',
  responsibilities: [
    'Gerir contas a pagar/receber, tesouraria, bancos e reconciliações',
    'Emitir e controlar facturas, notas de crédito/débito, cobranças e liquidações',
    'Manter contabilidade geral/analítica, centros de custo e fechos',
    'Controlar orçamento, compromissos, custos, imobilizado, depreciação e obrigações fiscais',
  ],
  owns: ['documentos contabilísticos', 'facturas', 'contas', 'movimentos bancários', 'orçamento', 'compromissos', 'activos financeiros', 'impostos'],
  consumes: [
    { from: 'TMS', data: 'evidências de serviço', via: 'service' },
    { from: 'WMS', data: 'recepções', via: 'service' },
    { from: 'PROC', data: 'compras', via: 'service' },
    { from: 'HRMS', data: 'folha salarial', via: 'service' },
    { from: 'CMMS', data: 'consumos/OTs', via: 'event' },
    { from: 'FUEL', data: 'consumos', via: 'event' },
    { from: 'CRM', data: 'contratos', via: 'service' },
  ],
  emits: [
    { to: 'CRM', data: 'estado de crédito', via: 'service' },
    { to: 'BI', data: 'custos/relatórios', via: 'event' },
  ],
  boundary: 'Não cria prova operacional; não confirma recepção física; não deve acumular solicitação, aprovação e pagamento.',
  migrationPhase: 1,
  status: 'legacy',
  legacyService: 'src/services/billingService.ts, src/services/agtBillingService.ts, src/services/supplierPayablesService.ts, src/services/financialConsolidationService.ts',
  legacyComponent: 'src/components/workbench/AgtFinanceStation.tsx (235KB), src/components/workbench/RealLiquidationPanel.tsx, src/components/workbench/DashboardStation.tsx',
};
