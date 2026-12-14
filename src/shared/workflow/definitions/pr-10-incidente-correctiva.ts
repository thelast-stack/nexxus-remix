/** PR-10 — Incidente até acção correctiva */
import type { ProcessDefinition } from '../engine';
export const PR_10_INCIDENTE_CORRECTIVA: ProcessDefinition = {
  code: 'PR-10', name: 'Incidente até acção correctiva', domain: 'HSE',
  initialState: 'incidente_registado', terminalStates: ['encerrado','cancelado'],
  states: ['incidente_registado','em_investigacao','causa_identificada','nc_aberta','plano_acao_definido','acao_executada','eficacia_verificada','encerrado','cancelado'],
  evidenceTypes: { incidente:'Relatório incidente', investigacao:'Investigação', causa:'Análise causa', nc:'Não conformidade', plano:'Plano acção', execucao:'Execução acção', verificacao:'Verificação eficácia' },
  transitions: [
    { from:'incidente_registado', to:'em_investigacao', action:'iniciar_investigacao', allowedRoles:['admin','hse_director','operations_manager'], requiredEvidence:['incidente'] },
    { from:'em_investigacao', to:'causa_identificada', action:'identificar_causa', allowedRoles:['admin','hse_director'], requiredEvidence:['investigacao','causa'] },
    { from:'causa_identificada', to:'nc_aberta', action:'abrir_nc', allowedRoles:['admin','quality_manager','hse_director'], requiredEvidence:['nc'] },
    { from:'nc_aberta', to:'plano_acao_definido', action:'definir_plano', allowedRoles:['admin','quality_manager','hse_director'], requiredEvidence:['plano'] },
    { from:'plano_acao_definido', to:'acao_executada', action:'executar_acao', allowedRoles:['admin','operations_manager'], requiredEvidence:['execucao'] },
    { from:'acao_executada', to:'eficacia_verificada', action:'verificar_eficacia', allowedRoles:['admin','quality_manager','hse_director'], requiredEvidence:['verificacao'] },
    { from:'eficacia_verificada', to:'encerrado', action:'encerrar', allowedRoles:['admin','hse_director'] },
    { from:'causa_identificada', to:'encerrado', action:'encerrar_sem_nc', allowedRoles:['admin','hse_director'] },
  ],
};
