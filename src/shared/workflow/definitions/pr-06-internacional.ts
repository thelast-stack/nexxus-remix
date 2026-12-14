/** PR-06 — Transporte internacional */
import type { ProcessDefinition } from '../engine';
export const PR_06_INTERNACIONAL: ProcessDefinition = {
  code: 'PR-06', name: 'Transporte internacional — instrução até prova de entrega', domain: 'TMS',
  initialState: 'em_analise', terminalStates: ['fechada','cancelada'],
  states: ['em_analise','viavel','documentacao_pendente','autorizada','carregada','em_transito','em_fronteira','entregue','em_acerto','fechada','cancelada'],
  evidenceTypes: { contrato:'Contrato', instrucao:'Instrução', dossier:'Dossier', documentos_aduaneiros:'Documentos aduaneiros', fronteiricos:'Comprovativos fronteiriços', pod:'POD', custos:'Reconciliação custos', eventos:'Eventos' },
  transitions: [
    { from:'em_analise', to:'viavel', action:'validar_viabilidade', allowedRoles:['admin','operations_director','legal_director'], requiredEvidence:['contrato'] },
    { from:'viavel', to:'documentacao_pendente', action:'preparar_documentacao', allowedRoles:['admin','operations_manager','legal_director'] },
    { from:'documentacao_pendente', to:'autorizada', action:'autorizar', allowedRoles:['admin','operations_director','legal_director'], requiredEvidence:['dossier','documentos_aduaneiros'] },
    { from:'autorizada', to:'carregada', action:'carregar', allowedRoles:['admin','operations_manager','driver'] },
    { from:'carregada', to:'em_transito', action:'despachar', allowedRoles:['admin','operations_manager','dispatcher'] },
    { from:'em_transito', to:'em_fronteira', action:'chegar_fronteira', allowedRoles:['admin','operations_manager','driver'], requiredEvidence:['fronteiricos'] },
    { from:'em_fronteira', to:'em_transito', action:'libertar_fronteira', allowedRoles:['admin','operations_manager','driver'] },
    { from:'em_transito', to:'entregue', action:'registar_entrega', allowedRoles:['admin','operations_manager','driver'], requiredEvidence:['pod'] },
    { from:'entregue', to:'em_acerto', action:'iniciar_acerto', allowedRoles:['admin','operations_manager','finance_manager'], requiredEvidence:['custos'] },
    { from:'em_acerto', to:'fechada', action:'fechar', allowedRoles:['admin','operations_director','finance_manager'] },
  ],
};
