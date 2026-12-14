import type { ProcessDefinition } from '../engine';
export const PR_05_DISTRIBUICAO: ProcessDefinition = {
  code: 'PR-05', name: 'Distribuição e logística — plano de entregas', domain: 'TMS',
  initialState: 'por_planear', terminalStates: ['fechada','cancelada'],
  states: ['por_planear','planeada','aprovada','em_picking','carregada','em_distribuicao','entregue_parcial','entregue_total','excepcao','devolvida','fechada','cancelada'],
  evidenceTypes: { encomendas: 'Encomendas consolidadas', plano_rota: 'Plano de rota', manifesto: 'Manifesto', checklist_carga: 'Checklist de carga', pod_paragem: 'POD por paragem', motivo_falha: 'Motivo de falha', devolucao: 'Registo de devolução', fecho_rota: 'Fecho de rota' },
  transitions: [
    { from: 'por_planear', to: 'planeada', action: 'planear', allowedRoles: ['admin','operations_manager','traffic_controller'] },
    { from: 'planeada', to: 'aprovada', action: 'aprovar', allowedRoles: ['admin','operations_manager'] },
    { from: 'aprovada', to: 'em_picking', action: 'iniciar_picking', allowedRoles: ['admin','warehouse_manager'] },
    { from: 'em_picking', to: 'carregada', action: 'concluir_carga', allowedRoles: ['admin','warehouse_operator','driver'], requiredEvidence: ['manifesto','checklist_carga'] },
    { from: 'carregada', to: 'em_distribuicao', action: 'despachar', allowedRoles: ['admin','operations_manager','dispatcher'] },
    { from: 'em_distribuicao', to: 'entregue_total', action: 'concluir_entregas', allowedRoles: ['admin','operations_manager','driver'], requiredEvidence: ['pod_paragem'] },
    { from: 'em_distribuicao', to: 'entregue_parcial', action: 'registar_parcial', allowedRoles: ['admin','operations_manager','driver'], requiredEvidence: ['pod_paragem','motivo_falha'] },
    { from: 'em_distribuicao', to: 'excepcao', action: 'registar_excepcao', allowedRoles: ['admin','operations_manager','driver'] },
    { from: 'entregue_total', to: 'fechada', action: 'fechar', allowedRoles: ['admin','operations_manager'], requiredEvidence: ['fecho_rota'] },
    { from: 'entregue_parcial', to: 'fechada', action: 'fechar_com_pendencias', allowedRoles: ['admin','operations_manager'], requiredEvidence: ['fecho_rota','motivo_falha'] },
  ],
};
