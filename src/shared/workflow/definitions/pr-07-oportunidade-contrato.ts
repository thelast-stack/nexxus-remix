/** PR-07 — Oportunidade até contrato */
import type { ProcessDefinition } from '../engine';
export const PR_07_OPORTUNIDADE_CONTRATO: ProcessDefinition = {
  code: 'PR-07', name: 'Oportunidade até contrato', domain: 'CRM',
  initialState: 'oportunidade_identificada', terminalStates: ['contrato_formalizado','perdida'],
  states: ['oportunidade_identificada','em_qualificacao','proposta_preparada','em_negociacao','aprovada_credito','aprovada_capacidade','aprovada_juridica','contrato_formalizado','perdida'],
  evidenceTypes: { lead:'Lead', proposta:'Proposta', analise_credito:'Análise crédito', validacao_capacidade:'Validação capacidade', parecer_juridico:'Parecer jurídico', contrato:'Contrato' },
  transitions: [
    { from:'oportunidade_identificada', to:'em_qualificacao', action:'qualificar', allowedRoles:['admin','commercial_manager','commercial_agent'] },
    { from:'em_qualificacao', to:'proposta_preparada', action:'preparar_proposta', allowedRoles:['admin','commercial_manager','commercial_agent'], requiredEvidence:['lead','proposta'] },
    { from:'proposta_preparada', to:'em_negociacao', action:'iniciar_negociacao', allowedRoles:['admin','commercial_manager'] },
    { from:'em_negociacao', to:'aprovada_credito', action:'aprovar_credito', allowedRoles:['admin','finance_director','finance_manager'], requiredEvidence:['analise_credito'] },
    { from:'aprovada_credito', to:'aprovada_capacidade', action:'aprovar_capacidade', allowedRoles:['admin','operations_director','operations_manager'], requiredEvidence:['validacao_capacidade'] },
    { from:'aprovada_capacidade', to:'aprovada_juridica', action:'aprovar_juridica', allowedRoles:['admin','legal_director'], requiredEvidence:['parecer_juridico'] },
    { from:'aprovada_juridica', to:'contrato_formalizado', action:'formalizar', allowedRoles:['admin','commercial_director','legal_director'], requiredEvidence:['contrato'] },
    { from:'em_negociacao', to:'perdida', action:'perder', allowedRoles:['admin','commercial_manager'] },
  ],
};
