import type { ProcessDefinition } from '../engine';
export const PR_07_OPORTUNIDADE_CONTRATO: ProcessDefinition = {
  code: 'PR-07', name: 'Oportunidade até contrato', domain: 'CRM',
  initialState: 'oportunidade_identificada', terminalStates: ['contrato_formalizado','perdida'],
  states: ['oportunidade_identificada','em_qualificacao','proposta_em_preparacao','proposta_submetida','em_negociacao','aprovada','contrato_formalizado','perdida'],
  evidenceTypes: { lead: 'Lead/oportunidade', proposta: 'Proposta comercial', tarifa: 'Tarifa aprovada', validacao_capacidade: 'Validação de capacidade TMS/Fleet', validacao_credito: 'Validação de crédito FMS', contrato: 'Contrato versionado' },
  transitions: [
    { from: 'oportunidade_identificada', to: 'em_qualificacao', action: 'qualificar', allowedRoles: ['admin','commercial_agent','commercial_manager'] },
    { from: 'em_qualificacao', to: 'proposta_em_preparacao', action: 'preparar_proposta', allowedRoles: ['admin','commercial_agent','commercial_manager'] },
    { from: 'proposta_em_preparacao', to: 'proposta_submetida', action: 'submeter_proposta', allowedRoles: ['admin','commercial_manager'], requiredEvidence: ['proposta','tarifa'] },
    { from: 'proposta_submetida', to: 'em_negociacao', action: 'iniciar_negociacao', allowedRoles: ['admin','commercial_manager','commercial_director'] },
    { from: 'em_negociacao', to: 'aprovada', action: 'aprovar', allowedRoles: ['admin','commercial_director'], requiredEvidence: ['validacao_capacidade','validacao_credito'] },
    { from: 'aprovada', to: 'contrato_formalizado', action: 'formalizar_contrato', allowedRoles: ['admin','commercial_director','legal_director'], requiredEvidence: ['contrato'] },
    { from: 'em_negociacao', to: 'perdida', action: 'perder', allowedRoles: ['admin','commercial_manager'] },
    { from: 'proposta_submetida', to: 'perdida', action: 'perder', allowedRoles: ['admin','commercial_manager'] },
  ],
};
