import type { ProcessDefinition } from '../engine';
export const PR_10_INCIDENTE_CORRECTIVA: ProcessDefinition = {
  code: 'PR-10', name: 'Incidente até acção correctiva', domain: 'HSE',
  initialState: 'incidente_registado', terminalStates: ['fechado_verificado','arquivado'],
  states: ['incidente_registado','em_classificacao','em_investigacao','causa_identificada','accao_definida','accao_em_execucao','accao_concluida','eficacia_verificada','fechado_verificado','arquivado'],
  evidenceTypes: { incidente: 'Registo de incidente', classificacao: 'Classificação de gravidade', investigacao: 'Relatório de investigação', causa: 'Análise de causa raiz', accao: 'Plano de acção correctiva', execucao: 'Evidência de execução', verificacao: 'Verificação de eficácia' },
  transitions: [
    { from: 'incidente_registado', to: 'em_classificacao', action: 'classificar', allowedRoles: ['admin','hse_director'] },
    { from: 'em_classificacao', to: 'em_investigacao', action: 'iniciar_investigacao', allowedRoles: ['admin','hse_director'], requiredEvidence: ['classificacao'] },
    { from: 'em_investigacao', to: 'causa_identificada', action: 'identificar_causa', allowedRoles: ['admin','hse_director','quality_manager'], requiredEvidence: ['investigacao','causa'] },
    { from: 'causa_identificada', to: 'accao_definida', action: 'definir_accao', allowedRoles: ['admin','hse_director','quality_manager'], requiredEvidence: ['accao'] },
    { from: 'accao_definida', to: 'accao_em_execucao', action: 'iniciar_accao', allowedRoles: ['admin','operations_manager'] },
    { from: 'accao_em_execucao', to: 'accao_concluida', action: 'concluir_accao', allowedRoles: ['admin','operations_manager'], requiredEvidence: ['execucao'] },
    { from: 'accao_concluida', to: 'eficacia_verificada', action: 'verificar_eficacia', allowedRoles: ['admin','hse_director','quality_manager'], requiredEvidence: ['verificacao'] },
    { from: 'eficacia_verificada', to: 'fechado_verificado', action: 'fechar', allowedRoles: ['admin','hse_director'] },
  ],
};
