/** PR-05 — Distribuição e logística */
import type { ProcessDefinition } from '../engine';
export const PR_05_DISTRIBUICAO: ProcessDefinition = {
  code: 'PR-05', name: 'Distribuição e logística — plano de entregas', domain: 'TMS',
  initialState: 'por_planear', terminalStates: ['fechada','cancelada'],
  states: ['por_planear','planeada','aprovada','em_picking','carregada','em_distribuicao','entregue_parcial','entregue_total','excepcao','devolvida','fechada','cancelada'],
  evidenceTypes: { encomendas:'Encomendas', plano_rota:'Plano rota', manifesto:'Manifesto', checklist_carga:'Checklist carga', pod_paragem:'POD por paragem', falha:'Motivo falha', devolucao:'Devolução', fecho_rota:'Fecho rota' },
  transitions: [
    { from:'por_planear', to:'planeada', action:'planear', allowedRoles:['admin','operations_manager','traffic_controller'], requiredEvidence:['plano_rota'] },
    { from:'planeada', to:'aprovada', action:'aprovar', allowedRoles:['admin','operations_manager'] },
    { from:'aprovada', to:'em_picking', action:'iniciar_picking', allowedRoles:['admin','warehouse_manager','warehouse_operator'] },
    { from:'em_picking', to:'carregada', action:'concluir_carga', allowedRoles:['admin','warehouse_manager','warehouse_operator'], requiredEvidence:['manifesto','checklist_carga'] },
    { from:'carregada', to:'em_distribuicao', action:'despachar', allowedRoles:['admin','operations_manager','dispatcher'] },
    { from:'em_distribuicao', to:'entregue_total', action:'concluir_entregas', allowedRoles:['admin','operations_manager','driver'], requiredEvidence:['pod_paragem'] },
    { from:'em_distribuicao', to:'entregue_parcial', action:'registar_parcial', allowedRoles:['admin','operations_manager','driver'] },
    { from:'em_distribuicao', to:'excepcao', action:'registar_excepcao', allowedRoles:['admin','operations_manager','driver'], requiredEvidence:['falha'] },
    { from:'excepcao', to:'devolvida', action:'devolver', allowedRoles:['admin','operations_manager'], requiredEvidence:['devolucao'] },
    { from:'entregue_total', to:'fechada', action:'fechar', allowedRoles:['admin','operations_manager'], requiredEvidence:['fecho_rota'] },
    { from:'entregue_parcial', to:'fechada', action:'fechar_com_pendencias', allowedRoles:['admin','operations_manager'], requiredEvidence:['fecho_rota','falha'] },
  ],
};
