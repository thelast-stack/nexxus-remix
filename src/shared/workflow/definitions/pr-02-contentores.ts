import type { ProcessDefinition } from '../engine';
export const PR_02_CONTENTORES: ProcessDefinition = {
  code: 'PR-02', name: 'Contentores — reserva até devolução', domain: 'TMS',
  initialState: 'instrucao_recebida', terminalStates: ['fechado', 'cancelado'],
  states: ['instrucao_recebida','reserva_confirmada','aguardar_levantamento','levantado','em_transito','entregue','aguardar_vazio','devolvido','em_acerto','fechado','cancelado'],
  evidenceTypes: { instrucao: 'Instrução/reserva', eir: 'EIR/Interchange', selo: 'Selo do contentor', guia: 'Guia de transporte', pod: 'POD', devolucao: 'Comprovativo de devolução', encargos: 'Comprovativos de encargos (demurrage)' },
  transitions: [
    { from: 'instrucao_recebida', to: 'reserva_confirmada', action: 'confirmar_reserva', allowedRoles: ['admin','operations_manager','traffic_controller'] },
    { from: 'reserva_confirmada', to: 'aguardar_levantamento', action: 'planear_levantamento', allowedRoles: ['admin','operations_manager','traffic_controller'] },
    { from: 'aguardar_levantamento', to: 'levantado', action: 'levantar', allowedRoles: ['admin','operations_manager','driver'], requiredEvidence: ['eir'] },
    { from: 'levantado', to: 'em_transito', action: 'despachar', allowedRoles: ['admin','operations_manager','driver'] },
    { from: 'em_transito', to: 'entregue', action: 'registar_entrega', allowedRoles: ['admin','operations_manager','driver'], requiredEvidence: ['pod'] },
    { from: 'entregue', to: 'aguardar_vazio', action: 'aguardar_devolucao', allowedRoles: ['admin','operations_manager'] },
    { from: 'aguardar_vazio', to: 'devolvido', action: 'devolver_vazio', allowedRoles: ['admin','operations_manager','driver'], requiredEvidence: ['devolucao'] },
    { from: 'devolvido', to: 'em_acerto', action: 'iniciar_acerto', allowedRoles: ['admin','operations_manager','finance_manager'] },
    { from: 'em_acerto', to: 'fechado', action: 'fechar', allowedRoles: ['admin','operations_manager','finance_manager'], requiredEvidence: ['encargos'] },
  ],
};
